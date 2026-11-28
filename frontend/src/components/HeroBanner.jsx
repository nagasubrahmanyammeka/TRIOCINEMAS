import React, { useState, useEffect } from 'react';
import { Play, Clock, Star, Ticket, X, ChevronLeft, ChevronRight, ShieldCheck, Info } from 'lucide-react';
import { getTrailerId } from '../utils/trailerHelper';
import { FALLBACK_BACKDROP } from '../data/catalog';

export default function HeroBanner({ featuredMovies, onSelectMovie, onBookMovie }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [trailerOpen, setTrailerOpen] = useState(false);

  useEffect(() => {
    if (!featuredMovies || featuredMovies.length <= 1 || trailerOpen) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [featuredMovies?.length, trailerOpen]);

  if (!featuredMovies || featuredMovies.length === 0) return null;

  const movie = featuredMovies[currentIndex] || featuredMovies[0];
  const trailerId = getTrailerId(movie.trailerUrl);

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
  };

  return (
    <section
      aria-label="Featured releases"
      style={{
        position: 'relative',
        minHeight: 'clamp(460px, 56vh, 560px)',
        overflow: 'hidden',
        backgroundColor: '#000000',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      {/* Backdrop Image */}
      <div
        key={movie.id || currentIndex}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${movie.backdropUrl || movie.posterUrl || FALLBACK_BACKDROP})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 22%',
          filter: 'brightness(0.48) saturate(1.05)',
          transition: 'opacity 500ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Flat Vignette Overlay (Dark mode surface tone) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.72)',
        }}
      />

      {/* Main Content */}
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 5,
          paddingTop: '2.5rem',
          paddingBottom: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
        }}
      >
        <div style={{ maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {/* Tagline Pill + Metadata */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span
              style={{
                background: 'var(--accent-brass)',
                color: '#000000',
                padding: '4px 8px',
                borderRadius: 'var(--radius-sm)',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}
            >
              <Star size={12} fill="#000000" />
              {movie.audienceRating || (movie.imdbScore ? `${movie.imdbScore}/10` : '92% Audience Score')}
            </span>

            <span className="badge badge-primary">
              {movie.status === 'NOW_SHOWING' ? 'Now Showing' : 'Advance Booking'}
            </span>

            <span className="badge badge-dark">{movie.certification || 'UA 16+'}</span>

            <span className="badge badge-dark">
              <Clock size={12} /> {movie.durationMins || 160} mins
            </span>

            <span className="badge badge-dark">{movie.language || 'Telugu'}</span>
          </div>

          {/* Heading 1 (B5: Left to right gradient on text, max width 680px, no periods) */}
          <h1
            className="heading-2 hero-heading-gradient"
            style={{
              letterSpacing: '-0.02em',
              lineHeight: 1.05,
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
            }}
          >
            {movie.title.replace(/\./g, '')}
          </h1>

          {/* Subheading / Synopsis (B5: Capped at max width 680px, sentence case, text wrap pretty) */}
          <p
            className="body-2"
            style={{
              color: '#d4d4d8',
              lineHeight: 1.6,
              maxWidth: '680px',
            }}
          >
            {movie.synopsis}
          </p>

          {/* Formats and Concurrency Guarantee */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)' }}>
            <span>
              <strong style={{ color: 'var(--foreground)' }}>Available Formats:</strong>{' '}
              {(movie.formats || ['2D', 'IMAX 3D', 'Dolby Atmos']).join(' • ')}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--success)' }}>
              <ShieldCheck size={14} /> Atomic Row Level Seat Hold
            </span>
          </div>
        </div>

        {/* Bottom Action Row with Dedicated Carousel Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            paddingTop: '0.35rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onBookMovie(movie)}
              className="btn btn-primary button-md"
            >
              <Ticket size={16} />
              Book Seats Now
            </button>

            <button
              type="button"
              onClick={() => setTrailerOpen(true)}
              className="btn btn-secondary button-md"
            >
              <Play size={15} fill="currentColor" />
              Watch Trailer
            </button>

            <button
              type="button"
              onClick={() => onSelectMovie(movie)}
              className="btn btn-ghost button-md"
              style={{
                color: '#e4e4e7',
                border: '1px solid var(--border-strong)',
                background: '#1F1F1F',
              }}
            >
              <Info size={15} />
              Film Details
            </button>
          </div>

          {/* Dedicated Non Overlapping Carousel Controls */}
          {featuredMovies.length > 1 && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                backgroundColor: '#181818',
                border: '1px solid var(--border-strong)',
                padding: '4px 8px',
                borderRadius: 'var(--radius-full)',
              }}
            >
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured movie"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--muted)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronLeft size={16} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.38rem' }}>
                {featuredMovies.map((m, idx) => (
                  <button
                    key={m.id || idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}: ${m.title}`}
                    onClick={() => setCurrentIndex(idx)}
                    style={{
                      width: idx === currentIndex ? '20px' : '8px',
                      height: '8px',
                      borderRadius: 'var(--radius-full)',
                      border: 'none',
                      backgroundColor: idx === currentIndex ? 'var(--primary)' : 'rgba(255, 255, 255, 0.42)',
                      transition: 'all 200ms ease',
                    }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured movie"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--muted)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Trailer Modal */}
      {trailerOpen && (
        <div className="modal-overlay" onClick={() => setTrailerOpen(false)} style={{ zIndex: 1200 }}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '860px', padding: '1rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Official Trailer
                </div>
                <div className="title-1" style={{ color: 'var(--foreground)' }}>
                  {movie.title}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close trailer"
                onClick={() => setTrailerOpen(false)}
                className="btn btn-secondary"
                style={{ padding: '8px 12px' }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ position: 'relative', paddingTop: '56.25%', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#000000' }}>
              <iframe
                title={`${movie.title} Trailer`}
                src={`https://www.youtube.com/embed/${trailerId}?autoplay=1`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
