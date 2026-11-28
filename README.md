# TRIO CINEMAS

> **Experience Movies, Seamlessly.**  
> Enterprise-grade commercial cinema ticketing, multiplex operations, and high-concurrency seat allocation platform.

---

## Project Overview

**Trio Cinemas** is a commercial, multi-theater online cinema booking and operations platform engineered on Spring Cloud microservices, Netflix Eureka discovery, a reactive API Gateway, PostgreSQL row-level pessimistic locking, and a responsive React 19 + Vite web application.

It powers three distinct enterprise workspaces:
1. **Customer Storefront & Booking Engine** (Movies, Theater Discovery, Interactive Seat Map, Stripe-inspired Checkout, QR M-Tickets, Trio Pass Membership, Profile, Booking History)
2. **Theater Manager Portal** (Theater-scoped Dashboard, Movies, Screens, Seat Tiers & Pricing, Show Scheduling, Admissions Reports, Revenue Analytics)
3. **Platform Admin Console** (Global Dashboard, Analytics, User Roles, Multiplex Network, Manager Assignments, Catalogue CRUD, Bookings & Schedules Reports, Live Microservice & Eureka Monitoring)

---

## Business Problem

During blockbuster releases (opening-day IMAX and fan shows), thousands of concurrent users attempt to reserve the exact same premium seats within milliseconds. Traditional web applications that rely on client-side state, optimistic checks, or single-instance locks suffer from:
- **Double-booking race conditions** across horizontally scaled service instances
- **Abandoned cart deadlocks** where unpaid seats stay unavailable indefinitely
- **Fragmented theater administration** where managers cannot independently manage screens, pricing, and occupancy without risking cross-theater data leaks

Trio Cinemas solves this through transactional PostgreSQL row locking, deterministic lock ordering, time-bounded atomic hold tokens, idempotent payment confirmation, and strict JWT RBAC at the API Gateway.

---

## Architecture Diagram

```mermaid
flowchart TB
    Browser["React 19 + Vite Storefront & Portals (:5173)"] -->|HTTPS / REST + Bearer JWT| Gateway["Spring Cloud API Gateway (:8080)"]
    Gateway <-->|Service Registration & Load Balancing| Eureka["Netflix Eureka Discovery (:8761)"]

    Gateway -->|/api/auth/**, /api/users/**| UserSvc["User Service (:8081)"]
    Gateway -->|/api/movies/**| MovieSvc["Movie Service (:8082)"]
    Gateway -->|/api/cinemas/**, /api/shows/**| ShowSvc["Show & Theater Service (:8083)"]
    Gateway -->|/api/bookings/**| BookingSvc["Booking & Lock Engine (:8084)"]

    UserSvc -->|JDBC| DB[("PostgreSQL 16/18 — triocinemas")]
    MovieSvc -->|JDBC| DB
    ShowSvc -->|JDBC| DB
    BookingSvc -->|SELECT ... FOR UPDATE| DB

    subgraph Future_Ready_Mesh["Future-Ready Service Extensions"]
        NotifySvc["Notification Service (:8085)"]
        RecSvc["Recommendation Service (:8086)"]
        PaySvc["Payment Service (:8087)"]
    end

    BookingSvc -.->|Booking Confirmed / Hold Expiring| NotifySvc
    BookingSvc -.->|Checkout Settlement| PaySvc
    MovieSvc -.->|Watch & Language Graph| RecSvc
```

---

## Service Diagram

