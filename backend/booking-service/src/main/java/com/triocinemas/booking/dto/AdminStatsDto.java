package com.triocinemas.booking.dto;

import java.math.BigDecimal;

public class AdminStatsDto {
    private long totalBookings;
    private BigDecimal totalRevenue;
    private long activeShows;
    private double overallOccupancyPercent;

    public AdminStatsDto() {}

    public AdminStatsDto(long totalBookings, BigDecimal totalRevenue, long activeShows, double overallOccupancyPercent) {
        this.totalBookings = totalBookings;
        this.totalRevenue = totalRevenue;
        this.activeShows = activeShows;
        this.overallOccupancyPercent = overallOccupancyPercent;
    }

    public long getTotalBookings() { return totalBookings; }
    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public long getActiveShows() { return activeShows; }
    public double getOverallOccupancyPercent() { return overallOccupancyPercent; }
}
