package com.triocinemas.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class BookingResponseDto {
    private Long id;
    private String bookingReference;
    private Long userId;
    private String userEmail;
    private Long showId;
    private BigDecimal totalAmount;
    private BigDecimal discountAmount;
    private BigDecimal finalAmount;
    private String status;
    private String paymentMethod;
    private LocalDateTime createdAt;
    private List<BookingItemDto> items;

    public static class BookingItemDto {
        private String seatRow;
        private Integer seatNumber;
        private String seatType;
        private BigDecimal price;

        public BookingItemDto() {}
        public BookingItemDto(String seatRow, Integer seatNumber, String seatType, BigDecimal price) {
            this.seatRow = seatRow;
            this.seatNumber = seatNumber;
            this.seatType = seatType;
            this.price = price;
        }

        public String getSeatRow() { return seatRow; }
        public Integer getSeatNumber() { return seatNumber; }
        public String getSeatType() { return seatType; }
        public BigDecimal getPrice() { return price; }
    }

    public BookingResponseDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public Long getShowId() { return showId; }
    public void setShowId(Long showId) { this.showId = showId; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }
    public BigDecimal getFinalAmount() { return finalAmount; }
    public void setFinalAmount(BigDecimal finalAmount) { this.finalAmount = finalAmount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public List<BookingItemDto> getItems() { return items; }
    public void setItems(List<BookingItemDto> items) { this.items = items; }
}