| Service | Port | Technology | Core Responsibilities |
| :--- | :---: | :--- | :--- |
| **Eureka Discovery** | `8761` | Spring Cloud Netflix Eureka | Dynamic service registry, heartbeats, and `lb://` resolution |
| **API Gateway** | `8080` | Spring Cloud Gateway (WebFlux) | Single ingress, CORS, JWT verification, RBAC header enrichment |
| **User Service** | `8081` | Spring Boot + Spring Security | Registration, BCrypt hashing, JWT issuance, roles & cinema assignment |
| **Movie Service** | `8082` | Spring Boot + JPA | Movie catalog CRUD, language/genre search, release lifecycle |
| **Show Service** | `8083` | Spring Boot + JPA | Multiplexes, screens, physical seat tiers, showtimes & overlap checks |
| **Booking Service** | `8084` | Spring Boot + JPA + PostgreSQL | Pessimistic seat holds, idempotent checkout, M-Tickets & cancellations |
| **Notification Service** *(Future)* | `8085` | Event Consumer | SMS / WhatsApp / Email M-Ticket delivery & expiry reminders |
| **Recommendation Service** *(Future)* | `8086` | Analytics / ML | Personalized film ranking by city, language, and format affinity |
| **Payment Service** *(Future)* | `8087` | PSP Adapter | Production Razorpay / Stripe webhooks & automated refund ledger |

---

## User Roles

### 1. Platform Admin (`ADMIN`)
- **Capabilities:** Manage theaters across cities, assign theater managers, manage user roles, CRUD movie catalog, inspect all bookings and revenue, monitor platform analytics, Eureka registry, and API Gateway health.
- **Pages:** `Dashboard`, `Analytics`, `Users`, `Theaters`, `Managers`, `Movies`, `Reports`, `Monitoring` (`#admin`).

### 2. Theater Manager (`THEATER_MANAGER`)
- **Capabilities:** Scoped strictly to their assigned theater (e.g., *Trio Cinemas Hyderabad*, *Trio Cinemas Vijayawada*, *Trio Cinemas Guntur*, *Trio Cinemas Visakhapatnam*). Configure auditorium screens, manage VIP/Prime/Classic seat tiers and pricing, schedule shows, assign catalog movies, monitor occupancy, and export theater reports.
- **Pages:** `Dashboard`, `Movies`, `Screens`, `Seats & Pricing`, `Shows`, `Reports`, `Revenue` (`#theater-portal`).

### 3. Customer (`CUSTOMER`)
- **Capabilities:** Register, login, browse Now Showing & Coming Soon releases, discover Trio multiplexes, select showtimes, reserve VIP/Available seats in real time, apply offers (`TRIO20`), pay via UPI/Card/NetBanking, download QR M-Tickets, manage profile, and view/cancel booking history.
- **Pages:** `Landing Page`, `Movies`, `Movie Details`, `Theaters` (`#cinemas`), `Shows`, `Seat Selection`, `Checkout`, `Ticket Confirmation`, `Profile` (`#profile`), `Booking History`.

---

## Booking Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant UI as React Frontend
    participant GW as API Gateway (:8080)
    participant BS as Booking Service (:8084)
    participant DB as PostgreSQL

    Customer->>UI: Select Movie, Theater & Showtime
    UI->>GW: GET /api/shows/{id}/seats
    Customer->>UI: Choose VIP / Prime / Classic Seats
    UI->>GW: POST /api/bookings/holds (JWT + seatIds)
    GW->>BS: Forward with X-User-Id & X-User-Role
    BS->>DB: BEGIN TX -> SELECT ... ORDER BY id ASC FOR UPDATE
    alt All seats AVAILABLE
        BS->>DB: UPDATE status='HELD', hold_token, hold_expires_at (+5m)
        BS-->>UI: 200 OK (holdToken, expiresAt)
        Customer->>UI: Complete UPI / Card Checkout (with Idempotency Key)
        UI->>GW: POST /api/bookings & POST /api/bookings/{id}/confirm
        BS->>DB: UPDATE status='BOOKED', booking_id -> COMMIT
        BS-->>UI: 200 OK + QR M-Ticket Pass
    else Any seat HELD or BOOKED
        BS->>DB: ROLLBACK
        BS-->>UI: 409 Conflict (Prompt seat refresh)
    end
