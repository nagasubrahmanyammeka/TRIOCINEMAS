# Trio Cinemas — Architecture & High-Concurrency System Design

**Platform:** Trio Cinemas — *Experience Movies, Seamlessly.*

---

## 1. Executive Summary

**Trio Cinemas** is a multi-theater commercial cinema ticketing and operations platform built to handle extreme concurrency spikes during blockbuster opening releases while strictly guaranteeing zero double-bookings.

The architecture decouples the React 19 storefront and role portals from Spring Boot domain microservices behind **Spring Cloud Gateway**, **Netflix Eureka Service Discovery**, and **PostgreSQL** row-level pessimistic locking.

```mermaid
graph TD
    Client["React 19 + Vite Client (:5173)"] -->|HTTP / REST + JWT| Gateway["Spring Cloud Gateway (:8080)"]
    Gateway -->|Discovery lb://| Eureka["Netflix Eureka Server (:8761)"]
    Gateway -->|JWT & RBAC Headers| UserSvc["User Service (:8081)"]
    Gateway -->|Browse / Search / CRUD| MovieSvc["Movie Service (:8082)"]
    Gateway -->|Theaters, Screens & Shows| ShowSvc["Show Service (:8083)"]
    Gateway -->|Seat Holds & Bookings| BookingSvc["Booking Service (:8084)"]

    UserSvc -->|JDBC| DB[("PostgreSQL (triocinemas)")]
    MovieSvc -->|JDBC| DB
    ShowSvc -->|JDBC| DB
    BookingSvc -->|SELECT ... FOR UPDATE| DB

    BookingSvc -.->|Future Event Bus| NotifySvc["Notification Service (:8085)"]
    BookingSvc -.->|Future PSP Adapter| PaySvc["Payment Service (:8087)"]
    MovieSvc -.->|Future Personalization| RecSvc["Recommendation Service (:8086)"]
```

---

## 2. Microservices Architecture

| Microservice | Port | Primary Responsibilities | Concurrency & Security Role |
| :--- | :--- | :--- | :--- |
| **Eureka Server** | `8761` | Service registration & heartbeat discovery | Dynamic route discovery |
| **API Gateway** | `8080` | Reverse proxy, global CORS, request routing | Centralized JWT verification & `X-User-*` enrichment |
| **User Service** | `8081` | Registration, login, profile, RBAC, manager assignments | BCrypt hashing, signed JWT generation |
| **Movie Service** | `8082` | Film catalogue, genre/language filter, search | Public browsing + Admin write protection |
| **Show Service** | `8083` | Cinemas, screens, seat tiers, show schedules | Overlap conflict prevention & seat inventory mapping |
| **Booking Service** | `8084` | Atomic seat holds, checkout, M-Tickets, cancellations | Row-level locking (`FOR UPDATE`), idempotency keys |
| **Notification Service** *(Planned)* | `8085` | Email/SMS/WhatsApp M-Ticket alerts | Async event consumer |
| **Recommendation Service** *(Planned)* | `8086` | City/language/format personalization | Read-only catalog enrichment |
| **Payment Service** *(Planned)* | `8087` | Razorpay/Stripe webhooks & refunds | Idempotent settlement reconciliation |

---

## 3. High-Concurrency Seat Allocation Engine

```sql
SELECT * FROM show_seat_inventory
WHERE show_id = :showId AND seat_id IN (:seatIds)
ORDER BY id ASC
FOR UPDATE;
```

1. **Transaction Isolation:** `READ_COMMITTED` with explicit pessimistic write locking (`LockModeType.PESSIMISTIC_WRITE`).
2. **Deterministic Locking Order:** Seats are locked in consistent order (`ORDER BY id ASC`) to eliminate deadlocks.
3. **Atomic Multi-Seat Rollback:** Any `HELD` or `BOOKED` seat triggers an immediate rollback and HTTP `409 Conflict`.
4. **5-Minute Hold Token:** Unconfirmed holds expire automatically and return seats to `AVAILABLE`.
5. **Database Constraint:** `uq_show_seat UNIQUE (show_id, seat_id)` enforces integrity at the database level.

---

## 4. Role-Based Frontend Architecture

- **Customer Storefront (`#home`, `#cinemas`, `#profile`):** Unified Obsidian + Terracotta-Amber design system (`Bebas Neue` display headings at weight `400`, `Inter` UI typography, `JetBrains Mono` timers/references), interactive 5-state seat map (`Available`, `VIP Recliner`, `Selected`, `Reserved`, `Sold`), Stripe-inspired checkout, QR M-Ticket confirmation, Trio Pass memberships, and booking history.
- **Theater Manager Portal (`#theater-portal`):** Linear-inspired sidebar workspace strictly scoped to the assigned theater across 7 pages (`Dashboard`, `Movies`, `Screens`, `Seats & Pricing`, `Shows`, `Reports`, `Revenue`).
- **Platform Admin Console (`#admin`):** Enterprise sidebar governance hub across 8 pages (`Dashboard`, `Analytics`, `Users`, `Theaters`, `Managers`, `Movies`, `Reports`, `Monitoring`).
