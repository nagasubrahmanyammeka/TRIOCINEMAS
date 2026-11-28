package com.klu.theaterservice.dto;

public class TheaterResponse {

    private Long id;
    private String name;
    private String address;
    private String city;
    private Integer numberOfScreens;
    private String status;

    public TheaterResponse() {
    }

    public TheaterResponse(Long id, String name, String address, String city, Integer numberOfScreens, String status) {
        this.id = id;
        this.name = name;
        this.address = address;
        this.city = city;
        this.numberOfScreens = numberOfScreens;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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
