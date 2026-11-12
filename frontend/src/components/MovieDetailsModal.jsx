import React, { useState, useEffect } from 'react';
import { X, Star, Clock, Calendar, MapPin, Film, Ticket, Play, Sparkles } from 'lucide-react';
import { showApi } from '../services/api';
import { getTrailerId } from '../utils/trailerHelper';

export default function MovieDetailsModal({ movie, onClose, onSelectShow }) {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState('ALL');
  const [trailerOpen, setTrailerOpen] = useState(false);

  // Generate next 5 calendar dates
  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dayName = i === 0 ? 'TODAY' : (i === 1 ? 'TOMORROW' : d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase());
    const dateNum = d.getDate();
    const month = d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    return { dayName, dateNum, month, fullDate: d };
  });

  const fallbackShows = [
    { id: 101, cinemaName: 'AMB Cinemas: Gachibowli', screenName: 'Screen 1 (IMAX Laser)', startTime: new Date(Date.now() + 7200000).toISOString() },
    { id: 102, cinemaName: 'AMB Cinemas: Gachibowli', screenName: 'Screen 1 (IMAX Laser)', startTime: new Date(Date.now() + 18000000).toISOString() },
    { id: 103, cinemaName: 'Prasads Multiplex & IMAX', screenName: 'Audi 6 (Dolby Atmos)', startTime: new Date(Date.now() + 10800000).toISOString() },
    { id: 104, cinemaName: 'Prasads Multiplex & IMAX', screenName: 'Audi 6 (Dolby Atmos)', startTime: new Date(Date.now() + 21600000).toISOString() },
    { id: 105, cinemaName: 'PVR ICON: Phoenix Palladium', screenName: 'Audi 4 (4K Laser)', startTime: new Date(Date.now() + 14400000).toISOString() }
  ];

  useEffect(() => {
    if (movie) {
      setLoading(true);
      showApi.getShows({ movieId: movie.id })
        .then((res) => {
          if (res.data && res.data.length > 0) {
            setShows(res.data);
          } else {
            setShows(fallbackShows);
          }
        })
        .catch((err) => {
          console.warn('Backend unavailable, using cached multiplex schedules:', err);
          setShows(fallbackShows);
        })
        .finally(() => setLoading(false));
    }
  }, [movie]);

  if (!movie) return null;

  // Filter shows by format if selected
  const filteredShows = shows.filter(show => {
    if (selectedFormat === 'ALL') return true;
    const screen = (show.screenName || '').toUpperCase();
    if (selectedFormat === 'IMAX 3D') return screen.includes('IMAX');
    if (selectedFormat === '3D') return screen.includes('3D') || screen.includes('IMAX');
    if (selectedFormat === '2D') return !screen.includes('3D');
    return true;
  });

  // Group shows by cinema
  const showsByCinema = filteredShows.reduce((acc, show) => {
    const cName = show.cinemaName || 'Trio Multiplex';
    if (!acc[cName]) acc[cName] = [];
    acc[cName].push(show);
    return acc;
  }, {});

  const formatShowTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '06:30 PM';
    }
  };

  const fallbackBackdrop = 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600&auto=format&fit=crop&q=80';
  const fallbackPoster = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80';

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1000, overflowY: 'auto', padding: '1.5rem 1rem' }}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '960px',
          width: '100%',
          padding: 0,
          maxHeight: '92vh',
          overflowY: 'auto',
          backgroundColor: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-xl)',
          margin: 'auto',
          position: 'relative'
        }}
      >
        {/* Cinematic Backdrop Banner Header */}
        <div style={{
          position: 'relative',
          minHeight: '270px',
          backgroundImage: `url(${movie.backdropUrl || movie.posterUrl || fallbackBackdrop})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center 20%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '1.75rem 2rem'
        }}>
          {/* Deep charcoal vignette overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, var(--card) 18%, rgba(18, 17, 19, 0.8) 60%, rgba(18, 17, 19, 0.5) 100%)',
            pointerEvents: 'none'
          }} />

          {/* Close button */}
          <button 
            onClick={onClose}
            aria-label="Close modal"
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              background: 'rgba(0, 0, 0, 0.75)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--foreground)',
              cursor: 'pointer',
              zIndex: 20,
              transition: 'background var(--transition-fast)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.75)'}
          >
            <X size={18} />
          </button>

          {/* Movie Overview in Header */}
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '1.5rem',
            zIndex: 5,
            flexWrap: 'wrap'
          }}>
            {/* Poster Thumbnail */}
            <img 
              src={movie.posterUrl || fallbackPoster} 
              alt={movie.title}
              style={{
                width: '125px',
                height: '185px',
                borderRadius: 'var(--radius-sm)',
                objectFit: 'cover',
                border: '2px solid var(--border)',
                boxShadow: 'var(--shadow-lg)',
                backgroundColor: 'var(--muted)',
                flexShrink: 0
              }}
            />

            <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <span className="badge badge-primary">
                  {movie.language || 'Telugu'}
                </span>
                <span className="badge badge-dark">
                  {movie.certification || 'UA 16+'}
                </span>
                <span style={{
                  color: '#fbbf24',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  backgroundColor: 'rgba(251, 191, 36, 0.12)',
                  padding: '0.2rem 0.55rem',
                  borderRadius: 'var(--radius-xs)',
                  border: '1px solid rgba(251, 191, 36, 0.25)'
                }}>
                  <Star size={13} fill="#fbbf24" />
                  {movie.audienceRating || (movie.imdbScore ? `${movie.imdbScore}/10` : '92% Likes')}
                </span>
              </div>

              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2rem, 3.6vw, 2.7rem)',
                color: 'var(--foreground)',
                letterSpacing: '0.04em',
                lineHeight: 1.05,
                margin: '0.1rem 0'
              }}>
                {movie.title}
              </h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--muted-foreground)', fontSize: '0.85rem', flexWrap: 'wrap' }}>
                <span>{movie.genre}</span>
                <span>&bull;</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Clock size={13} /> {movie.durationMins || 160} mins
                </span>
                <span>&bull;</span>
                <span style={{ color: 'var(--foreground)', fontWeight: 600 }}>
                  {movie.formats ? movie.formats.join(', ') : '2D, 3D, IMAX 3D'}
                </span>
              </div>
            </div>

            {/* Trailer button */}
            <button
              onClick={() => setTrailerOpen(true)}
              className="btn btn-secondary"
              style={{
                padding: '0.6rem 1.1rem',
                fontSize: '0.85rem',
                gap: '0.5rem',
                backgroundColor: 'rgba(0, 0, 0, 0.65)',
                backdropFilter: 'blur(8px)',
                border: '1px solid var(--border)',
                alignSelf: 'flex-end',
                marginBottom: '0.25rem'
              }}
            >
              <Play size={15} fill="var(--foreground)" />
              Watch Trailer
            </button>
          </div>
        </div>

        {/* Modal Main Body (Darkmatter Card Surface) */}
        <div style={{ padding: '1.75rem 2rem 2.5rem' }}>
          
          {/* About Synopsis */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
              ABOUT THE MOVIE
            </h4>
            <p style={{ fontSize: '0.92rem', color: 'var(--foreground)', lineHeight: 1.65, maxWidth: '820px' }}>
              {movie.synopsis}
            </p>
          </div>

          {/* Section: Date Selector Strip */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid var(--border)',
            marginBottom: '1.25rem',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch'
          }}>
            {dates.map((d, idx) => {
              const isSelected = idx === selectedDateIdx;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDateIdx(idx)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0.6rem 1.1rem',
                    minWidth: '70px',
                    borderRadius: 'var(--radius-sm)',
                    border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border)',
                    backgroundColor: isSelected ? 'var(--primary)' : 'var(--background)',
                    color: isSelected ? 'var(--primary-foreground)' : 'var(--foreground)',
                    boxShadow: isSelected ? '0 4px 14px var(--primary-glow)' : 'none',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    flexShrink: 0
                  }}
                >
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: isSelected ? 'var(--primary-foreground)' : 'var(--muted-foreground)', letterSpacing: '0.05em' }}>
                    {d.dayName}
                  </span>
                  <span style={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1.1, margin: '0.2rem 0 0.1rem' }}>
                    {d.dateNum}
                  </span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    {d.month}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Filter Bar & Legend Row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.85rem',
            marginBottom: '1.5rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--border)'
          }}>
            {/* Format Filter Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', marginRight: '0.2rem' }}>
                Format:
              </span>
              {['ALL', '2D', '3D', 'IMAX 3D'].map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setSelectedFormat(fmt)}
                  style={{
                    padding: '0.35rem 0.85rem',
                    borderRadius: 'var(--radius-xs)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: selectedFormat === fmt ? '1px solid var(--primary)' : '1px solid var(--border)',
                    backgroundColor: selectedFormat === fmt ? 'var(--primary-light)' : 'var(--background)',
                    color: selectedFormat === fmt ? 'var(--primary)' : 'var(--muted-foreground)',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {/* Availability Legend */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></span>
                Available
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--warning)' }}></span>
                Filling Fast
              </span>
            </div>
          </div>

          {/* Showtimes Selection by Cinema */}
          <div>
            <div style={{ marginBottom: '1.1rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', letterSpacing: '0.03em', color: 'var(--foreground)' }}>
                SELECT MULTIPLEX &amp; SHOWTIMES
              </h3>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted-foreground)' }}>
                Fetching real-time showtimes through API Gateway...
              </div>
            ) : Object.keys(showsByCinema).length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem 2rem',
                backgroundColor: 'var(--background)',
                borderRadius: 'var(--radius-sm)',
                border: '1px dashed var(--border)',
                color: 'var(--muted-foreground)'
              }}>
                <Film size={36} style={{ margin: '0 auto 0.6rem', opacity: 0.5, color: 'var(--primary)' }} />
                <p style={{ fontWeight: 700, color: 'var(--foreground)', fontSize: '1rem' }}>No screenings found for format: {selectedFormat}</p>
                <p style={{ fontSize: '0.85rem', marginTop: '0.3rem' }}>Try switching to "ALL" or choose another date above.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {Object.entries(showsByCinema).map(([cinemaName, cinemaShows]) => (
                  <div 
                    key={cinemaName}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '1.25rem',
                      backgroundColor: 'var(--background)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--foreground)' }}>
                            {cinemaName}
                          </h4>
                          <span className="badge badge-green">
                            M-Ticket
                          </span>
                          <span className="badge badge-dark">
                            F&amp;B Available
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
                          <MapPin size={13} color="var(--primary)" />
                          <span>Premium Multiplex Screen &bull; Dolby Atmos 7.1 &bull; 4K Laser Projection</span>
                        </div>
                      </div>
                    </div>

                    {/* Showtime Buttons */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
                      {cinemaShows.map((show) => (
                        <button
                          key={show.id}
                          className="showtime-btn"
                          onClick={() => onSelectShow(show, movie)}
                          style={{
                            border: '1px solid var(--border)',
                            backgroundColor: 'var(--card)',
                            borderRadius: 'var(--radius-xs)',
                            padding: '0.65rem 1rem',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            minWidth: '105px',
                            transition: 'all var(--transition-fast)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = 'var(--primary)';
                            e.currentTarget.style.backgroundColor = 'var(--accent)';
                            e.currentTarget.style.transform = 'translateY(-1px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.backgroundColor = 'var(--card)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <span style={{ fontSize: '0.96rem', fontWeight: 800, color: 'var(--success)' }}>
                            {formatShowTime(show.startTime)}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', marginTop: '0.2rem' }}>
                            {show.screenName || 'Screen 1'} &bull; 4K
                          </span>
                          <span style={{ fontSize: '0.65rem', color: 'var(--primary)', marginTop: '0.2rem', fontWeight: 600 }}>
                            Available
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Trailer Modal */}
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
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--foreground)', margin: 0, fontWeight: 700 }}>
                    {movie.title} &bull; Official Trailer
                  </h3>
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
                    aria-label="Close trailer player"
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
              <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--muted-foreground)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span>Official theatrical preview licensed for Trio Cinemas Discovery.</span>
                <a 
                  href={`https://www.youtube.com/watch?v=${getTrailerId(movie)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--primary)', textDecoration: 'none' }}
                >
                  Can't view video? Open in YouTube app ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
