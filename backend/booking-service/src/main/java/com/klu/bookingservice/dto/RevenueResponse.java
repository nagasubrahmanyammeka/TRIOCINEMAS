package com.klu.bookingservice.dto;

public class RevenueResponse {

    private long totalBookings;
    private long totalTickets;
    private double totalFare;

    public RevenueResponse() {
    }

    public RevenueResponse(long totalBookings, long totalTickets, double totalFare) {
        this.totalBookings = totalBookings;
        this.totalTickets = totalTickets;
        this.totalFare = totalFare;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public long getTotalTickets() {
        return totalTickets;
    }

    public void setTotalTickets(long totalTickets) {
        this.totalTickets = totalTickets;
    }

    public double getTotalFare() {
        return totalFare;
    }

    public void setTotalFare(double totalFare) {
        this.totalFare = totalFare;
    }
}
