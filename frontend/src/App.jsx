import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HeroBanner from './components/HeroBanner';
import MovieCard from './components/MovieCard';
import MovieDetailsModal from './components/MovieDetailsModal';
import SeatSelectionModal from './components/SeatSelectionModal';
import CheckoutModal from './components/CheckoutModal';
import DigitalTicketModal from './components/DigitalTicketModal';
import CitySelectorModal from './components/CitySelectorModal';
import AuthModal from './components/AuthModal';
import MyBookingsModal from './components/MyBookingsModal';
import AdminPortal from './components/AdminPortal';
import TheaterManagerPortal from './components/TheaterManagerPortal';
import { movieApi, showApi } from './services/api';
import { useAuth } from './context/AuthContext';
import { 
  Film, 
  Sparkles, 
  Tag, 
  ShieldCheck, 
  Tv, 
  Volume2, 
  Armchair, 
  CheckCircle2, 
  MapPin,
  ArrowRight,
  ChevronRight,
  Gift,
  HelpCircle,
  CreditCard,
  Building2,
  Calendar
} from 'lucide-react';

export default function App() {
  const { user, isAuthenticated } = useAuth();

  // Navigation and view state with URL hash synchronization
  const getInitialView = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (['admin', 'theater-portal', 'cinemas', 'home'].includes(hash)) {
        return hash;
      }
    }
    return 'home';
  };
  const [currentView, setCurrentView] = useState(getInitialView);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (['admin', 'theater-portal', 'cinemas', 'home'].includes(hash)) {
        setCurrentView(hash);
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleViewChange = (view) => {
    setCurrentView(view);
    if (typeof window !== 'undefined') {
      window.location.hash = view;
    }
  };
  const [selectedCity, setSelectedCity] = useState(() => localStorage.getItem('trio_city') || 'Hyderabad');
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [movieTab, setMovieTab] = useState('NOW_SHOWING'); // 'NOW_SHOWING' or 'COMING_SOON'

  // Data states
  const [movies, setMovies] = useState([]);
  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [modalMovie, setModalMovie] = useState(null);
  const [modalShow, setModalShow] = useState(null);
  const [modalShowMovie, setModalShowMovie] = useState(null);
  const [holdData, setHoldData] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [bookingsModalOpen, setBookingsModalOpen] = useState(false);

  // FAQ state
  const [expandedFaq, setExpandedFaq] = useState(0);

  // Authentic fallback movies matching Indian Cinema ecosystem with verified posters
  const fallbackMovies = [
    {
      id: 1,
      title: 'Kalki 2898 AD',
      synopsis: 'A modern-day avatar of Vishnu descends to Earth to protect humanity from dark evil forces in the dystopian city of Kasi.',
      genre: 'Sci-Fi / Action / Mythology',
      language: 'Telugu',
      durationMins: 181,
      releaseDate: '2024-06-27',
      certification: 'UA 16+',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/4c/Kalki_2898_AD.jpg',
      backdropUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1600&auto=format&fit=crop&q=80',
      audienceRating: '92% Likes',
      formats: ['2D', '3D', 'IMAX 3D', 'Dolby Atmos'],
      status: 'NOW_SHOWING'
    },
    {
      id: 2,
      title: 'Devara: Part 1',
      synopsis: 'An epic coastal mass action saga recounting the fierce clashes and loyalty battles across treacherous waters.',
      genre: 'Action / Drama / Thriller',
      language: 'Telugu',
      durationMins: 172,
      releaseDate: '2024-09-27',
      certification: 'UA 16+',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/f/f0/Devara_Part_1.jpg',
      backdropUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&auto=format&fit=crop&q=80',
      audienceRating: '87% Likes',
      formats: ['2D', 'IMAX 2D', 'Dolby Atmos'],
      status: 'NOW_SHOWING'
    },
    {
      id: 3,
      title: 'Stree 2: Sarkate Ka Aatank',
      synopsis: 'The town of Chanderi faces a terrifying new headless apparition, forcing the quirky townsfolk to unite once more.',
      genre: 'Horror / Comedy',
      language: 'Hindi',
      durationMins: 147,
      releaseDate: '2024-08-15',
      certification: 'UA 16+',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/a/a1/Stree_2.jpg',
      backdropUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80',
      audienceRating: '89% Likes',
      formats: ['2D', 'Dolby Atmos'],
      status: 'NOW_SHOWING'
    },
    {
      id: 4,
      title: 'The Greatest of All Time (GOAT)',
      synopsis: 'An elite former hostage rescue specialist from the Special Anti-Terrorist Squad is recalled for a high-stakes mission that resurfaces haunting past secrets.',
      genre: 'Action / Sci-Fi / Thriller',
      language: 'Tamil',
      durationMins: 179,
      releaseDate: '2024-09-05',
      certification: 'UA 16+',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/1e/The_Greatest_of_All_Time.jpg',
      backdropUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&auto=format&fit=crop&q=80',
      audienceRating: '82% Likes',
      formats: ['2D', 'IMAX 2D'],
      status: 'NOW_SHOWING'
    },
    {
      id: 5,
      title: 'Pushpa 2: The Rule',
      synopsis: 'Pushpa Raj consolidates his syndicate empire amidst intense retaliation from SP Bhanwar Singh Shekhawat in an explosive showdown.',
      genre: 'Action / Crime / Thriller',
      language: 'Telugu',
      durationMins: 180,
      releaseDate: '2024-12-05',
      certification: 'UA 16+',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/11/Pushpa_2-_The_Rule.jpg',
      backdropUrl: 'https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=1600&auto=format&fit=crop&q=80',
      audienceRating: '95% Anticipation',
      formats: ['2D', 'IMAX 2D', '4DX'],
      status: 'COMING_SOON'
    },
    {
      id: 6,
      title: 'Game Changer',
      synopsis: 'A valiant Indian Administrative Service (IAS) officer takes on corrupt political cartels to revolutionize electoral democracy.',
      genre: 'Action / Political Drama',
      language: 'Telugu',
      durationMins: 165,
      releaseDate: '2025-01-10',
      certification: 'UA 16+',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/hi/6/6a/Game_Changer_Telugu.jpg',
      backdropUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1600&auto=format&fit=crop&q=80',
      audienceRating: '86% Anticipation',
      formats: ['2D', 'Dolby Atmos'],
      status: 'COMING_SOON'
    },
    {
      id: 7,
      title: 'Kantara: Chapter 1',
      synopsis: 'The sacred legendary prequel recounting the origins of the divine spirit Panjurli during the reign of Kadamba kings.',
      genre: 'Action / Mythology / Folklore',
      language: 'Kannada',
      durationMins: 160,
      releaseDate: '2025-10-02',
      certification: 'UA 16+',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/hi/2/27/Kantara-_Chapter_1_poster.jpeg',
      backdropUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600&auto=format&fit=crop&q=80',
      audienceRating: '94% Anticipation',
      formats: ['2D', 'IMAX 2D', 'Dolby Atmos'],
      status: 'COMING_SOON'
    },
    {
      id: 8,
      title: 'Oppenheimer',
      synopsis: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
      genre: 'Biography / Drama / History',
      language: 'English',
      durationMins: 180,
      releaseDate: '2023-07-21',
      certification: 'A',
      posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg',
      backdropUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=1600&auto=format&fit=crop&q=80',
      audienceRating: '93% Likes',
      formats: ['2D', 'IMAX 70MM'],
      status: 'NOW_SHOWING'
    }
  ];

  // Fetch initial data from backend API Gateway
  useEffect(() => {
    setLoading(true);
    Promise.all([
      movieApi.getMovies(),
      showApi.getCinemas({ city: selectedCity })
    ])
      .then(([moviesRes, cinemasRes]) => {
        if (moviesRes.data && moviesRes.data.length > 0) {
          setMovies(moviesRes.data);
        } else {
          setMovies(fallbackMovies);
        }
        setCinemas(cinemasRes.data || []);
      })
      .catch((err) => {
        console.warn('Backend API currently unreachable; operating with cached catalog:', err);
        setMovies(fallbackMovies);
      })
      .finally(() => setLoading(false));
  }, [selectedCity]);

  const handleCityChange = (newCity) => {
    setSelectedCity(newCity);
    localStorage.setItem('trio_city', newCity);
  };

  const languages = ['All', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam', 'English'];
  const genres = ['All', 'Action', 'Sci-Fi', 'Drama', 'Horror', 'Comedy', 'Thriller', 'Mythology'];

  const filteredMovies = movies.filter((m) => {
    const matchesTab = m.status === movieTab;
    const matchesLanguage = selectedLanguage === 'All' || m.language?.toLowerCase() === selectedLanguage.toLowerCase();
    const matchesGenre = selectedGenre === 'All' || m.genre?.toLowerCase().includes(selectedGenre.toLowerCase());
    const matchesSearch = !searchQuery || 
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.genre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.language?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesLanguage && matchesGenre && matchesSearch;
  });

  const featuredMovies = movies.filter(m => m.status === 'NOW_SHOWING').slice(0, 4);

  const handleSelectMovie = (movie) => {
    setModalMovie(movie);
  };

  const handleBookMovie = (movie) => {
    setModalMovie(movie);
  };

  const handleSelectShow = (show, movie) => {
    if (!isAuthenticated) {
      setAuthModal({ open: true, mode: 'login' });
      return;
    }
    setModalShow(show);
    setModalShowMovie(movie);
    setModalMovie(null);
  };

  const handleHoldSuccess = ({ holdData, selectedSeats, show, movie }) => {
    setHoldData({
      holdData,
      selectedSeats,
      show,
      movie
    });
    setModalShow(null);
  };

  const handleBookingSuccess = (bookingResponse) => {
    setHoldData(null);
    setConfirmedBooking(bookingResponse);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--background)' }}>
      
      {/* Darkmatter Header with City Selector & Search */}
      <Navbar 
        currentView={currentView}
        onViewChange={handleViewChange}
        selectedCity={selectedCity}
        onOpenCityModal={() => setCityModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        onOpenBookings={() => setBookingsModalOpen(true)}
      />

      {/* Main View Router */}
      {currentView === 'admin' ? (
        <AdminPortal onBack={() => handleViewChange('home')} />
      ) : currentView === 'theater-portal' ? (
        <TheaterManagerPortal onBack={() => handleViewChange('home')} />
      ) : (
        <main style={{ flex: 1 }}>
          
          {/* Section 1: Hero Featured Movie Showcase with Liquid Sculpture Enhancement */}
          {searchQuery === '' && (
            <HeroBanner 
              featuredMovies={featuredMovies}
              onSelectMovie={handleSelectMovie}
              onBookMovie={handleBookMovie}
            />
          )}

          {/* Section 2: Indian Language Discovery Strip */}
          <section style={{ backgroundColor: 'var(--card)', borderBottom: '1px solid var(--border)', padding: '0.85rem 0', width: '100%', overflow: 'hidden' }}>
            <div className="container" style={{ width: '100%', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '0.2rem', width: '100%' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.08em', marginRight: '0.5rem', whiteSpace: 'nowrap' }}>
                  LANGUAGES:
                </span>
                {languages.map((lang) => {
                  const isSelected = selectedLanguage === lang;
                  return (
                    <button
                      key={lang}
                      onClick={() => setSelectedLanguage(lang)}
                      style={{
                        padding: '0.35rem 0.9rem',
                        borderRadius: 'var(--radius-xs)',
                        border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border)',
                        backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--background)',
                        color: isSelected ? 'var(--primary)' : 'var(--foreground)',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 3: Recommended / Now Showing Movie Grid */}
          <section style={{ padding: '2.5rem 0' }} id="movies">
            <div className="container">
              {/* Header with Now Showing / Coming Soon Tabs & Genre Filters */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                    <button
                      onClick={() => setMovieTab('NOW_SHOWING')}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.8rem',
                        letterSpacing: '0.03em',
                        color: movieTab === 'NOW_SHOWING' ? 'var(--primary)' : 'var(--muted-foreground)',
                        cursor: 'pointer',
                        position: 'relative',
                        paddingBottom: '0.5rem',
                        marginBottom: '-0.6rem',
                        borderBottom: movieTab === 'NOW_SHOWING' ? '3px solid var(--primary)' : 'none'
                      }}
                    >
                      Now Showing in {selectedCity}
                    </button>

                    <button
                      onClick={() => setMovieTab('COMING_SOON')}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.8rem',
                        letterSpacing: '0.03em',
                        color: movieTab === 'COMING_SOON' ? 'var(--primary)' : 'var(--muted-foreground)',
                        cursor: 'pointer',
                        position: 'relative',
                        paddingBottom: '0.5rem',
                        marginBottom: '-0.6rem',
                        borderBottom: movieTab === 'COMING_SOON' ? '3px solid var(--primary)' : 'none'
                      }}
                    >
                      Coming Soon &bull; Advance Booking
                    </button>
                  </div>
                </div>

                {/* Genre Filter Pills */}
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {genres.slice(0, 5).map((genre) => (
                    <button
                      key={genre}
                      onClick={() => setSelectedGenre(genre)}
                      style={{
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--radius-xs)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        border: selectedGenre === genre ? '1px solid var(--primary)' : '1px solid var(--border)',
                        backgroundColor: selectedGenre === genre ? 'var(--primary-light)' : 'var(--card)',
                        color: selectedGenre === genre ? 'var(--primary)' : 'var(--muted-foreground)',
                        cursor: 'pointer'
                      }}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* Movies Grid */}
              {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--muted-foreground)' }}>
                  Loading movies from Trio Cinemas catalog...
                </div>
              ) : filteredMovies.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3.5rem 2rem',
                  backgroundColor: 'var(--card)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px dashed var(--border)',
                  color: 'var(--muted-foreground)'
                }}>
                  <Film size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.5 }} />
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--foreground)', marginBottom: '0.4rem' }}>
                    NO MOVIES MATCHING YOUR CRITERIA
                  </h3>
                  <p style={{ fontSize: '0.85rem' }}>
                    Try adjusting your language or genre filter, or switch to Coming Soon.
                  </p>
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                  gap: '1.5rem'
                }}>
                  {filteredMovies.map((movie) => (
                    <MovieCard 
                      key={movie.id}
                      movie={movie}
                      onSelect={handleSelectMovie}
                      onBook={handleBookMovie}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Section 4: Indian Multiplex Experiences Banner */}
          <section style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '3rem 0' }}>
            <div className="container">
              <div style={{ marginBottom: '1.75rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  PREMIUM INDIAN CINEMATIC FORMATS
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', letterSpacing: '0.03em', color: 'var(--foreground)', marginTop: '0.2rem' }}>
                  THE TRIO EXPERIENCE
                </h2>
                <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem' }}>
                  Engineered with IMAX with Laser, Dolby Atmos 64-Channel spatial audio, and plush recliners across Hyderabad, Bengaluru, Mumbai, and beyond.
                </p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.25rem'
              }}>
                <div style={{ padding: '1.5rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', marginBottom: '1rem' }}>
                    <Tv size={24} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', letterSpacing: '0.03em', marginBottom: '0.35rem', color: 'var(--foreground)' }}>IMAX with Laser</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                    Crystal-clear 4K laser projection with dual-engine contrast delivering India's largest picture format.
                  </p>
                </div>

                <div style={{ padding: '1.5rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)', marginBottom: '1rem' }}>
                    <Volume2 size={24} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', letterSpacing: '0.03em', marginBottom: '0.35rem', color: 'var(--foreground)' }}>Dolby Atmos 64-Channel</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                    360-degree spatial acoustics with overhead speakers that transport you directly into the film's center.
                  </p>
                </div>

                <div style={{ padding: '1.5rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--accent-gold-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24', marginBottom: '1rem' }}>
                    <Armchair size={24} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', letterSpacing: '0.03em', marginBottom: '0.35rem', color: 'var(--foreground)' }}>Luxe Recliner Loungers</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                    Motorized recliners with in-seat gourmet dining, warm blankets, and personal service call buttons.
                  </p>
                </div>

                <div style={{ padding: '1.5rem', backgroundColor: 'var(--background)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-xs)', backgroundColor: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', marginBottom: '1rem' }}>
                    <Sparkles size={24} />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', letterSpacing: '0.03em', marginBottom: '0.35rem', color: 'var(--foreground)' }}>Pessimistic Hold Engine</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                    Powered by Project PS003 enterprise architecture with PostgreSQL row-locking to ensure zero double bookings.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5: Exclusive Indian Bank & UPI Offers */}
          <section style={{ padding: '3rem 0' }} id="offers">
            <div className="container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                    SAVE ON YOUR BOOKING
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', letterSpacing: '0.03em', color: 'var(--foreground)', marginTop: '0.2rem' }}>
                    EXCLUSIVE BANK &amp; UPI OFFERS
                  </h2>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.25rem'
              }}>
                {/* Offer 1 */}
                <div style={{
                  padding: '1.5rem',
                  backgroundColor: 'var(--card)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.8rem',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-primary">
                      FESTIVE SPECIAL
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>Valid till 31 Oct</span>
                  </div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--foreground)' }}>Flat 20% Off with Code TRIO20</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                    Get up to ₹150 off on minimum booking of 2 tickets across any format in Hyderabad, Bengaluru &amp; Mumbai.
                  </p>
                  <div style={{ marginTop: 'auto', paddingTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>
                    <span>Use Code: <strong>TRIO20</strong></span>
                  </div>
                </div>

                {/* Offer 2 */}
                <div style={{
                  padding: '1.5rem',
                  backgroundColor: 'var(--card)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.8rem',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-green">
                      ICICI BANK
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>Every Weekend</span>
                  </div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--foreground)' }}>Buy 1 Get 1 on ICICI Sapphiro</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                    Buy 1 ticket and get 1 free up to ₹500 on ICICI Bank Coral, Rubyx &amp; Sapphiro credit cards.
                  </p>
                  <div style={{ marginTop: 'auto', paddingTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>
                    <span>Auto-applied at UPI / Card checkout</span>
                  </div>
                </div>

                {/* Offer 3 */}
                <div style={{
                  padding: '1.5rem',
                  backgroundColor: 'var(--card)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.8rem',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-gold">
                      RUPAY SELECT
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>National Offer</span>
                  </div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--foreground)' }}>₹250 Flat Discount on RuPay</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', lineHeight: 1.5 }}>
                    Exclusive rebate for RuPay Select Platinum cardholders on IMAX Laser &amp; Recliner seat bookings.
                  </p>
                  <div style={{ marginTop: 'auto', paddingTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>
                    <span>Valid across all partner multiplexes</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 6: Frequently Asked Questions (FAQ) */}
          <section style={{ backgroundColor: 'var(--card)', borderTop: '1px solid var(--border)', padding: '3rem 0' }}>
            <div className="container" style={{ maxWidth: '860px' }}>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  CUSTOMER HELP DESK
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.4rem', letterSpacing: '0.03em', color: 'var(--foreground)', marginTop: '0.2rem' }}>
                  FREQUENTLY ASKED QUESTIONS
                </h2>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  {
                    q: 'How does the digital M-Ticket work at the cinema entrance?',
                    a: 'Once your booking is confirmed, you will receive a digital M-Ticket containing a unique QR code. Simply show this QR code at the cinema entrance turnstiles or gate for instant paperless admission. You do not need physical paper prints.'
                  },
                  {
                    q: 'How does Trio Cinemas prevent seat double-booking?',
                    a: 'Our engine is powered by Project PS003 enterprise architecture utilizing PostgreSQL row-level pessimistic locking (SELECT ... FOR UPDATE). When you select a seat, it is temporarily locked to your cart for 5 minutes, preventing concurrent users from grabbing the same seat.'
                  },
                  {
                    q: 'Can I cancel or reschedule my movie booking?',
                    a: 'Yes! You can cancel eligible bookings from the "My Bookings" page up to 4 hours prior to the scheduled showtime. Refunds will be processed back to your original payment method within 24 hours.'
                  },
                  {
                    q: 'Which Indian languages and movie formats are supported?',
                    a: 'Trio Cinemas provides ticket booking for movies in Telugu, Hindi, Tamil, Kannada, Malayalam, and English across formats including 2D, 3D, IMAX with Laser, and Dolby Atmos screens.'
                  }
                ].map((faq, idx) => {
                  const isOpen = expandedFaq === idx;
                  return (
                    <div 
                      key={idx}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-xs)',
                        overflow: 'hidden'
                      }}
                    >
                      <button
                        onClick={() => setExpandedFaq(isOpen ? -1 : idx)}
                        style={{
                          width: '100%',
                          padding: '1.1rem 1.25rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          backgroundColor: isOpen ? 'var(--background)' : 'var(--card)',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                          color: 'var(--foreground)'
                        }}
                      >
                        <span>{faq.q}</span>
                        <ChevronRight 
                          size={18} 
                          color="var(--muted-foreground)" 
                          style={{
                            transform: isOpen ? 'rotate(90deg)' : 'none',
                            transition: 'transform var(--transition-fast)'
                          }} 
                        />
                      </button>

                      {isOpen && (
                        <div style={{ padding: '1rem 1.25rem', backgroundColor: 'var(--background)', fontSize: '0.88rem', color: 'var(--muted-foreground)', lineHeight: 1.6, borderTop: '1px solid var(--border)' }}>
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Footer */}
      <Footer onSelectCity={handleCityChange} />

      {/* Modals & Dialogs */}
      {cityModalOpen && (
        <CitySelectorModal 
          currentCity={selectedCity}
          onSelectCity={handleCityChange}
          onClose={() => setCityModalOpen(false)}
        />
      )}

      {modalMovie && (
        <MovieDetailsModal 
          movie={modalMovie}
          onClose={() => setModalMovie(null)}
          onSelectShow={handleSelectShow}
        />
      )}

      {modalShow && modalShowMovie && (
        <SeatSelectionModal 
          show={modalShow}
          movie={modalShowMovie}
          onClose={() => setModalShow(null)}
          onHoldSuccess={handleHoldSuccess}
        />
      )}

      {holdData && (
        <CheckoutModal 
          holdData={holdData.holdData}
          selectedSeats={holdData.selectedSeats}
          show={holdData.show}
          movie={holdData.movie}
          onClose={() => setHoldData(null)}
          onBookingSuccess={handleBookingSuccess}
        />
      )}

      {confirmedBooking && (
        <DigitalTicketModal 
          booking={confirmedBooking}
          onClose={() => setConfirmedBooking(null)}
          onOpenMyBookings={() => setBookingsModalOpen(true)}
        />
      )}

      {authModal.open && (
        <AuthModal 
          initialMode={authModal.mode}
          onClose={() => setAuthModal({ open: false, mode: 'login' })}
          onNavigate={(view) => setCurrentView(view)}
        />
      )}

      {bookingsModalOpen && (
        <MyBookingsModal 
          onClose={() => setBookingsModalOpen(false)}
          onViewTicket={(bkg) => setConfirmedBooking(bkg)}
        />
      )}
    </div>
  );
}
