import React, { useState, useEffect } from 'react';
import { X, Star, Clock, MapPin, Film, Play, ShieldCheck } from 'lucide-react';
import { showApi } from '../services/api';
import { getTrailerId } from '../utils/trailerHelper';
import { FALLBACK_BACKDROP, FALLBACK_POSTER } from '../data/catalog';

export default function MovieDetailsModal({ movie, selectedCity = 'Hyderabad', onClose, onSelectShow }) {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState('ALL');
  const [trailerOpen, setTrailerOpen] = useState(false);

  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dayName =
      i === 0 ? 'TODAY' : i === 1 ? 'TOMORROW' : d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    return {
      dayName,
      dateNum: d.getDate(),
      month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    };
  });

  const fallbackShows = [
    {
      id: 101,
      cinemaId: 1,
      screenId: 1,
      cinemaName: 'Trio Cinemas Hyderabad • Gachibowli',
      screenName: 'Screen 1 (IMAX Laser 3D)',
      startTime: new Date(Date.now() + 7200000).toISOString(),
      availableSeats: 26,
      totalSeats: 40,
    },
    {
      id: 102,
      cinemaId: 1,
      screenId: 2,
      cinemaName: 'Trio Cinemas Hyderabad • Gachibowli',
      screenName: 'Screen 2 (Dolby Atmos 2D)',
      startTime: new Date(Date.now() + 18000000).toISOString(),
      availableSeats: 9,
      totalSeats: 40,
    },
    {
      id: 103,
      cinemaId: 2,
      screenId: 1,
      cinemaName: 'Trio Cinemas Vijayawada • MG Road',
      screenName: 'Audi 1 (4K Dual Laser)',
      startTime: new Date(Date.now() + 10800000).toISOString(),
      availableSeats: 31,
      totalSeats: 40,
    },
    {
      id: 104,
      cinemaId: 3,
      screenId: 2,
      cinemaName: 'Trio Cinemas Guntur • Lakshmipuram',
      screenName: 'Audi 2 (Dolby 7.1 3D)',
      startTime: new Date(Date.now() + 14400000).toISOString(),
      availableSeats: 19,
      totalSeats: 40,
    },
    {
      id: 105,
      cinemaId: 4,
      screenId: 1,
      cinemaName: 'Trio Cinemas Visakhapatnam • Beach Road',
      screenName: 'Audi 1 (IMAX Laser)',
      startTime: new Date(Date.now() + 21600000).toISOString(),
      availableSeats: 22,
      totalSeats: 40,
    },
  ];

  useEffect(() => {
    if (!movie) return;
    setLoading(true);
    showApi
      .getShows({ movieId: movie.id })
      .then((res) => {
        if (res.data && res.data.length > 0) setShows(res.data);
        else setShows(fallbackShows);
      })
      .catch(() => setShows(fallbackShows))
      .finally(() => setLoading(false));
  }, [movie]);

  if (!movie) return null;

  const filteredShows = shows.filter((show) => {
    if (selectedFormat === 'ALL') return true;
    const screen = (show.screenName || '').toUpperCase();
    if (selectedFormat === 'IMAX') return screen.includes('IMAX');
    if (selectedFormat === '3D') return screen.includes('3D') || screen.includes('IMAX');
    if (selectedFormat === 'DOLBY') return screen.includes('DOLBY');
    return true;
  });

  const showsByCinema = filteredShows.reduce((acc, show) => {
    const cName = show.cinemaName || `Trio Cinemas ${selectedCity}`;
    if (!acc[cName]) acc[cName] = [];
    acc[cName].push(show);
    return acc;
  }, {});

  const formatShowTime = (isoString) => {
    try {
      return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '06:30 PM';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content modal-flex-shell"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '940px', padding: 0 }}
      >
        <div className="modal-flex-body">
          {/* Backdrop Header */}
          <div
            style={{
              position: 'relative',
              minHeight: '250px',
              backgroundImage: `url(${movie.backdropUrl || movie.posterUrl || FALLBACK_BACKDROP})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 22%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: '1.5rem',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, var(--card) 12%, rgba(9, 9, 11, 0.82) 60%, rgba(9, 9, 11, 0.5) 100%)',
              }}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close movie details"
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(9, 9, 11, 0.85)',
                border: '1px solid var(--border-strong)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
              }}
            >
              <X size={18} />
            </button>

            <div style={{ position: 'relative', zIndex: 5, display: 'flex', alignItems: 'flex-end', gap: '1.25rem', flexWrap: 'wrap' }}>
              <img
                src={movie.posterUrl || FALLBACK_POSTER}
                alt={movie.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_POSTER;
                }}
                style={{
                  width: '112px',
                  height: '162px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  boxShadow: 'var(--shadow-lg)',
                  flexShrink: 0,
                }}
              />

              <div style={{ flex: '1 1 260px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                  <span className="badge badge-gold">
                    <Star size={11} fill="var(--accent-brass-text)" /> {movie.audienceRating || `${movie.imdbScore || 8.9}/10`}
                  </span>
                  <span className="badge badge-primary">{movie.language || 'Telugu'}</span>
                  <span className="badge badge-dark">{movie.certification || 'UA 16+'}</span>
                  <span className="badge badge-dark">
                    <Clock size={11} /> {movie.durationMins || 165} mins
                  </span>
                </div>

                <h2 className="font-display" style={{ fontSize: 'clamp(1.9rem, 4vw, 2.75rem)', color: '#ffffff', lineHeight: 1.05 }}>
                  {movie.title}
                </h2>
                <div style={{ fontSize: '0.84rem', color: '#d4d4d8', marginTop: '0.3rem' }}>
                  {movie.genre} {movie.director ? `• Directed by ${movie.director}` : ''}
                </div>
                {movie.castMembers && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', marginTop: '0.2rem' }}>
                    Cast: {movie.castMembers}
                  </div>
                )}

                <div style={{ marginTop: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setTrailerOpen((p) => !p)}
                    className="btn btn-secondary"
                    style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                  >
                    <Play size={14} fill="currentColor" /> {trailerOpen ? 'Hide Trailer' : 'Watch Trailer'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Embedded Trailer */}
          {trailerOpen && (
            <div style={{ padding: '1rem 1.5rem 0', background: 'var(--card)' }}>
              <div style={{ position: 'relative', paddingTop: '48%', borderRadius: 'var(--radius-sm)', overflow: 'hidden', background: '#000' }}>
                <iframe
                  title={`${movie.title} Trailer`}
                  src={`https://www.youtube.com/embed/${getTrailerId(movie.trailerUrl)}?autoplay=1`}
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                />
              </div>
            </div>
          )}

          {/* Synopsis + Filters + Showtimes */}
          <div style={{ padding: '1.35rem 1.5rem 1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <p style={{ fontSize: '0.88rem', color: 'var(--muted-foreground)', lineHeight: 1.6 }}>{movie.synopsis}</p>

            {/* Date Selector + Format Pills */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem', borderTop: '1px solid var(--border)', paddingTop: '1.1rem' }}>
              <div className="no-scrollbar" style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', maxWidth: '100%' }}>
                {dates.map((d, idx) => {
                  const active = selectedDateIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedDateIdx(idx)}
                      style={{
                        padding: '0.45rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        border: active ? '1px solid var(--primary)' : '1px solid var(--border)',
                        backgroundColor: active ? 'var(--primary)' : 'var(--muted)',
                        color: active ? '#ffffff' : 'var(--foreground)',
                        textAlign: 'center',
                        minWidth: '72px',
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, opacity: active ? 1 : 0.75 }}>{d.dayName}</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 800 }}>
                        {d.dateNum} {d.month}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="no-scrollbar" style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', maxWidth: '100%' }}>
                {['ALL', 'IMAX', '3D', 'DOLBY'].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setSelectedFormat(fmt)}
                    style={{
                      padding: '0.4rem 0.75rem',
                      borderRadius: 'var(--radius-xs)',
                      border: selectedFormat === fmt ? '1px solid var(--primary)' : '1px solid var(--border)',
                      backgroundColor: selectedFormat === fmt ? 'var(--primary-light)' : 'var(--muted)',
                      color: selectedFormat === fmt ? 'var(--primary-text)' : 'var(--muted-foreground)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            {/* Cinemas & Showtimes */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Film size={16} color="var(--primary)" /> Select Cinema &amp; Showtime
                </h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <ShieldCheck size={14} /> Real-Time Seat Locking Enabled
                </span>
              </div>

              {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted-foreground)' }}>
                  Fetching live schedules...
                </div>
              ) : Object.keys(showsByCinema).length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--muted)', borderRadius: 'var(--radius-sm)', color: 'var(--muted-foreground)' }}>
                  No shows match the selected format filter. Try switching to ALL.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {Object.entries(showsByCinema).map(([cinemaName, cinemaShows]) => (
                    <div
                      key={cinemaName}
                      style={{
                        padding: '1rem 1.1rem',
                        backgroundColor: 'var(--background)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.92rem' }}>
                          <MapPin size={15} color="var(--primary)" />
                          {cinemaName}
                        </div>
                        <span className="badge badge-green">M-Ticket Supported</span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                        {cinemaShows.map((show) => {
                          const avail = show.availableSeats ?? 24;
                          const fillingFast = avail <= 12;
                          return (
                            <button
                              key={show.id}
                              type="button"
                              onClick={() => onSelectShow(show, movie)}
                              style={{
                                padding: '0.55rem 0.9rem',
                                borderRadius: 'var(--radius-sm)',
                                border: fillingFast ? '1px solid rgba(201, 164, 92, 0.5)' : '1px solid rgba(22, 163, 74, 0.4)',
                                backgroundColor: 'var(--card)',
                                textAlign: 'left',
                                minWidth: '132px',
                              }}
                            >
                              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: fillingFast ? 'var(--accent-brass-text)' : 'var(--success-text)' }}>
                                {formatShowTime(show.startTime)}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: '0.1rem' }}>
                                {show.screenName || 'Screen 1'}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: fillingFast ? 'var(--accent-brass-text)' : 'var(--muted-foreground)', marginTop: '0.15rem', fontWeight: 600 }}>
                                {avail} seats left
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
