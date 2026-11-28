-- Trio Cinemas Database Initialization Schema and Seed Data
-- Database: triocinemas (Indian Entertainment & Ticket Booking Engine)

DROP TABLE IF EXISTS booking_items CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS show_seat_inventory CASCADE;
DROP TABLE IF EXISTS shows CASCADE;
DROP TABLE IF EXISTS physical_seats CASCADE;
DROP TABLE IF EXISTS screens CASCADE;
DROP TABLE IF EXISTS cinemas CASCADE;
DROP TABLE IF EXISTS movies CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. USERS
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL DEFAULT 'CUSTOMER', -- 'CUSTOMER', 'ADMIN', 'THEATER_MANAGER'
    assigned_cinema_id BIGINT,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- 2. MOVIES
CREATE TABLE movies (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    synopsis TEXT,
    poster_url TEXT,
    backdrop_url TEXT,
    trailer_url TEXT,
    duration_mins INT NOT NULL,
    release_date DATE,
    language VARCHAR(50) NOT NULL,
    genre VARCHAR(100) NOT NULL,
    rating VARCHAR(20) DEFAULT 'UA',
    status VARCHAR(50) NOT NULL DEFAULT 'NOW_SHOWING', -- 'NOW_SHOWING', 'COMING_SOON'
    cast_members TEXT,
    director VARCHAR(255),
    imdb_score DECIMAL(3, 1) DEFAULT 8.5,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_movies_status ON movies(status);
CREATE INDEX idx_movies_genre ON movies(genre);
CREATE INDEX idx_movies_language ON movies(language);

-- 3. CINEMAS
CREATE TABLE cinemas (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    facilities TEXT,
    manager_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cinemas_city ON cinemas(city);

-- 4. SCREENS
CREATE TABLE screens (
    id BIGSERIAL PRIMARY KEY,
    cinema_id BIGINT NOT NULL REFERENCES cinemas(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    screen_type VARCHAR(50) NOT NULL DEFAULT 'STANDARD', -- 'IMAX', 'DOLBY_ATMOS', '4DX', 'VIP_GOLD', 'STANDARD'
    total_seats INT NOT NULL DEFAULT 40,
    layout_json TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_screens_cinema ON screens(cinema_id);

-- 5. PHYSICAL SEATS
CREATE TABLE physical_seats (
    id BIGSERIAL PRIMARY KEY,
    screen_id BIGINT NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
    seat_row VARCHAR(5) NOT NULL,
    seat_number INT NOT NULL,
    seat_type VARCHAR(50) NOT NULL DEFAULT 'STANDARD', -- 'STANDARD', 'SILVER', 'GOLD', 'PLATINUM', 'VIP', 'COUPLE', 'WHEELCHAIR'
    base_price DECIMAL(10, 2) NOT NULL DEFAULT 200.00,
    seat_status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- 'ACTIVE', 'DISABLED', 'BROKEN'
    CONSTRAINT uq_screen_seat UNIQUE (screen_id, seat_row, seat_number)
);

CREATE INDEX idx_seats_screen ON physical_seats(screen_id);

-- 6. SHOWS
CREATE TABLE shows (
    id BIGSERIAL PRIMARY KEY,
    movie_id BIGINT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
    cinema_id BIGINT NOT NULL REFERENCES cinemas(id) ON DELETE CASCADE,
    screen_id BIGINT NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SCHEDULED',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_shows_movie ON shows(movie_id);
CREATE INDEX idx_shows_cinema ON shows(cinema_id);
CREATE INDEX idx_shows_screen_time ON shows(screen_id, start_time);

-- 7. SHOW SEAT INVENTORY (HIGH CONCURRENCY ALLOCATION ENGINE)
CREATE TABLE show_seat_inventory (
    id BIGSERIAL PRIMARY KEY,
    show_id BIGINT NOT NULL REFERENCES shows(id) ON DELETE CASCADE,
    seat_id BIGINT NOT NULL REFERENCES physical_seats(id) ON DELETE CASCADE,
    seat_row VARCHAR(5) NOT NULL,
    seat_number INT NOT NULL,
    seat_type VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'AVAILABLE', -- 'AVAILABLE', 'HELD', 'BOOKED'
    hold_token VARCHAR(255),
    hold_expires_at TIMESTAMP,
    booking_id BIGINT,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uq_show_seat UNIQUE (show_id, seat_id)
);

CREATE INDEX idx_inv_show_status ON show_seat_inventory(show_id, status);
CREATE INDEX idx_inv_hold_token ON show_seat_inventory(hold_token);
CREATE INDEX idx_inv_hold_expires ON show_seat_inventory(hold_expires_at);

-- 8. BOOKINGS
CREATE TABLE bookings (
    id BIGSERIAL PRIMARY KEY,
    booking_reference VARCHAR(50) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    show_id BIGINT NOT NULL REFERENCES shows(id),
    total_amount DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    final_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(50) DEFAULT 'DEMO_UPI',
    idempotency_key VARCHAR(255) UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_ref ON bookings(booking_reference);

-- 9. BOOKING ITEMS
CREATE TABLE booking_items (
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    inventory_id BIGINT NOT NULL REFERENCES show_seat_inventory(id),
    seat_row VARCHAR(5) NOT NULL,
    seat_number INT NOT NULL,
    seat_type VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL
);

CREATE INDEX idx_items_booking ON booking_items(booking_id);

-- SEED DATA: USERS
INSERT INTO users (id, email, password_hash, full_name, phone, role, status) VALUES
(1, 'admin@triocinemas.com', '$2a$10$tZ8.tZ7.WzM7qfD6fD6yDeN6l3oPZk7Mbmf5d96e0fG9Oa48PZk7M', 'Global Administrator', '+91 98765 43210', 'ADMIN', 'ACTIVE'),
(2, 'manager@triocinemas.com', '$2a$10$tZ8.tZ7.WzM7qfD6fD6yDeN6l3oPZk7Mbmf5d96e0fG9Oa48PZk7M', 'Ramesh Varma (Manager)', '+91 98765 43211', 'THEATER_MANAGER', 'ACTIVE'),
(3, 'customer@triocinemas.com', '$2a$10$tZ8.tZ7.WzM7qfD6fD6yDeN6l3oPZk7Mbmf5d96e0fG9Oa48PZk7M', 'Ananya Sharma', '+91 98765 43212', 'CUSTOMER', 'ACTIVE'),
(4, 'rohit.kumar@triocinemas.com', '$2a$10$tZ8.tZ7.WzM7qfD6fD6yDeN6l3oPZk7Mbmf5d96e0fG9Oa48PZk7M', 'Rohit Kumar', '+91 98765 43213', 'CUSTOMER', 'ACTIVE');

-- MOVIES (INDIAN BLOCKBUSTERS ACROSS TELUGU, HINDI, TAMIL, KANNADA, MALAYALAM, ENGLISH)
INSERT INTO movies (id, title, synopsis, poster_url, backdrop_url, trailer_url, duration_mins, release_date, language, genre, rating, status, cast_members, director, imdb_score) VALUES
(1, 'Kalki 2898 AD', 'Set in a post-apocalyptic world in the year 2898 AD, a modern-day avatar of Vishnu descends to protect the world from evil forces.', 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80', 'https://www.youtube.com/watch?v=kQDd1AhGIHk', 181, '2024-06-27', 'Telugu', 'Sci-Fi / Mythological', 'UA', 'NOW_SHOWING', 'Prabhas, Amitabh Bachchan, Kamal Haasan, Deepika Padukone', 'Nag Ashwin', 8.9),
(2, 'Devara: Part 1', 'An epic coastal drama of power, courage, and redemption set against the turbulent waters of the forgotten islands of Red Sea.', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80', 'https://www.youtube.com/watch?v=F_fGjC7hX5o', 178, '2024-09-27', 'Telugu', 'Action / Drama', 'UA', 'NOW_SHOWING', 'N.T. Rama Rao Jr., Saif Ali Khan, Janhvi Kapoor, Prakash Raj', 'Koratala Siva', 8.6),
(3, 'Stree 2: Sarkate Ka Aatank', 'The town of Chanderi is haunted once again by a terrifying headless entity named Sarkata. Vicky and his friends must unite with Stree to save the town.', 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=800&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1600&auto=format&fit=crop&q=80', 'https://www.youtube.com/watch?v=KVnheQh5_2A', 147, '2024-08-15', 'Hindi', 'Comedy / Horror', 'UA', 'NOW_SHOWING', 'Rajkummar Rao, Shraddha Kapoor, Pankaj Tripathi, Abhishek Banerjee', 'Amar Kaushik', 8.7),
(4, 'Pushpa 2: The Rule', 'Pushpa Raj consolidates his syndicate empire across the red sandalwood heartlands, clashing in an all-out war with Bhanwar Singh Shekhawat.', 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1563089145-599997674d42?w=1600&auto=format&fit=crop&q=80', 'https://www.youtube.com/watch?v=g3JUbgFBb4w', 185, '2024-12-05', 'Telugu', 'Action / Thriller', 'UA', 'NOW_SHOWING', 'Allu Arjun, Rashmika Mandanna, Fahadh Faasil, Sunil', 'Sukumar', 9.2),
(5, 'GOAT: The Greatest of All Time', 'A former elite special antiterrorist operative is drawn back into a catastrophic espionage conspiracy where secrets from Thailand threaten his family.', 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=80', 'https://www.youtube.com/watch?v=bhmwXo5tZ5c', 179, '2024-09-05', 'Tamil', 'Action / Sci-Fi', 'UA', 'NOW_SHOWING', 'Thalapathy Vijay, Prashanth, Prabhu Deva, Mohan, Sneha', 'Venkat Prabhu', 8.4),
(6, 'Oppenheimer (IMAX 70mm)', 'The gripping story of J. Robert Oppenheimer and his role in the Manhattan Project, presented in pristine IMAX with Laser.', 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1600&auto=format&fit=crop&q=80', 'https://www.youtube.com/watch?v=uYPbbksJxIg', 180, '2023-07-21', 'English', 'Biography / Drama', 'A', 'NOW_SHOWING', 'Cillian Murphy, Emily Blunt, Matt Damon, Robert Downey Jr.', 'Christopher Nolan', 8.9),
(7, 'Game Changer', 'An honest IAS officer wages an unrelenting crusade against political corruption through visionary electoral system reforms.', 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600&auto=format&fit=crop&q=80', 'https://www.youtube.com/watch?v=e3B4uP6v0B8', 165, '2025-01-10', 'Telugu', 'Political Action / Thriller', 'UA', 'COMING_SOON', 'Ram Charan, Kiara Advani, SJ Suryah, Srikanth', 'S. Shankar', 8.8),
(8, 'Kantara: Chapter 1', 'The divine prequel revealing the primordial origins of the legend and the sacred bond between humanity, nature, and the forest deity.', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80', 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80', 'https://www.youtube.com/watch?v=2r1y_HkK6v0', 160, '2025-04-14', 'Kannada', 'Mythological / Action', 'UA', 'COMING_SOON', 'Rishab Shetty, Rukmini Vasanth', 'Rishab Shetty', 9.1);

-- POPULAR INDIAN CINEMAS ACROSS TOP CITIES
INSERT INTO cinemas (id, name, city, address, facilities, manager_id) VALUES
(1, 'AMB Cinemas: Gachibowli', 'Hyderabad', 'Sarath City Capital Mall, Gachibowli, Hyderabad, Telangana 500084', 'Laser IMAX 4K, Dolby Atmos 128-ch, VIP Recliner Lounge, Gourmet Food Court, M-Ticket Entry, Valet Parking', 2),
(2, 'Prasads Multiplex & Large Screen', 'Hyderabad', 'NTR Marg, Central Secretariat, Khairatabad, Hyderabad, Telangana 500063', 'Dual 4K Laser Giant Screen, Dolby Atmos, RealD 3D, Air-conditioned Food Court, Rapid Metro Access', 2),
(3, 'PVR Forum Mall: Koramangala', 'Bengaluru', 'The Forum Mall, Hosur Road, Koramangala, Bengaluru, Karnataka 560095', 'IMAX with Laser, 4DX Dynamic Motion, Gold Class Recliners, Gourmet Popcorn Bar, M-Ticket', 2),
(4, 'PVR ICON: Phoenix Palladium', 'Mumbai', 'High Street Phoenix, Senapati Bapat Marg, Lower Parel, Mumbai, Maharashtra 400013', 'Dolby Cinema, PXL Giant Screen, Heated Luxe Recliners, Private Butler Service, Valet Parking', NULL),
(5, 'SPI Escape Cinemas: Express Avenue', 'Chennai', 'Express Avenue Mall, Whites Road, Royapettah, Chennai, Tamil Nadu 600014', 'Dolby Atmos, RDX 4K Laser, Signature Caramel Popcorn, Executive Lounge, Contactless Entry', NULL),
(6, 'PVR Select CITYWALK: Saket', 'Delhi-NCR', 'A-3 District Centre, Saket, New Delhi, Delhi 110017', 'IMAX Laser 3D, Premiere Lounges, Dolby 7.1 Surround, Artisan Gelato Bar, Covered Parking', NULL),
(7, 'PVR Ripples Mall: MG Road', 'Vijayawada', 'Ripples Mall, MG Road, Labbipet, Vijayawada, Andhra Pradesh 520010', '4K Digital Cinema, Dolby 7.1, Luxury Push-Back Seating, Food Court', NULL),
(8, 'INOX Varun Beach: Beach Road', 'Visakhapatnam', 'Varun Beach Mall, Novotel Complex, Beach Road, Visakhapatnam, Andhra Pradesh 530002', 'Sea-view Multiplex, Dolby Atmos, Plush Rockers, Fresh Gourmet Snacks', NULL);

-- Assign manager to Cinema 1
UPDATE users SET assigned_cinema_id = 1 WHERE id = 2;

-- SCREENS
INSERT INTO screens (id, cinema_id, name, screen_type, total_seats) VALUES
(1, 1, 'Screen 1 - AMB Laser IMAX', 'IMAX', 40),
(2, 1, 'Screen 2 - Dolby Atmos Gold', 'DOLBY_ATMOS', 30),
(3, 2, 'Screen 1 - Prasads PCX Giant Screen', 'IMAX', 40),
(4, 3, 'Screen 1 - PVR IMAX Koramangala', 'IMAX', 40);

-- PHYSICAL SEATS FOR SCREEN 1 (40 seats: Rows A-D, 10 seats each)
-- Row A: Classic ₹175, Row B: Classic ₹175, Row C: Prime Plus ₹295, Row D: Recliner ₹450
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 1, 'A', s, 'STANDARD', 175.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 1, 'B', s, 'STANDARD', 175.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 1, 'C', s, 'PREMIUM', 295.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 1, 'D', s, 'RECLINER', 450.00 FROM generate_series(1, 10) s;

-- PHYSICAL SEATS FOR SCREEN 2 (30 seats)
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 2, 'A', s, 'STANDARD', 160.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 2, 'B', s, 'PREMIUM', 270.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 2, 'C', s, 'RECLINER', 420.00 FROM generate_series(1, 10) s;

-- PHYSICAL SEATS FOR SCREEN 3 (40 seats)
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 3, 'A', s, 'STANDARD', 180.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 3, 'B', s, 'STANDARD', 180.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 3, 'C', s, 'PREMIUM', 300.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 3, 'D', s, 'RECLINER', 460.00 FROM generate_series(1, 10) s;

-- PHYSICAL SEATS FOR SCREEN 4 (40 seats)
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 4, 'A', s, 'STANDARD', 190.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 4, 'B', s, 'STANDARD', 190.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 4, 'C', s, 'PREMIUM', 310.00 FROM generate_series(1, 10) s;
INSERT INTO physical_seats (screen_id, seat_row, seat_number, seat_type, base_price)
SELECT 4, 'D', s, 'RECLINER', 480.00 FROM generate_series(1, 10) s;

-- SHOWS (Today and Tomorrow)
INSERT INTO shows (id, movie_id, cinema_id, screen_id, start_time, end_time, status) VALUES
(1, 1, 1, 1, CURRENT_DATE + TIME '10:30:00', CURRENT_DATE + TIME '13:31:00', 'SCHEDULED'),
(2, 1, 1, 1, CURRENT_DATE + TIME '14:45:00', CURRENT_DATE + TIME '17:46:00', 'SCHEDULED'),
(3, 1, 1, 1, CURRENT_DATE + TIME '19:00:00', CURRENT_DATE + TIME '22:01:00', 'SCHEDULED'),
(4, 2, 1, 2, CURRENT_DATE + TIME '11:15:00', CURRENT_DATE + TIME '14:13:00', 'SCHEDULED'),
(5, 2, 1, 2, CURRENT_DATE + TIME '15:30:00', CURRENT_DATE + TIME '18:28:00', 'SCHEDULED'),
(6, 3, 2, 3, CURRENT_DATE + TIME '13:00:00', CURRENT_DATE + TIME '15:27:00', 'SCHEDULED'),
(7, 4, 3, 4, CURRENT_DATE + TIME '18:30:00', CURRENT_DATE + TIME '21:35:00', 'SCHEDULED'),
(8, 1, 1, 1, CURRENT_DATE + INTERVAL '1 day' + TIME '11:00:00', CURRENT_DATE + INTERVAL '1 day' + TIME '14:01:00', 'SCHEDULED'),
(9, 1, 1, 1, CURRENT_DATE + INTERVAL '1 day' + TIME '18:30:00', CURRENT_DATE + INTERVAL '1 day' + TIME '21:31:00', 'SCHEDULED');

-- GENERATE SHOW SEAT INVENTORY FOR SHOWS
INSERT INTO show_seat_inventory (show_id, seat_id, seat_row, seat_number, seat_type, price, status, version)
SELECT 1, ps.id, ps.seat_row, ps.seat_number, ps.seat_type, ps.base_price, 'AVAILABLE', 0
FROM physical_seats ps WHERE ps.screen_id = 1;

INSERT INTO show_seat_inventory (show_id, seat_id, seat_row, seat_number, seat_type, price, status, version)
SELECT 2, ps.id, ps.seat_row, ps.seat_number, ps.seat_type, ps.base_price, 'AVAILABLE', 0
FROM physical_seats ps WHERE ps.screen_id = 1;

INSERT INTO show_seat_inventory (show_id, seat_id, seat_row, seat_number, seat_type, price, status, version)
SELECT 3, ps.id, ps.seat_row, ps.seat_number, ps.seat_type, ps.base_price, 'AVAILABLE', 0
FROM physical_seats ps WHERE ps.screen_id = 1;

INSERT INTO show_seat_inventory (show_id, seat_id, seat_row, seat_number, seat_type, price, status, version)
SELECT 4, ps.id, ps.seat_row, ps.seat_number, ps.seat_type, ps.base_price, 'AVAILABLE', 0
FROM physical_seats ps WHERE ps.screen_id = 2;

INSERT INTO show_seat_inventory (show_id, seat_id, seat_row, seat_number, seat_type, price, status, version)
SELECT 5, ps.id, ps.seat_row, ps.seat_number, ps.seat_type, ps.base_price, 'AVAILABLE', 0
FROM physical_seats ps WHERE ps.screen_id = 2;

INSERT INTO show_seat_inventory (show_id, seat_id, seat_row, seat_number, seat_type, price, status, version)
SELECT 6, ps.id, ps.seat_row, ps.seat_number, ps.seat_type, ps.base_price, 'AVAILABLE', 0
FROM physical_seats ps WHERE ps.screen_id = 3;

INSERT INTO show_seat_inventory (show_id, seat_id, seat_row, seat_number, seat_type, price, status, version)
SELECT 7, ps.id, ps.seat_row, ps.seat_number, ps.seat_type, ps.base_price, 'AVAILABLE', 0
FROM physical_seats ps WHERE ps.screen_id = 4;

-- RESET SEQUENCES
SELECT setval('users_id_seq', (SELECT COALESCE(MAX(id), 1) FROM users));
SELECT setval('movies_id_seq', (SELECT COALESCE(MAX(id), 1) FROM movies));
SELECT setval('cinemas_id_seq', (SELECT COALESCE(MAX(id), 1) FROM cinemas));
SELECT setval('screens_id_seq', (SELECT COALESCE(MAX(id), 1) FROM screens));
SELECT setval('physical_seats_id_seq', (SELECT COALESCE(MAX(id), 1) FROM physical_seats));
SELECT setval('shows_id_seq', (SELECT COALESCE(MAX(id), 1) FROM shows));
SELECT setval('show_seat_inventory_id_seq', (SELECT COALESCE(MAX(id), 1) FROM show_seat_inventory));
SELECT setval('bookings_id_seq', (SELECT COALESCE(MAX(id), 1) FROM bookings));
SELECT setval('booking_items_id_seq', (SELECT COALESCE(MAX(id), 1) FROM booking_items));
