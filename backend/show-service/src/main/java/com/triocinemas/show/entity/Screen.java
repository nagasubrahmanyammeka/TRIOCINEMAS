package com.triocinemas.show.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "screens")
public class Screen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cinema_id", nullable = false)
    private Long cinemaId;

    @Column(nullable = false)
    private String name;

    @Column(name = "screen_type", nullable = false)
    private String screenType = "STANDARD"; // IMAX, DOLBY_ATMOS, 4DX, VIP_GOLD, STANDARD

    @Column(name = "total_seats", nullable = false)
    private Integer totalSeats = 40;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Screen() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getCinemaId() { return cinemaId; }
    public void setCinemaId(Long cinemaId) { this.cinemaId = cinemaId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getScreenType() { return screenType; }
    public void setScreenType(String screenType) { this.screenType = screenType; }
    public Integer getTotalSeats() { return totalSeats; }
    public void setTotalSeats(Integer totalSeats) { this.totalSeats = totalSeats; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
