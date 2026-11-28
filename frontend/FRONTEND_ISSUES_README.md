# Frontend Alignment, Font & UI Issues Audit

**Tested URL:** `http://localhost:5173/` (frontend-only mode with fallback catalog and demo auth `admin@triocinemas.com`)  
**Viewports Tested:** Desktop (`1440×900`, dpr=1) and Mobile (`390×844`, dpr=2, touch)  
**Test Date:** 2026-11-12

---

## Global Typography & Font Issues

- [ ] **Faux-bold synthesis on `Bebas Neue` display headings**
  - **Loaded fonts (`document.fonts`):** `Bebas Neue` (`400`), `Inter` (`400`, `500`, `600`, `700`, `800`). (`Inter 300` and `Oswald 500/600/700` were unloaded/unused.)
  - **Issue:** Display headings (`h1`, `h2`, card/modal `h3`) declare `"Bebas Neue", Oswald, sans-serif` with `fontWeight: 700`, while only weight `400` of `Bebas Neue` is loaded, causing browser faux-bold synthesis (unlike the Navbar `TRIO CINEMAS` brand, which uses `fontWeight: 400`).
- [ ] **Native form controls fall back to `Arial` (`12px–15.2px`)**
  - **Issue:** `<button>`, `<input>`, and `<select>` elements lack `font-family: inherit`, causing `Arial` to render across:
    - `Navbar`: search input (`14.08px`), city button (`13.6px`)
    - `HeroBanner`: `More Details` button (`14.4px`)
    - `App.jsx`: language pills (`13.12px`), genre pills (`12.48px`), FAQ question buttons (`15.2px`)
    - `Footer`: newsletter input (`13.6px`)
    - `CitySelectorModal`: search input and "OTHER CITIES" chip buttons (`13.12px`)
    - `AuthModal`: form inputs (`14.4px`)
    - `MovieDetailsModal`: date pills, format pills, and showtime buttons
    - `SeatSelectionModal`: seat number buttons (`12px`)
    - `CheckoutModal`: coupon/UPI inputs (`13.6px`) and wallet chips (`GPAY`, `PHONEPE`, `PAYTM`, `BHIM`, `12px`)
    - `AdminPortal`: tab buttons, `By Revenue (₹)` / `By Bookings (#)` toggles, and `<select>` dropdowns (`12px–13.6px`; `datetime-local` inputs render in `monospace` `13.33px`)
- [ ] **Sub-11px microscopic text**
  - `Navbar` `"ENTERTAINMENT DISCOVERY"` subtitle: `10.4px` (`Inter`, `700`, `letterSpacing: 1.248px`)
  - `Navbar` `"ADMIN"` role badge (when authenticated): `9.92px`
  - `SeatSelectionModal` sold-out `"✕"` glyph: `10px`
  - `DigitalTicketModal` `"TRIO CINEMAS M-TICKET PASS"` eyebrow: `10.88px`

---

## High-Priority Mobile Layout & Clipping Issues (`390×844`)

- [ ] **`Navbar` (`src/components/Navbar.jsx`) — Horizontal overflow & unreachable hamburger menu**
  - When authenticated on `390×844`, the Navbar row overflows horizontally (`body.scrollWidth: 446px` vs `390px` viewport; clipped by `overflow-x: hidden`).
  - The user avatar pill extends to `x=406`, pushing the hamburger menu button (`Toggle Navigation Menu`) completely off-screen (`right: 446`) and making it unreachable.
- [ ] **`HeroBanner` (`src/components/HeroBanner.jsx`) — Carousel controls overlap `More Details` button**
  - On `390×844`, the absolute-positioned carousel `<` `>` arrows and slide pill sit directly on top of the `More Details` button (`<` covers `"Mor"`, `>` covers `"e Detai"`, leaving `"ls"` visible).
- [ ] **`SeatSelectionModal` (`src/components/SeatSelectionModal.jsx`) — Seat grid & footer clipping**
  - Horizontal seat rows (`scrollW: 362 > clientW: 248`) are centered inside an overflow container, clipping row labels (`D`, `C`, `B`, `A`) and seats `1–2` (left) and `9–10` (right).
  - The modal footer (`Selected Seats`, `No seats selected`, `Proceed`) overflows the `810px` modal height and is sliced/cut off at the bottom of the viewport.
- [ ] **`CheckoutModal` (`src/components/CheckoutModal.jsx`) — Right-edge price clipping & cramped header**
  - Amounts on the right of Order Summary (`Ticket Subtotal`, `Convenience Fee`, `Total Payable`) are clipped at the right edge (`₹450.0(`, `₹35.4(`, `₹485.4(`).
  - Header wraps awkwardly (`BOOKING & / PAYMENT / CHECKOUT` into 3 lines, subtitle into 4 lines, `Seats Locked: 4:58` into 3 lines).

---

## Desktop & Cross-Viewport Alignment / UI Issues

