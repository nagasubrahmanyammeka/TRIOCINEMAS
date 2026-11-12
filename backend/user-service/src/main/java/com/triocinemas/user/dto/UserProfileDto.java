package com.triocinemas.user.dto;

import java.time.LocalDateTime;

public class UserProfileDto {
    private Long id;
    private String email;
    private String fullName;
    private String phone;
    private String role;
    private Long assignedCinemaId;
    private String status;
    private LocalDateTime createdAt;

    public UserProfileDto() {}

    public UserProfileDto(Long id, String email, String fullName, String phone, String role, Long assignedCinemaId, String status, LocalDateTime createdAt) {
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.phone = phone;
        this.role = role;
        this.assignedCinemaId = assignedCinemaId;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getFullName() { return fullName; }
    public String getPhone() { return phone; }
    public String getRole() { return role; }
    public Long getAssignedCinemaId() { return assignedCinemaId; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
