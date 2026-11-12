import React, { useState } from 'react';
import { Star, Clock, Ticket } from 'lucide-react';

export default function MovieCard({ movie, onSelect, onBook }) {
  const [imgError, setImgError] = useState(false);

  const fallbackPoster = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80';
  const votes = movie.voteCount || '124K';

  return (
    <div 
      className="movie-card"
      style={{
        backgroundColor: 'var(--card)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        border: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all var(--transition-normal)',
        position: 'relative',
        boxShadow: 'var(--shadow-sm)',
        cursor: 'pointer'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
        e.currentTarget.style.borderColor = 'var(--primary)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
        e.currentTarget.style.borderColor = 'var(--border)';
      }}
      onClick={() => onSelect(movie)}
    >
      {/* 2:3 Aspect Ratio Poster Container */}
      <div style={{ position: 'relative', width: '100%', paddingTop: '145%', overflow: 'hidden', backgroundColor: 'var(--muted)' }}>
        <img 
          src={imgError ? fallbackPoster : (movie.posterUrl || fallbackPoster)} 
          alt={movie.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.35s ease'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.04)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        />

        {/* Censor Tag (Top Left) */}
        <div style={{
          position: 'absolute',
          top: '0.6rem',
          left: '0.6rem',
          background: 'rgba(19, 20, 24, 0.88)',
          backdropFilter: 'blur(4px)',
          padding: '0.2rem 0.5rem',
          borderRadius: 'var(--radius-xs)',
          fontSize: '0.7rem',
          fontWeight: 700,
          color: 'var(--foreground)',
          letterSpacing: '0.04em',
          border: '1px solid var(--border)',
          zIndex: 2
        }}>
          {movie.certification || 'UA 16+'}
        </div>

        {/* Language Pill (Top Right) */}
        <div style={{
          position: 'absolute',
          top: '0.6rem',
          right: '0.6rem',
          background: 'var(--primary)',
          color: 'var(--primary-foreground)',
          padding: '0.2rem 0.55rem',
          borderRadius: 'var(--radius-xs)',
          fontSize: '0.72rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          zIndex: 2
        }}>
          {movie.language || 'Telugu'}
        </div>

        {/* Rating Ribbon Overlay */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'linear-gradient(to top, rgba(19, 20, 24, 0.95) 0%, rgba(19, 20, 24, 0.75) 70%, transparent 100%)',
          padding: '0.8rem 0.75rem 0.4rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: 'var(--foreground)',
          zIndex: 2
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Star size={13} fill="#f59e0b" color="#f59e0b" />
            <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--foreground)' }}>
              {movie.audienceRating || (movie.imdbScore ? `${movie.imdbScore}/10` : '90% Likes')}
            </span>
          </div>

          <div style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase' }}>
            {movie.status === 'NOW_SHOWING' ? 'Now Showing' : 'Advance Booking'}
          </div>
        </div>
      </div>

      {/* Info Section (Dark Surface) */}
      <div style={{ padding: '0.9rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.35rem' }}>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.35rem',
          color: 'var(--foreground)',
          letterSpacing: '0.03em',
          lineHeight: 1.15,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }} title={movie.title}>
          {movie.title}
        </h3>

        {/* Formats & Certification */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          fontSize: '0.78rem',
          color: 'var(--muted-foreground)'
        }}>
          <span style={{
            background: 'var(--muted)',
            padding: '0.15rem 0.45rem',
            borderRadius: 'var(--radius-xs)',
            fontWeight: 600,
            color: 'var(--foreground)',
            border: '1px solid var(--border)'
          }}>
            {movie.formats ? movie.formats.slice(0, 3).join(', ') : '2D, 3D, IMAX'}
          </span>
          <span>&bull;</span>
          <span>{movie.durationMins || 160}m</span>
        </div>

        {/* Genre */}
        <div style={{
          fontSize: '0.82rem',
          color: 'var(--muted-foreground)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {movie.genre}
        </div>

        {/* Quick Booking CTA Button */}
        <div style={{ marginTop: 'auto', paddingTop: '0.6rem' }}>
          <button 
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '0.55rem',
              fontSize: '0.85rem',
              borderRadius: 'var(--radius-xs)',
              gap: '0.4rem'
            }}
            onClick={(e) => {
              e.stopPropagation();
              onBook(movie);
            }}
          >
            <Ticket size={15} />
            Book Tickets
          </button>
        </div>
      </div>
    </div>
  );
}
