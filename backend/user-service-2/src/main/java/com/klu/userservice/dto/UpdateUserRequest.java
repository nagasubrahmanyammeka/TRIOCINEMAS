package com.klu.userservice.dto;

public class UpdateUserRequest {

    private String name;
    private String phone;
    private String password;
    private Boolean enabled;
    private Long theaterId;

    public UpdateUserRequest() {
    }

    public UpdateUserRequest(String name, String phone, String password, Boolean enabled, Long theaterId) {
        this.name = name;
        this.phone = phone;
        this.password = password;
        this.enabled = enabled;
        this.theaterId = theaterId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Boolean getEnabled() {
        return enabled;
    }

    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
    }

    public Long getTheaterId() {
        return theaterId;
    }

    public void setTheaterId(Long theaterId) {
        this.theaterId = theaterId;
    }
}
