# Trio Cinemas — Setup and Startup Guide

This guide describes how to run Trio Cinemas both via local processes and containerized via Docker.

---

## 1. Prerequisites

- **Java Development Kit (JDK):** Version 21 or later (`java -version`).
- **Apache Maven:** 3.9+ (Installed at `C:\Users\Teja\tools\apache-maven-3.9.9\bin` or on PATH).
- **Node.js & npm:** Node v20+ (`node -v`, `npm -v`).
- **PostgreSQL:** Version 16+ running on port `5432` with user `postgres` / password `postgres` and database `triocinemas`.

---

## 2. Database Initialization

Execute the SQL initialization script against PostgreSQL:

```bash
# In PowerShell:
$env:PGPASSWORD = "postgres"
psql -U postgres -h 127.0.0.1 -d triocinemas -f infrastructure/database/init.sql
```

This generates:
- Database tables with indexes and constraints
- Pre-seeded users (Admin, Theater Manager, Customer)
- Real film catalogue (*Dune: Part Two*, *Oppenheimer*, *Gladiator II*, etc.)
- Theaters across New York, Los Angeles, San Francisco
- Screen layouts with physical seats (Standard, Premium, Recliner)
- Scheduled shows and independent seat inventory

---

## 3. Starting Backend Services

Start the services in the following order:

### Step 1: Eureka Server (Port 8761)
```powershell
cd backend/eureka-server
mvn spring-boot:run
```
*Wait until Eureka dashboard is reachable at `http://localhost:8761`.*

### Step 2: API Gateway (Port 8080)
```powershell
cd backend/api-gateway
mvn spring-boot:run
```

### Step 3: Domain Microservices
In separate terminal tabs:
```powershell
# User Service (Port 8081)
cd backend/user-service; mvn spring-boot:run

# Movie Service (Port 8082)
cd backend/movie-service; mvn spring-boot:run

# Show Service (Port 8083)
cd backend/show-service; mvn spring-boot:run

# Booking Service (Port 8084)
cd backend/booking-service; mvn spring-boot:run
```

---

## 4. Starting Frontend (Customer Website & Portals)

```powershell
cd frontend
npm install
npm run dev
```

The application will start at `http://localhost:5173`.

---

## 5. Pre-Seeded Demo Credentials

| Role | Email | Password | Access Privileges |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@triocinemas.com` | `Admin@123` | Full control: movies, show scheduler, ledger, roles |
| **Theater Manager** | `manager@triocinemas.com` | `Manager@123` | Assigned theater schedules, occupancy, screen view |
| **Customer** | `customer@triocinemas.com` | `Customer@123` | Browse, hold seats, checkout, my tickets, cancellations |

*Tip: The Sign In modal provides convenient **One-Click Demo Login** buttons for immediate role evaluation.*