```

---

## Seat Allocation Logic & High Concurrency Strategy

1. **Pessimistic Row-Level Locking (`SELECT ... FOR UPDATE`):** The `show_seat_inventory` table is locked transactionally in PostgreSQL (`LockModeType.PESSIMISTIC_WRITE`) before reading or mutating availability.
2. **Deadlock-Free Deterministic Ordering:** Multi-seat hold requests always lock rows in ascending primary-key order (`ORDER BY s.id ASC`), preventing circular lock waits.
3. **Atomic Multi-Seat Rollback:** If 1 out of 4 requested seats is already held or sold, the entire transaction rolls back cleanly with HTTP `409 Conflict`.
4. **5-Minute Hold Expiration Window:** Unpaid holds automatically expire and are reclaimed back to `AVAILABLE` inventory.
5. **Idempotent Payment Confirmation:** Retried checkout submissions reuse `idempotencyKey` to prevent duplicate bookings or double charges.
6. **Database Uniqueness Barrier:** `CONSTRAINT uq_show_seat UNIQUE (show_id, seat_id)` guarantees zero duplicate seat allocations at the storage engine level.

---

## JWT Authentication, API Gateway & Eureka Discovery

* **JWT Authentication:** `user-service` hashes passwords with BCrypt and signs HMAC-SHA256 JWT tokens carrying `userId`, `email`, `role`, and `assignedCinemaId`.
* **API Gateway (`8080`):** `JwtAuthFilter` validates incoming `Authorization: Bearer <token>` headers on protected routes, rejects tampered/expired tokens with `401 Unauthorized`, and injects trusted `X-User-Id`, `X-User-Role`, and `X-User-Email` headers downstream.
* **Eureka Discovery (`8761`):** Every domain microservice registers itself on startup and resolves peers dynamically via `lb://user-service`, `lb://movie-service`, `lb://show-service`, and `lb://booking-service`.

---

## Deployment Process

### Local Development
1. **Initialize PostgreSQL (`triocinemas`):**
   ```powershell
   psql -U postgres -h 127.0.0.1 -d triocinemas -f infrastructure/database/init.sql
   ```
2. **Run Backend Test Suite:**
   ```powershell
   cd backend
   mvn test
   ```
3. **Start Microservices (Ports `8761`, `8080`, `8081`–`8084`):**
   ```powershell
   cd backend/eureka-server; mvn spring-boot:run
   cd backend/api-gateway; mvn spring-boot:run
   cd backend/user-service; mvn spring-boot:run
   cd backend/movie-service; mvn spring-boot:run
   cd backend/show-service; mvn spring-boot:run
   cd backend/booking-service; mvn spring-boot:run
   ```
4. **Start Frontend (`http://localhost:5173`):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

### Docker Compose Deployment
```powershell
cd infrastructure
docker compose up --build -d
```
Services expose: Frontend `5173`, API Gateway `8080`, Eureka `8761`, User `8081`, Movie `8082`, Show `8083`, Booking `8084`, PostgreSQL `5432`.

---

## Screenshots & Preview Verification

Visual preview audits and responsive verification captures (Desktop `1440×900` & Mobile `390×844`) are maintained under [`frontend/screenshots/`](frontend/screenshots) alongside the live browser verification script [`frontend/capture_screenshots.js`](frontend/capture_screenshots.js).

---

## Future Scope

* **Notification Service (`8085`):** Asynchronous WhatsApp, SMS, and email M-Ticket dispatch + hold-expiry reminders via Kafka/RabbitMQ.
* **Recommendation Service (`8086`):** Personalized movie & IMAX/Dolby format recommendations per user watch history and city trends.
* **Payment Service (`8087`):** Live Razorpay / Stripe webhook verification, split multiplex settlement, and automated refund workflows.
* **Dynamic Surge & Loyalty Engine:** Automated Trio Pass point accrual and peak-weekend dynamic tier pricing.
