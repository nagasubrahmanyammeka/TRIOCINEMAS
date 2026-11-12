# Trio Cinemas — Architecture & High-Concurrency System Design

**Project ID:** PS003  
**Title:** High-Concurrency Entertainment Ticketing & Seat Allocation Engine

---

## 1. Executive Summary

**Trio Cinemas** is an enterprise-grade entertainment ticketing platform designed to handle massive, concurrent customer spikes during blockbuster movie releases while strictly guaranteeing zero double-bookings.

The architecture decouples the customer-facing digital storefront from domain microservices using **Spring Cloud Gateway**, **Netflix Eureka Service Discovery**, and a centralized **PostgreSQL** relational engine with pessimistic row-level locking.

```mermaid
graph TD
    Client["React + Vite Client (Port 5173)"] -->|HTTP / REST| Gateway["Spring Cloud Gateway (Port 8080)"]
    Gateway -->|Discovery lb://| Eureka["Netflix Eureka Server (Port 8761)"]
    Gateway -->|JWT Validation & Headers| UserSvc["User Service (Port 8081)"]
    Gateway -->|Browse / Search| MovieSvc["Movie Service (Port 8082)"]
    Gateway -->|Theaters & Shows| ShowSvc["Show Service (Port 8083)"]
    Gateway -->|Seat Holds & Bookings| BookingSvc["Booking Service (Port 8084)"]

    UserSvc -->|JDBC| DB[("PostgreSQL 18 DB (triocinemas)")]
    MovieSvc -->|JDBC| DB
    ShowSvc -->|JDBC| DB
    BookingSvc -->|Pessimistic Row Lock| DB
```

---

## 2. Microservices Architecture

| Microservice | Port | Primary Responsibilities | Concurrency & Security Role |
| :--- | :--- | :--- | :--- |
| **Eureka Server** | `8761` | Service registration & heartbeat discovery | Dynamic route discovery |
| **API Gateway** | `8080` | Reverse proxy, global CORS, request routing | Centralized JWT verification & header enrichment |
| **User Service** | `8081` | Customer registration, login, profile, RBAC | BCrypt password hashing, signed JWT token generation |
| **Movie Service** | `8082` | Movie catalogue, genre/language filter, search | Public browsing + Admin write protection |
| **Show Service** | `8083` | Cinema, Screen layout, Show schedules | Overlap conflict prevention & seat inventory mapping |
| **Booking Service** | `8084` | Atomic seat holds, payment confirmation | Row-level locking (`FOR UPDATE`), idempotency |

---

## 3. High-Concurrency Seat Allocation Engine (Core Requirement)

### The Double-Booking Prevention Problem
During flash sales (e.g., premier weekend of *Dune: Part Two*), hundreds of customers click the exact same seat simultaneously. In-memory locks, single JVM `synchronized` blocks, or frontend button disabling are ineffective in distributed systems.

### Our Solution: Relational Row-Level Pessimistic Locking
Trio Cinemas implements row-level locking directly in the PostgreSQL transactional engine:

```sql
SELECT * FROM show_seat_inventory 
WHERE show_id = :showId AND seat_id IN (:seatIds) 
ORDER BY id ASC 
FOR UPDATE;
```

1. **Transaction Isolation:** `READ_COMMITTED` with explicit pessimistic write locking (`LockModeType.PESSIMISTIC_WRITE`).
2. **Deterministic Locking Order:** All seats in multi-seat requests are locked in consistent order (`ORDER BY s.id ASC`) to prevent database deadlocks.
3. **Atomic Multi-Seat Validation:** If even one seat in a 4-seat reservation is held or booked, the entire transaction rolls back immediately and returns HTTP `409 Conflict`.
4. **Temporary Hold Expiration:** A configurable 5-minute hold token (`hold_token`) is set. Scheduled workers release expired holds without affecting confirmed bookings.
5. **Database Constraint:** An enforced database unique constraint `uq_show_seat UNIQUE (show_id, seat_id)` serves as the final barrier against duplicate allocation.

```mermaid
sequenceDiagram
    autonumber
    actor Customer A
    actor Customer B
    participant Gateway
    participant BookingService
    participant PostgreSQL

    Customer A->>Gateway: POST /api/bookings/holds [Seat 10]
    Customer B->>Gateway: POST /api/bookings/holds [Seat 10]
    Gateway->>BookingService: holdSeats(Seat 10) (Thread 1)
    Gateway->>BookingService: holdSeats(Seat 10) (Thread 2)
    BookingService->>PostgreSQL: BEGIN TRANSACTION & SELECT ... FOR UPDATE (Thread 1)
    Note over PostgreSQL: Row 10 locked by Thread 1
    BookingService->>PostgreSQL: SELECT ... FOR UPDATE (Thread 2 blocks waiting for lock)
    BookingService->>PostgreSQL: UPDATE status='HELD', hold_token=UUID
    BookingService->>PostgreSQL: COMMIT (Thread 1)
    Note over PostgreSQL: Lock released, Thread 2 acquires lock
    BookingService->>Customer A: 200 OK (holdToken, expiresAt)
    Note over BookingService: Thread 2 evaluates status: 'HELD'
    BookingService->>PostgreSQL: ROLLBACK (Thread 2)
    BookingService->>Customer B: 409 Conflict ("Seat 10 is currently reserved")
```

---

## 4. Booking State Machine

Every booking transitions through strict, auditable states:

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE: Show Scheduled
    AVAILABLE --> HELD: Customer holds seats (5-min token)
    HELD --> AVAILABLE: Timer expires (Cleanup worker)
    HELD --> PENDING: Checkout initiated with holdToken
    PENDING --> CONFIRMED: Payment simulated & verified
    PENDING --> EXPIRED: Checkout abandoned
    CONFIRMED --> CANCELLED: Eligible user cancellation
    CANCELLED --> AVAILABLE: Seats released back to inventory
```

---

## 5. Security & JWT RBAC

- **Access Token:** HMAC SHA-256 (JJWT) with configurable expiration (24h default).
- **Claims:** `userId`, `role` (`CUSTOMER`, `THEATER_MANAGER`, `ADMIN`), `email`, `assignedCinemaId`.
- **Gateway Enforcement:** API Gateway validates JWT signatures before routing to protected endpoints and enriches downstream requests with trusted HTTP headers:
  - `X-User-Id`
  - `X-User-Role`
  - `X-User-Email`
- **Ownership Verification:** Users can only view or cancel bookings that match their authenticated `userId`.
