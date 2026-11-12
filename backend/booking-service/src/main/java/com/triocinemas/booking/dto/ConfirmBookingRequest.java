package com.triocinemas.booking.dto;

public class ConfirmBookingRequest {
    private String paymentMethod = "DEMO_PAY";
    private String idempotencyKey;

    public ConfirmBookingRequest() {}

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public void setIdempotencyKey(String idempotencyKey) { this.idempotencyKey = idempotencyKey; }
}