### Home Page (`src/App.jsx`, `src/components/MovieCard.jsx`, `src/components/HeroBanner.jsx`, `src/components/Navbar.jsx`)
- [ ] **`Navbar` icon contrast:** On desktop (`1440×900`), the building icon next to `Theater Operations` renders very dark against the dark header background (low contrast).
- [ ] **`HeroBanner` indicator dots:** Inactive carousel dots to the right of `<` `>` arrows have very low contrast against the dark background.
- [ ] **Language strip scroll hint (`390×844`):** Language strip overflows horizontally (`Tamil` clipped at right edge; `Kannada`, `Malayalam`, `English` off-screen) without a visual scroll cue.
- [ ] **`MovieCard` title truncation (`1440×900`):** In the 5-column grid (`221×498` cards), `Stree 2: Sarkate Ka Aatank` (`scrollW: 209 > clientW: 190`) and `The Greatest of All Time (GOAT)` (`scrollW: 242 > clientW: 190`) truncate with `...`.
- [ ] **`MovieCard` metadata row alignment (`1440×900`):** On `Devara: Part 1`, `"2D, IMAX 2D, Dolby Atmos"` wraps onto 2 lines inside a `flex-nowrap` row (`h: 44px` vs `25px` on sibling cards), pushing `"• 172m"` far to the right with a wide gap.
- [ ] **Section heading alignment consistency:** `FREQUENTLY ASKED QUESTIONS` (`h2`) is centered while `THE TRIO EXPERIENCE` and `EXCLUSIVE BANK & UPI OFFERS` (`h2`) are left-aligned.

### Modals
- [ ] **`DigitalTicketModal` (`src/components/DigitalTicketModal.jsx`) — Blank customer account on initial mock booking**
  - Opening the pre-existing mock booking (`TRIO-20261022-8491`) from `MyBookingsModal` renders the `"Customer Account"` label with a blank value beneath it (whereas a newly completed checkout displays `arjun.verma@example.com`).

### Portals (`src/components/AdminPortal.jsx`, `src/components/AnalyticsCharts.jsx`, `src/components/TheaterManagerPortal.jsx`)
- [ ] **`AdminPortal` — `Trending Titles & Occupancy` bar alignment (Desktop):** The `"Occupancy"` progress bar column shifts horizontally per row depending on badge width (`Near Capacity` vs `Normal Demand`).
- [ ] **`AdminPortal` — Mobile clipping & tight wrapping (`390×844`):** Tab bar clips on the right (`Schedule...`), and `Income Generated per Movie` rows compress tightly so movie title + `(Telugu 2D)` wrap awkwardly beside `₹48,500 (37.6%)`.
- [ ] **`AdminPortal` — `Movie Catalogue` tab mock display bug:** In `Active Film Catalogue (4)`, all 4 movie poster thumbnail slots render as empty dark boxes.
- [ ] **`AdminPortal` — `Schedules` tab mock display bug:** In `Active Schedules (3)`, entries render broken empty metadata strings: `Screen 1 (IMAX) ()` and `• of seats available`.
- [ ] **`AdminPortal` — `Bookings Ledger` tab mock display bug:** `USER EMAIL` column is blank, `ALLOCATED SEATS` only prints `Seats`, and `TIMESTAMP` prints `Invalid Date` on all 3 rows.
- [ ] **`AdminPortal` — `User Roles` tab mock display bug:** All 3 user entries render `• Joined Invalid Date`.
- [ ] **`TheaterManagerPortal` — `Admissions & Bookings (3)` mock display:** `CUSTOMER EMAIL` is blank and `SEATS ALLOCATED` displays generic `"Seats Reserved"` without seat numbers.
- [ ] **`TheaterManagerPortal` — Mobile clipping & icon squish (`390×844`):**
  - Tab bar overflows right (`Screens & Seating Tiers` clipped at right edge; `Admissions & Bookings (3)` and `Analytics & Revenue` pushed off-screen past `x=390`).
  - In `Scheduled Shows`, the small TV icon in `AUDITORIUM` squishes horizontally next to wrapping text (`Screen 1 (IMAX Laser)`), and `SHOWTIME` is partially clipped at the scroll-wrapper edge until scrolled.

---

## Components Passing Layout & Alignment Checks

- **`Footer` (`src/components/Footer.jsx`):** Clean on both Desktop (`1440×900`) and Mobile (`390×844`), aside from `Arial` on the newsletter input.
- **`CitySelectorModal` (`src/components/CitySelectorModal.jsx`):** Centered and fits viewport on both Desktop and Mobile, aside from `Arial` on input/chips.
- **`AuthModal` (`src/components/AuthModal.jsx`):** Centered and fits viewport in both Login and Sign Up modes, aside from `Arial` on inputs.
- **`MovieDetailsModal` (`src/components/MovieDetailsModal.jsx`):** Clean alignment on both Desktop and Mobile, aside from `Arial` on date/format/showtime buttons.
- **`MyBookingsModal` (`src/components/MyBookingsModal.jsx`):** Clean alignment and typography on Desktop (`780×279`).
- **`SeatSelectionModal` / `CheckoutModal` / `TheaterManagerPortal` (Desktop `1440×900`):** Layout and alignment pass on desktop; issues listed above occur on mobile (`390×844`) or in fallback data fields.

