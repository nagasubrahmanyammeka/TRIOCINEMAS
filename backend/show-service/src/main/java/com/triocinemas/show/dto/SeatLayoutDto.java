package com.triocinemas.show.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class SeatLayoutDto {
    private Long id;
    private Long showId;
    private Long seatId;
    private String seatRow;
    private Integer seatNumber;
    private String seatType;
    private BigDecimal price;
    private String status; // AVAILABLE, HELD, BOOKED
    private LocalDateTime holdExpiresAt;

    public SeatLayoutDto() {}

    public SeatLayoutDto(Long id, Long showId, Long seatId, String seatRow, Integer seatNumber, String seatType, BigDecimal price, String status, LocalDateTime holdExpiresAt) {
        this.id = id;
        this.showId = showId;
        this.seatId = seatId;
        this.seatRow = seatRow;
        this.seatNumber = seatNumber;
        this.seatType = seatType;
        this.price = price;
        this.status = status;
        this.holdExpiresAt = holdExpiresAt;
    }

    public Long getId() { return id; }
    public Long getShowId() { return showId; }
    public Long getSeatId() { return seatId; }
    public String getSeatRow() { return seatRow; }
    public Integer getSeatNumber() { return seatNumber; }
    public String getSeatType() { return seatType; }
    public BigDecimal getPrice() { return price; }
    public String getStatus() { return status; }
    public LocalDateTime getHoldExpiresAt() { return holdExpiresAt; }
}
