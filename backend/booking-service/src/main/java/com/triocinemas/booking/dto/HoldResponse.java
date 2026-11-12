package com.triocinemas.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class HoldResponse {
    private String holdToken;
    private Long showId;
    private List<Long> seatIds;
    private List<String> seatLabels;
    private BigDecimal totalPrice;
    private LocalDateTime holdExpiresAt;
    private long expiresInSeconds;

    public HoldResponse() {}

    public HoldResponse(String holdToken, Long showId, List<Long> seatIds, List<String> seatLabels, BigDecimal totalPrice, LocalDateTime holdExpiresAt, long expiresInSeconds) {
        this.holdToken = holdToken;
        this.showId = showId;
        this.seatIds = seatIds;
        this.seatLabels = seatLabels;
        this.totalPrice = totalPrice;
        this.holdExpiresAt = holdExpiresAt;
        this.expiresInSeconds = expiresInSeconds;
    }

    public String getHoldToken() { return holdToken; }
    public Long getShowId() { return showId; }
    public List<Long> getSeatIds() { return seatIds; }
    public List<String> getSeatLabels() { return seatLabels; }
    public BigDecimal getTotalPrice() { return totalPrice; }
    public LocalDateTime getHoldExpiresAt() { return holdExpiresAt; }
    public long getExpiresInSeconds() { return expiresInSeconds; }
}
