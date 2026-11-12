# Trio Cinemas — Testing and Quality Assurance Guide

**Project ID:** PS003  
**Test Suite Status:** 100% Passing (0 failures, 0 errors across all microservices)

---

## 1. Automated Test Architecture

The platform includes automated JUnit 5 and Spring Boot Test suites covering:
1. **User Authentication & RBAC:** Registration, login, bad credentials, duplicate email rejections.
2. **Movie Service:** Now showing, coming soon, dynamic keyword search.
3. **Show Scheduling Conflicts:** Prevents scheduling overlapping shows in the same auditorium.
4. **Pessimistic Concurrency Engine:** Simultaneous multi-threaded seat allocation tests.
5. **Idempotency & Ticket Verification:** Duplicate confirmation safety and digital pass generation.

---

## 2. Concurrency Test Scenarios (`ConcurrencyBookingTests.java`)

### Test Scenario A: Contested Seat Under High Concurrency
- **Setup:** 10 concurrent worker threads fire at the exact same millisecond using a `CountDownLatch`.
- **Target:** Seat ID 10 in Show 1.
- **Assertion:**
  - `successCount == 1`: Exactly ONE thread successfully acquires the seat hold.
  - `conflictCount == 9`: The remaining 9 threads are safely rejected with HTTP 409 Conflict.
  - `holdTokens.size() == 1`: Exactly one unique hold token is generated.
- **Actual Result:** **PASS** (Time: 10.63s).

### Test Scenario B: Non-Conflicting Concurrent Seats
- **Setup:** Two customers attempt to hold different seats (Seat 1 and Seat 2) simultaneously.
- **Assertion:**
  - Both threads complete successfully with distinct hold tokens without blocking each other.
- **Actual Result:** **PASS**.

### Test Scenario C: End-to-End Booking Confirmation & Idempotency
- **Setup:**
  1. Acquire temporary hold.
  2. Create pending booking with 20% promo discount code (`TRIO20`).
  3. Confirm booking with demo card payment.
  4. Repeat confirmation request with same ID.
- **Assertion:**
  - Status transitions from `PENDING` to `CONFIRMED`.
  - Seats transition to `BOOKED` and link to `booking_id`.
  - Duplicate confirmation returns the confirmed booking idempotently without double-charging or duplicating records.
  - Digital ticket QR code payload is verified.
- **Actual Result:** **PASS**.

---

## 3. How to Execute Tests

To run all unit and concurrency test suites across all microservices:

```powershell
cd backend
mvn test
```

### Verified Test Output Summary
```
[INFO] Reactor Summary for Trio Cinemas Parent 1.0.0:
[INFO] 
[INFO] Trio Cinemas Parent ................................ SUCCESS
[INFO] Eureka Server ...................................... SUCCESS
[INFO] API Gateway ........................................ SUCCESS
[INFO] User Service ....................................... SUCCESS
[INFO] Movie Service ...................................... SUCCESS
[INFO] Show Service ....................................... SUCCESS
[INFO] Booking Service .................................... SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```
