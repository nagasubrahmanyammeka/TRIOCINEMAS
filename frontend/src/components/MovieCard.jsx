import React, { useState } from 'react';
import { Star, Ticket, Clock } from 'lucide-react';
import { FALLBACK_POSTER } from '../data/catalog';

export default function MovieCard({ movie, onSelect, onBook }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article
      className="surface-card"
      onClick={() => onSelect(movie)}
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-2xl)', // 16px outer radius (B3)
        backgroundColor: '#181818',
        transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease, box-shadow 300ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.borderColor = 'var(--primary-border)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      }}
    >
      {/* 2:3 Poster Frame (Nested radius: outer 16px - gap 8px = 8px radius) */}
      <div style={{ position: 'relative', width: '100%', paddingTop: '142%', overflow: 'hidden', backgroundColor: '#1F1F1F' }}>
        <img
          src={imgError ? FALLBACK_POSTER : movie.posterUrl || FALLBACK_POSTER}
          alt={movie.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {/* Certification */}
        <span
          className="badge badge-dark"
          style={{ position: 'absolute', top: '0.6rem', left: '0.6rem', zIndex: 2 }}
        >
          {movie.certification || 'UA 16+'}
        </span>

        {/* Language */}
        <span
          style={{
            position: 'absolute',
            top: '0.6rem',
            right: '0.6rem',
            backgroundColor: 'var(--primary)',
            color: '#000000',
            padding: '4px 8px',
            borderRadius: 'var(--radius-sm)',
            fontSize: 'var(--text-xs)',
            fontWeight: 700,
            textTransform: 'uppercase',
            zIndex: 2,
          }}
        >
          {movie.language || 'Telugu'}
        </span>

        {/* Bottom Rating Bar (Flat translucent surface) */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.88)',
            padding: '0.5rem 0.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            zIndex: 2,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Star size={12} fill="var(--accent-brass)" color="var(--accent-brass)" />
            <span style={{ fontWeight: 600, fontSize: 'var(--text-xs)', color: '#ffffff' }}>
              {movie.audienceRating || (movie.imdbScore ? `${movie.imdbScore}/10` : '90% Likes')}
            </span>
          </div>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--primary-text)', fontWeight: 600 }}>
            {movie.status === 'NOW_SHOWING' ? 'In Cinemas' : 'Pre Book'}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', flex: 1, gap: '0.45rem' }}>
        <h3
          className="title-2"
          title={movie.title}
          style={{
            color: 'var(--foreground)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '2.8rem',
            lineHeight: 1.25,
          }}
        >
          {movie.title}
        </h3>

        {/* Formats and Duration */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.45rem',
            fontSize: 'var(--text-xs)',
            color: 'var(--muted-foreground)',
          }}
        >
          <span
            style={{
              backgroundColor: '#1F1F1F',
              padding: '2px 6px',
              borderRadius: 'var(--radius-xs)',
              fontWeight: 500,
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {movie.formats ? movie.formats.slice(0, 2).join(' • ') : '2D • IMAX'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', whiteSpace: 'nowrap', flexShrink: 0 }}>
            <Clock size={12} /> {movie.durationMins || 160}m
          </span>
        </div>

        {/* Genre */}
        <div
          style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--muted-foreground)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {movie.genre}
        </div>

        {/* CTA */}
        <div style={{ marginTop: 'auto', paddingTop: '0.65rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', padding: '8px 12px', fontSize: 'var(--text-xs)' }}
            onClick={(e) => {
              e.stopPropagation();
              onBook(movie);
            }}
          >
            <Ticket size={14} />
            {movie.status === 'COMING_SOON' ? 'Notify and Pre Book' : 'Book Seats'}
          </button>
        </div>
      </div>
    </article>
  );
}
