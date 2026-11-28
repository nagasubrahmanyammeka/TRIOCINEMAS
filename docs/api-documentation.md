# Trio Cinemas — API Documentation

All frontend and third-party requests are routed through the central **API Gateway** on `http://localhost:8080`.

---

## 1. Authentication & Users (`user-service`)

### Register Customer
- **Endpoint:** `POST /api/auth/register`
- **Request Body:**
```json
{
  "email": "customer@triocinemas.com",
  "password": "Customer@123",
  "fullName": "Alex Mercer",
  "phone": "+1-555-0102"
}
```
- **Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "id": 3,
  "email": "customer@triocinemas.com",
  "fullName": "Alex Mercer",
  "role": "CUSTOMER",
  "assignedCinemaId": null
}
```

### User Login
- **Endpoint:** `POST /api/auth/login`
- **Request Body:**
```json
{
  "email": "admin@triocinemas.com",
  "password": "Admin@123"
}
```
- **Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "id": 1,
  "email": "admin@triocinemas.com",
  "fullName": "Global Administrator",
  "role": "ADMIN"
}
```

---

## 2. Movies (`movie-service`)

### Get All Movies
- **Endpoint:** `GET /api/movies?genre=&language=&search=&status=`
- **Response (200 OK):**
```json
[
  {
    "id": 1,
    "title": "Dune: Part Two",
    "synopsis": "Paul Atreides unites with Chani and the Fremen...",
    "posterUrl": "https://images.unsplash.com/...",
    "durationMins": 166,
    "language": "English",
    "genre": "Sci-Fi / Adventure",
    "rating": "PG-13",
    "status": "NOW_SHOWING",
    "imdbScore": 8.9
  }
]
```

### Search Movies
- **Endpoint:** `GET /api/movies/search?q=Dune`

---

## 3. Shows & Seats (`show-service`)

### Get Scheduled Shows
- **Endpoint:** `GET /api/shows?movieId=1&cinemaId=1`
- **Response (200 OK):**
```json
[
  {
    "id": 1,
    "movieId": 1,
    "cinemaId": 1,
    "cinemaName": "Trio Grand IMAX Metropolis",
    "cinemaCity": "New York",
    "screenName": "Auditorium 1 - IMAX Laser",
    "screenType": "IMAX",
    "startTime": "2026-10-22T14:30:00",
    "endTime": "2026-10-22T17:16:00",
    "status": "SCHEDULED",
    "availableSeats": 38,
    "totalSeats": 40
  }
]
```

### Get Show Seat Layout (Real-time Inventory)
- **Endpoint:** `GET /api/shows/{id}/seats`
- **Response (200 OK):**
```json
[
  {
    "id": 1,
    "showId": 1,
    "seatId": 1,
    "seatRow": "A",
    "seatNumber": 1,
    "seatType": "STANDARD",
    "price": 250.00,
    "status": "AVAILABLE",
    "holdExpiresAt": null
  }
]
```

---

## 4. High-Concurrency Booking Engine (`booking-service`)

### Acquire Temporary Seat Hold
- **Endpoint:** `POST /api/bookings/holds`
- **Request Body:**
```json
{
  "showId": 1,
  "seatIds": [1, 2]
}
```
- **Response (200 OK):**
```json
{
  "holdToken": "7d9b7f5a-4b92-4f32-9c31-1823901b0f51",
  "showId": 1,
  "seatIds": [1, 2],
  "seatLabels": ["A1", "A2"],
  "totalPrice": 500.00,
  "holdExpiresAt": "2026-10-22T19:15:00",
  "expiresInSeconds": 300
}
```
- **Error Response on Conflict (409 Conflict):**
```json
{
  "message": "Seats A1 are currently reserved by another customer. Please choose alternative seats."
}
```

### Create Pending Booking
- **Endpoint:** `POST /api/bookings`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "holdToken": "7d9b7f5a-4b92-4f32-9c31-1823901b0f51",
  "showId": 1,
  "couponCode": "TRIO20",
  "idempotencyKey": "idemp-01928301"
}
```
- **Response (201 Created):**
```json
{
  "id": 1,
  "bookingReference": "TRIO-A92B1C3D",
  "totalAmount": 500.00,
  "discountAmount": 100.00,
  "finalAmount": 400.00,
  "status": "PENDING"
}
```

### Confirm Booking & Payment
- **Endpoint:** `POST /api/bookings/{id}/confirm`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "paymentMethod": "DEMO_CARD",
  "idempotencyKey": "idemp-01928301-confirm"
}
```
- **Response (200 OK):**
```json
{
  "id": 1,
  "bookingReference": "TRIO-A92B1C3D",
  "status": "CONFIRMED",
  "finalAmount": 400.00
}
```

### Get Digital Ticket Pass
- **Endpoint:** `GET /api/bookings/{id}/ticket`
- **Response (200 OK):**
```json
{
  "bookingReference": "TRIO-A92B1C3D",
  "movieTitle": "Dune: Part Two",
  "cinemaName": "Trio Grand IMAX Metropolis",
  "seatLabels": ["A1", "A2"],
  "amountPaid": 400.00,
  "qrCodePayload": "https://triocinemas.com/tickets/verify?ref=TRIO-A92B1C3D"
}
```
