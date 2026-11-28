package com.klu.bookingservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "movie_id")
    private Long movieId;

    @Column(name = "theater_id")
    private Long theaterId;

    @Column(name = "show_id", nullable = false)
    private Long showId;

    @Column(name = "number_of_tickets")
    private Integer numberOfTickets;

    @Column(name = "ticket_price")
    private Double ticketPrice;

    @Column(name = "total_fare")
    private Double totalFare;

    @Column(name = "booking_date")
    private LocalDateTime bookingDate;

    @Column(name = "booking_status")
    private String bookingStatus = "CONFIRMED";

    // Legacy schema compatibility fields
    @Column(name = "status", nullable = false)
    private String status = "CONFIRMED";

    @Column(name = "total_amount")
    private Double totalAmount;

    @Column(name = "booking_time")
    private LocalDateTime bookingTime;

    public Booking() {
    }

    public Booking(Long id, Long userId, Long movieId, Long theaterId, Long showId, Integer numberOfTickets, Double ticketPrice, Double totalFare, LocalDateTime bookingDate, String bookingStatus) {
        this.id = id;
        this.userId = userId;
        this.movieId = movieId;
        this.theaterId = theaterId;
        this.showId = showId;
        this.numberOfTickets = numberOfTickets;
        this.ticketPrice = ticketPrice;
        this.totalFare = totalFare;
        this.bookingDate = bookingDate;
        this.bookingStatus = bookingStatus;
        this.status = bookingStatus;
        this.totalAmount = totalFare;
        this.bookingTime = bookingDate;
    }

    @PrePersist
    protected void onCreate() {
        if (this.bookingDate == null) {
            this.bookingDate = LocalDateTime.now();
        }
        if (this.bookingTime == null) {
            this.bookingTime = this.bookingDate;
        }
        if (this.totalAmount == null) {
            this.totalAmount = this.totalFare;
        }
        if (this.status == null) {
            this.status = this.bookingStatus;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.status = this.bookingStatus;
        this.totalAmount = this.totalFare;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getMovieId() {
        return movieId;
    }

    public void setMovieId(Long movieId) {
        this.movieId = movieId;
    }

    public Long getTheaterId() {
        return theaterId;
    }

    public void setTheaterId(Long theaterId) {
        this.theaterId = theaterId;
    }

    public Long getShowId() {
        return showId;
    }

    public void setShowId(Long showId) {
        this.showId = showId;
    }

    public Integer getNumberOfTickets() {
        return numberOfTickets;
    }

    public void setNumberOfTickets(Integer numberOfTickets) {
        this.numberOfTickets = numberOfTickets;
    }

    public Double getTicketPrice() {
        return ticketPrice;
    }

    public void setTicketPrice(Double ticketPrice) {
        this.ticketPrice = ticketPrice;
    }

    public Double getTotalFare() {
        return totalFare;
    }

    public void setTotalFare(Double totalFare) {
        this.totalFare = totalFare;
        this.totalAmount = totalFare;
    }

    public LocalDateTime getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(LocalDateTime bookingDate) {
        this.bookingDate = bookingDate;
        this.bookingTime = bookingDate;
    }

    public String getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(String bookingStatus) {
        this.bookingStatus = bookingStatus;
        this.status = bookingStatus;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
        this.bookingStatus = status;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(Double totalAmount) {
        this.totalAmount = totalAmount;
        this.totalFare = totalAmount;
    }

    public LocalDateTime getBookingTime() {
        return bookingTime;
    }

    public void setBookingTime(LocalDateTime bookingTime) {
        this.bookingTime = bookingTime;
    }
}
