# 🎬 TRIO CINEMAS
### High-Concurrency Entertainment Ticketing & Seat Allocation Engine
**Project ID:** PS003  
**Status:** Complete & Production Ready &bull; 100% Tests Passing

---

## 🌟 Overview

**Trio Cinemas** is an enterprise-grade online cinema ticketing platform designed to withstand extreme, concurrent booking spikes while mathematically guaranteeing zero double-bookings.

It features:
- **High-Concurrency Seat Allocation Engine:** PostgreSQL row-level pessimistic locking (`SELECT ... FOR UPDATE`), 5-minute atomic hold tokens, and unique database constraints.
- **Spring Cloud Microservices:** Eureka Service Discovery, Reactive API Gateway, User Service, Movie Catalogue Service, Show/Screen Scheduling Service, and Booking Engine.
- **JWT Security & RBAC:** Centralized gateway validation, BCrypt password hashing, and role-based access for `CUSTOMER`, `ADMIN`, and `THEATER_MANAGER`.
- **Premium Cinematic Frontend:** React 18, Vite, responsive dark-mode styling with cinema gold accents, interactive seat maps, demo checkout simulation, digital tickets with real QR codes, and administrator / manager portals.

---

## 🏗️ Architecture

```
trio-cinemas/
├── backend/
│   ├── eureka-server/       # Netflix Eureka Service Discovery (Port 8761)
│   ├── api-gateway/         # Reactive Spring Cloud Gateway (Port 8080)
│   ├── user-service/        # Auth, JWT, BCrypt, User Profiles (Port 8081)
│   ├── movie-service/       # Film catalogue, genres, search (Port 8082)
│   ├── show-service/        # Cinemas, screens, showtimes, seats (Port 8083)
│   ├── booking-service/     # Concurrency engine, holds, checkout (Port 8084)
│   └── pom.xml              # Parent Multi-Module Maven POM (Spring Boot 3.3.4)
├── frontend/                # React.js + Vite Cinematic Web App (Port 5173)
├── infrastructure/
│   ├── database/init.sql    # PostgreSQL schema, constraints & seed data
│   └── docker-compose.yml   # Multi-container orchestration
└── docs/
    ├── architecture.md      # System architecture & concurrency model
    ├── api-documentation.md # Complete REST API contracts
    ├── setup-guide.md       # Local & Docker startup instructions
    └── testing-guide.md     # Concurrency testing verification
```

---

## 🚀 Quick Start Guide

### 1. Initialize PostgreSQL Database
Ensure PostgreSQL is running locally on port `5432`:
```powershell
$env:PGPASSWORD = "postgres"
psql -U postgres -h 127.0.0.1 -d triocinemas -f infrastructure/database/init.sql
```

### 2. Run Automated Tests
Execute the entire test suite (including high-concurrency race condition tests):
```powershell
cd backend
mvn test
```
*Result: 100% BUILD SUCCESS across all 7 modules.*

### 3. Start Backend Services
Start Eureka Server, API Gateway, and microservices:
```powershell
# 1. Eureka Server (Port 8761)
cd backend/eureka-server; mvn spring-boot:run

# 2. API Gateway (Port 8080)
cd backend/api-gateway; mvn spring-boot:run

# 3. Domain Services (in separate terminals)
cd backend/user-service; mvn spring-boot:run      # Port 8081
cd backend/movie-service; mvn spring-boot:run     # Port 8082
cd backend/show-service; mvn spring-boot:run      # Port 8083
cd backend/booking-service; mvn spring-boot:run   # Port 8084
```

### 4. Start React Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 👥 Pre-Seeded Demo Credentials

The login dialog includes **1-Click Demo Quick Login** buttons:

| Role | Email | Password | Access Privileges |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@triocinemas.com` | `Admin@123` | Complete operations hub, movie catalogue CRUD, show scheduling, ledger, user roles |
| **Theater Manager** | `manager@triocinemas.com` | `Manager@123` | Assigned theater dashboard, screen capacity, occupancy monitor |
| **Customer** | `customer@triocinemas.com` | `Customer@123` | Browse films, interactive seat selection, coupon discounts, digital passes |

---

## ⚡ Concurrency Model & Double-Booking Protection

Trio Cinemas prevents race conditions and double-bookings through:
1. **Pessimistic Row-Level Locking:** Uses `SELECT ... FOR UPDATE` on `show_seat_inventory` rows.
2. **Deterministic Locking Order:** Enforces `ORDER BY s.id ASC` to eliminate deadlocks.
3. **Atomic Multi-Seat Rollback:** If any seat in a multi-seat request is already reserved, the entire transaction rolls back and returns HTTP `409 Conflict`.
4. **Idempotent Confirmations:** Duplicate payments or retries safely return the existing confirmed booking.
5. **Database Constraint:** Strict database-level uniqueness constraint on `(show_id, seat_id)`.

---

## 🧪 Verified Concurrency Test Results

In `ConcurrencyBookingTests.java`:
- **Scenario:** 10 concurrent threads simultaneously race to reserve the exact same seat at the exact same millisecond.
- **Outcome:** **EXACTLY ONE** thread succeeds (acquiring unique hold token); **NINE** threads are cleanly rejected with HTTP 409 Conflict.
- **Failures:** 0 &bull; **Errors:** 0 &bull; **Time:** 10.63s.
