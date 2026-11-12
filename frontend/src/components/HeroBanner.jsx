import React, { useState, useEffect } from 'react';
import { Play, Calendar, Clock, Star, Ticket, X, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { getTrailerId } from '../utils/trailerHelper';

export default function HeroBanner({ featuredMovies, onSelectMovie, onBookMovie }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const fallbackBackdrop = 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600&auto=format&fit=crop&q=80';

  // Auto rotate carousel every 6 seconds
  useEffect(() => {
    if (!featuredMovies || featuredMovies.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [featuredMovies?.length]);

  if (!featuredMovies || featuredMovies.length === 0) return null;

  const movie = featuredMovies[currentIndex] || featuredMovies[0];

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
  };

  return (
    <div style={{
      position: 'relative',
      height: 'clamp(420px, 48vh, 480px)',
      overflow: 'hidden',
      backgroundColor: 'var(--background)',
      borderBottom: '1px solid var(--border)'
    }}>
      {/* Background Backdrop Image */}
      <div 
        key={movie.id || currentIndex}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${movie.backdropUrl || movie.posterUrl || fallbackBackdrop})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 20%',
          filter: 'brightness(0.65)',
          transition: 'all 0.5s ease-in-out'
        }} 
      />

      {/* Cinematic Vignette Overlay (Darkmatter Charcoal tint) */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to right, rgba(19, 20, 24, 0.98) 0%, rgba(19, 20, 24, 0.9) 48%, rgba(19, 20, 24, 0.35) 100%), linear-gradient(to top, rgba(19, 20, 24, 0.95) 0%, rgba(19, 20, 24, 0.2) 60%, transparent 100%)'
      }} />

      {/* Content Container */}
      <div className="container" style={{
        position: 'relative',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        zIndex: 5
      }}>
        <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          
          {/* Metadata Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span style={{
              background: '#f59e0b',
              color: '#131418',
              padding: '0.25rem 0.6rem',
              borderRadius: 'var(--radius-xs)',
              fontSize: '0.78rem',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}>
              <Star size={13} fill="#131418" />
              {movie.audienceRating || (movie.imdbScore ? `${movie.imdbScore}/10` : '92% Likes')}
            </span>

            <span className="badge badge-primary">
              {movie.status === 'NOW_SHOWING' ? 'Now Showing' : 'Advance Booking Open'}
            </span>

            <span className="badge badge-dark">
              {movie.certification || 'UA 16+'}
            </span>

            <span style={{
              background: 'var(--muted)',
              color: 'var(--foreground)',
              padding: '0.25rem 0.55rem',
              borderRadius: 'var(--radius-xs)',
              fontSize: '0.78rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              border: '1px solid var(--border)'
            }}>
              <Clock size={12} /> {movie.durationMins || 160} mins
            </span>

            <span style={{
              background: 'var(--muted)',
              color: 'var(--foreground)',
              padding: '0.25rem 0.55rem',
              borderRadius: 'var(--radius-xs)',
              fontSize: '0.78rem',
              fontWeight: 700,
              border: '1px solid var(--border)'
            }}>
              {movie.language || 'Telugu'}
            </span>

            <span style={{
              color: 'var(--muted-foreground)',
              fontSize: '0.78rem',
              fontWeight: 500
            }}>
              {movie.formats ? movie.formats.join(' • ') : '2D • 3D • IMAX 3D'}
            </span>
          </div>

          {/* Title in Bebas Neue */}
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.4rem, 5vw, 4rem)',
            lineHeight: 1.05,
            color: 'var(--foreground)',
            letterSpacing: '0.04em',
            textShadow: '0 4px 24px rgba(0,0,0,0.9)'
          }}>
            {movie.title}
          </h1>

          {/* Genre / Subtitle */}
          <div style={{
            fontSize: '1rem',
            color: 'var(--primary)',
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase'
          }}>
            {movie.genre || 'Action / Sci-Fi / Drama'}
          </div>

          {/* Synopsis */}
          <p style={{
            color: 'var(--muted-foreground)',
            fontSize: '0.94rem',
            lineHeight: 1.6,
            maxWidth: '620px',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {movie.synopsis}
          </p>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <button 
              className="btn btn-primary"
              onClick={() => onBookMovie(movie)}
              style={{
                padding: '0.85rem 2.2rem',
                fontSize: '1rem'
              }}
            >
              <Ticket size={18} />
              Book Tickets
            </button>

            <button 
              className="btn btn-secondary"
              onClick={() => setTrailerOpen(true)}
              style={{
                padding: '0.85rem 1.6rem',
                fontSize: '0.95rem'
              }}
            >
              <Play size={16} fill="var(--foreground)" />
              Watch Trailer
            </button>

            <button
              onClick={() => onSelectMovie(movie)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--muted-foreground)',
                fontSize: '0.9rem',
                cursor: 'pointer',
                textDecoration: 'underline',
                marginLeft: '0.5rem'
              }}
            >
              More Details
            </button>
          </div>
        </div>

        {/* Carousel slide controls */}
        <div style={{
          position: 'absolute',
          bottom: '2rem',
          right: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          zIndex: 10
        }}>
          {/* Arrows */}
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              onClick={handlePrev}
              aria-label="Previous slide"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--muted)',
                border: '1px solid var(--border)',
                color: 'var(--foreground)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={handleNext}
              aria-label="Next slide"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--muted)',
                border: '1px solid var(--border)',
                color: 'var(--foreground)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Indicator Pills */}
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {featuredMovies.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                style={{
                  width: idx === currentIndex ? '28px' : '8px',
                  height: '6px',
                  borderRadius: 'var(--radius-xs)',
                  backgroundColor: idx === currentIndex ? 'var(--primary)' : 'var(--muted)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Trailer Modal Player */}
      {trailerOpen && (
        <div className="modal-overlay" onClick={() => setTrailerOpen(false)} style={{ zIndex: 1100 }}>
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '840px', padding: '1.25rem', background: 'var(--card)', border: '1px solid var(--border)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span className="badge badge-primary">TRIO PREMIERE</span>
                <span style={{ color: 'var(--foreground)', fontWeight: 700, fontSize: '1.1rem' }}>
                  {movie.title} &bull; Official Trailer
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <a
                  href={`https://www.youtube.com/watch?v=${getTrailerId(movie)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    color: 'var(--primary)',
                    fontSize: '0.82rem',
                    textDecoration: 'none',
                    fontWeight: 600,
                    padding: '0.35rem 0.75rem',
                    borderRadius: 'var(--radius-xs)',
                    backgroundColor: 'var(--muted)',
                    border: '1px solid var(--border)'
                  }}
                >
                  Watch on YouTube ↗
                </a>
                <button 
                  onClick={() => setTrailerOpen(false)}
                  aria-label="Close Trailer Modal"
                  style={{ background: 'transparent', border: 'none', color: 'var(--foreground)', cursor: 'pointer', padding: '0.2rem' }}
                >
                  <X size={22} />
                </button>
              </div>
            </div>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, borderRadius: 'var(--radius-sm)', overflow: 'hidden', backgroundColor: '#000' }}>
              <iframe
                title={`${movie.title} Official Trailer`}
                src={`https://www.youtube-nocookie.com/embed/${getTrailerId(movie)}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
