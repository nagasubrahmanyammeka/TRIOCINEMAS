package com.klu.theaterservice.config;

import com.klu.theaterservice.entity.Show;
import com.klu.theaterservice.entity.Theater;
import com.klu.theaterservice.repository.ShowRepository;
import com.klu.theaterservice.repository.TheaterRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initTheatersAndShows(TheaterRepository theaterRepository, ShowRepository showRepository) {
        return args -> {
            if (theaterRepository.count() == 0) {
                Theater theater = new Theater();
                theater.setName("PVR Cinemas - Grand Mall");
                theater.setAddress("MG Road, Cyber City");
                theater.setCity("Hyderabad");
                theater.setNumberOfScreens(5);
                theater.setStatus("ACTIVE");
                Theater savedTheater = theaterRepository.save(theater);

                if (showRepository.count() == 0) {
                    Show show1 = new Show();
                    show1.setMovieId(1L);
                    show1.setTheaterId(savedTheater.getId());
                    show1.setScreenNumber(1);
                    show1.setShowDate(LocalDate.now());
                    show1.setShowTime("18:30");
                    show1.setTicketPrice(250.00);
                    show1.setAvailableSeats(50);
                    showRepository.save(show1);

                    Show show2 = new Show();
                    show2.setMovieId(2L);
                    show2.setTheaterId(savedTheater.getId());
                    show2.setScreenNumber(2);
                    show2.setShowDate(LocalDate.now());
                    show2.setShowTime("21:00");
                    show2.setTicketPrice(300.00);
                    show2.setAvailableSeats(60);
                    showRepository.save(show2);
                }
            } else if (showRepository.count() == 0) {
                Theater first = theaterRepository.findAll().get(0);
                Show show = new Show();
                show.setMovieId(1L);
                show.setTheaterId(first.getId());
                show.setScreenNumber(1);
                show.setShowDate(LocalDate.now());
                show.setShowTime("18:30");
                show.setTicketPrice(250.00);
                show.setAvailableSeats(50);
                showRepository.save(show);
            }
        };
    }
}
