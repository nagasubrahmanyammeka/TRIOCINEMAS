package com.triocinemas.booking.dto;

import java.util.List;

public class HoldRequest {
    private Long showId;
    private List<Long> seatIds;

    public HoldRequest() {}

    public HoldRequest(Long showId, List<Long> seatIds) {
        this.showId = showId;
        this.seatIds = seatIds;
    }

    public Long getShowId() { return showId; }
    public void setShowId(Long showId) { this.showId = showId; }
    public List<Long> getSeatIds() { return seatIds; }
    public void setSeatIds(List<Long> seatIds) { this.seatIds = seatIds; }
}
