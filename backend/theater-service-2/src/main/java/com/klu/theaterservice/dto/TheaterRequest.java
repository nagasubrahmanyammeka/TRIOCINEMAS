package com.klu.theaterservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public class TheaterRequest {

    @NotBlank(message = "Theater name cannot be empty")
    private String name;

    private String address;

    private String city;

    @Positive(message = "Number of screens must be at least 1")
    private Integer numberOfScreens = 1;

    private String status = "ACTIVE";

    public TheaterRequest() {
    }

    public TheaterRequest(String name, String address, String city, Integer numberOfScreens, String status) {
        this.name = name;
        this.address = address;
        this.city = city;
        this.numberOfScreens = numberOfScreens;
        this.status = status;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public Integer getNumberOfScreens() {
        return numberOfScreens;
    }

    public void setNumberOfScreens(Integer numberOfScreens) {
        this.numberOfScreens = numberOfScreens;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
