package com.klu.movieservice.config;

import com.klu.movieservice.entity.Movie;
import com.klu.movieservice.repository.MovieRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initMovies(MovieRepository movieRepository) {
        return args -> {
            if (movieRepository.count() == 0) {
                Movie movie1 = new Movie();
                movie1.setTitle("Inception");
                movie1.setDescription("A thief who steals corporate secrets through the use of dream-sharing technology.");
                movie1.setGenre("Sci-Fi / Action");
                movie1.setLanguage("English");
                movie1.setDuration(148);
                movie1.setReleaseDate(LocalDate.of(2010, 7, 16));
                movie1.setRating(8.8);
                movie1.setPosterUrl("https://example.com/inception.jpg");
                movie1.setStatus("ACTIVE");
                movieRepository.save(movie1);

                Movie movie2 = new Movie();
                movie2.setTitle("Interstellar");
                movie2.setDescription("A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.");
                movie2.setGenre("Sci-Fi / Adventure");
                movie2.setLanguage("English");
                movie2.setDuration(169);
                movie2.setReleaseDate(LocalDate.of(2014, 11, 7));
                movie2.setRating(8.7);
                movie2.setPosterUrl("https://example.com/interstellar.jpg");
                movie2.setStatus("ACTIVE");
                movieRepository.save(movie2);
            }
        };
    }
}
