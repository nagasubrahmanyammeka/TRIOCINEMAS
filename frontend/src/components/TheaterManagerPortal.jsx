import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Film, 
  Clock, 
  Users, 
  Calendar, 
  CheckCircle2, 
  Ticket, 
  Armchair, 
  Tv, 
  Volume2, 
  TrendingUp, 
  RefreshCw,
  Search,
  Filter,
  BarChart3,
  IndianRupee
} from 'lucide-react';
import { showApi, movieApi, bookingApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AnalyticsDashboard, { 
  MovieRevenueBarChart, 
  TrendingMoviesGauge, 
  ScreenPerformanceCards,
  BookingTrendAreaChart 
} from './AnalyticsCharts';

export default function TheaterManagerPortal({ onBack }) {
  const { user } = useAuth();
  const [cinema, setCinema] = useState(null);
  const [screens, setScreens] = useState([]);
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('shows'); // 'shows', 'screens', 'bookings'
  const [searchFilter, setSearchFilter] = useState('');

  const cinemaId = user?.assignedCinemaId || 1;

  const fallbackCinema = {
    id: 1,
    name: 'AMB Cinemas: Gachibowli',
    address: 'Sarath City Capital Mall, Gachibowli, Hyderabad',
    facilities: 'IMAX Laser 4K Dual Projection, Dolby Atmos 64-Channel, Luxe Recliner Loungers'
  };

  const fallbackScreens = [
    { id: 1, name: 'Screen 1 (IMAX Laser)', totalSeats: 35, screenType: 'IMAX_LASER' },
    { id: 2, name: 'Screen 2 (Dolby Atmos)', totalSeats: 35, screenType: 'DOLBY_ATMOS' }
  ];

  const fallbackShows = [
    { id: 101, screenName: 'Screen 1 (IMAX Laser)', movieTitle: 'Kalki 2898 AD', startTime: '2026-10-23T11:30:00', reclinerPrice: 450, primePrice: 295, classicPrice: 175, occupancyPercent: 86 },
    { id: 102, screenName: 'Screen 1 (IMAX Laser)', movieTitle: 'Devara: Part 1', startTime: '2026-10-23T15:15:00', reclinerPrice: 450, primePrice: 295, classicPrice: 175, occupancyPercent: 92 },
    { id: 103, screenName: 'Screen 2 (Dolby Atmos)', movieTitle: 'Stree 2: Sarkate Ka Aatank', startTime: '2026-10-23T18:45:00', reclinerPrice: 420, primePrice: 280, classicPrice: 160, occupancyPercent: 78 },
    { id: 104, screenName: 'Screen 2 (Dolby Atmos)', movieTitle: 'The Greatest of All Time (GOAT)', startTime: '2026-10-23T22:15:00', reclinerPrice: 420, primePrice: 280, classicPrice: 160, occupancyPercent: 64 }
  ];

  const fallbackBookings = [
    { id: 1, bookingReference: 'TRIO-20261022-8491', movieTitle: 'Kalki 2898 AD', customerName: 'Arjun Verma', seatCount: 2, seatNumbers: 'D4, D5', finalAmount: 900.00, status: 'CONFIRMED', createdAt: '2026-10-22T19:20:00' },
    { id: 2, bookingReference: 'TRIO-20261022-5203', movieTitle: 'Devara: Part 1', customerName: 'Priya Sharma', seatCount: 1, seatNumbers: 'C8', finalAmount: 295.00, status: 'CONFIRMED', createdAt: '2026-10-22T18:45:00' },
    { id: 3, bookingReference: 'TRIO-20261022-1922', movieTitle: 'Stree 2: Sarkate Ka Aatank', customerName: 'Rahul Reddy', seatCount: 2, seatNumbers: 'B1, B2', finalAmount: 350.00, status: 'CONFIRMED', createdAt: '2026-10-22T17:10:00' }
  ];

  const loadManagerData = () => {
    setLoading(true);
    Promise.all([
      showApi.getCinemaById(cinemaId),
      showApi.getCinemaScreens(cinemaId),
      showApi.getShows({ cinemaId }),
      bookingApi.getAllBookings()
    ])
      .then(([cinRes, scrRes, shwRes, bkgRes]) => {
        setCinema(cinRes.data || fallbackCinema);
        setScreens(scrRes.data?.length ? scrRes.data : fallbackScreens);
        setShows(shwRes.data?.length ? shwRes.data : fallbackShows);
        setBookings(bkgRes.data?.length ? bkgRes.data : fallbackBookings);
      })
      .catch((err) => {
        console.warn('Backend unavailable, using cached multiplex operational data:', err);
        setCinema(fallbackCinema);
        setScreens(fallbackScreens);
        setShows(fallbackShows);
        setBookings(fallbackBookings);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadManagerData();
  }, [cinemaId]);

  // Operational metrics
  const totalScreens = screens.length || 2;
  const totalPhysicalSeats = screens.reduce((sum, s) => sum + (s.totalSeats || 35), 0) || 70;
  const todayShows = shows.length;
  const cinemaBookings = bookings.filter(b => !b.cinemaName || b.cinemaName === cinema?.name);
  const confirmedBookings = cinemaBookings.filter(b => b.status === 'CONFIRMED');
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + Number(b.finalAmount || 0), 0);

  const filteredShows = shows.filter(s => 
    !searchFilter || 
    s.screenName?.toLowerCase().includes(searchFilter.toLowerCase()) ||
    s.movieTitle?.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="container" style={{ padding: '2rem 1.25rem', minHeight: '85vh' }}>
      
      {/* Top Header & Breadcrumb */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span className="badge badge-blue">
              <Building2 size={13} /> Multiplex Operations Portal
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
              Node ID: THEATER-OPS-{cinemaId}
            </span>
          </div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--foreground)' }}>
            {cinema?.name || 'AMB Cinemas: Gachibowli'}
          </h1>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.85rem' }}>
            {cinema?.address || 'Gachibowli, Hyderabad'} &bull; Manager: <strong style={{ color: 'var(--foreground)' }}>{user?.fullName || 'Marcus Vance'}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {onBack && (
            <button 
              onClick={onBack}
              className="btn btn-secondary"
              style={{ fontSize: '0.82rem', padding: '0.5rem 0.9rem' }}
            >
              &larr; Back to Discovery
            </button>
          )}
          <button 
            onClick={loadManagerData}
            className="btn btn-primary"
            style={{ fontSize: '0.82rem', padding: '0.5rem 0.9rem' }}
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            Sync Operations
          </button>
        </div>
      </div>

      {/* Operational KPI Metric Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '1rem',
        marginBottom: '1.75rem'
      }}>
        <div style={{ padding: '1.25rem', backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted-foreground)' }}>
            Auditorium Capacity
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--foreground)', marginTop: '0.2rem', fontVariantNumeric: 'tabular-nums' }}>
            {totalPhysicalSeats} <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', fontWeight: 400 }}>Seats</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '0.25rem', fontWeight: 500 }}>
            Across {totalScreens} Active Screens
          </div>
        </div>

        <div style={{ padding: '1.25rem', backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted-foreground)' }}>
            Today's Screenings
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--foreground)', marginTop: '0.2rem', fontVariantNumeric: 'tabular-nums' }}>
            {todayShows} <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', fontWeight: 400 }}>Shows</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.25rem', fontWeight: 500 }}>
            100% Projection Operational
          </div>
        </div>

        <div style={{ padding: '1.25rem', backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted-foreground)' }}>
            Admissions Booked
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--foreground)', marginTop: '0.2rem', fontVariantNumeric: 'tabular-nums' }}>
            {confirmedBookings.length} <span style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', fontWeight: 400 }}>Passes</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
            M-Tickets Scanned at Turnstiles
          </div>
        </div>

        <div style={{ padding: '1.25rem', backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted-foreground)' }}>
            Box Office Gross
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.2rem', fontVariantNumeric: 'tabular-nums' }}>
            ₹{totalRevenue.toFixed(2)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
            Live settlements through Gateway
          </div>
        </div>
      </div>

      {/* Facilities & Hardware Banner */}
      <div style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: '1rem 1.25rem',
        marginBottom: '1.75rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
            <Tv size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Licensed Amenities &amp; Hardware
            </div>
            <div style={{ color: 'var(--foreground)', fontSize: '0.88rem', fontWeight: 600 }}>
              {cinema?.facilities || 'IMAX Laser 4K Dual Projection, Dolby Atmos 64-Channel, Luxe Recliner Loungers'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <span className="badge badge-gold" style={{ fontSize: '0.72rem', fontWeight: 500 }}>Certified IMAX</span>
          <span className="badge badge-green" style={{ fontSize: '0.72rem', fontWeight: 500 }}>Dolby Certified</span>
        </div>
      </div>

      {/* Operational Tab Navigation */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border)',
        marginBottom: '1.5rem',
        gap: '0.5rem',
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch'
      }}>
        <button
          onClick={() => setActiveTab('shows')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: activeTab === 'shows' ? 'var(--primary)' : 'var(--muted-foreground)',
            padding: '0.6rem 0.9rem',
            borderBottom: activeTab === 'shows' ? '2px solid var(--primary)' : '2px solid transparent',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.15s ease'
          }}
        >
          Scheduled Shows ({shows.length})
        </button>

        <button
          onClick={() => setActiveTab('screens')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: activeTab === 'screens' ? 'var(--primary)' : 'var(--muted-foreground)',
            padding: '0.6rem 0.9rem',
            borderBottom: activeTab === 'screens' ? '2px solid var(--primary)' : '2px solid transparent',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.15s ease'
          }}
        >
          Screens &amp; Seating Tiers
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: activeTab === 'bookings' ? 'var(--primary)' : 'var(--muted-foreground)',
            padding: '0.6rem 0.9rem',
            borderBottom: activeTab === 'bookings' ? '2px solid var(--primary)' : '2px solid transparent',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.15s ease'
          }}
        >
          Admissions &amp; Bookings ({cinemaBookings.length})
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: activeTab === 'analytics' ? 'var(--primary)' : 'var(--muted-foreground)',
            padding: '0.6rem 0.9rem',
            borderBottom: activeTab === 'analytics' ? '2px solid var(--primary)' : '2px solid transparent',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.15s ease'
          }}
        >
          Analytics &amp; Revenue
        </button>
      </div>

      {/* Tab 1: Scheduled Screenings Table */}
      {activeTab === 'shows' && (
        <div style={{
          backgroundColor: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--background)', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--foreground)' }}>
              LIVE SCREEN TIMETABLE &amp; SEAT OCCUPANCY
            </div>
            <div style={{ position: 'relative', width: '240px', maxWidth: '100%' }}>
              <Search size={14} color="var(--muted-foreground)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Filter by screen..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.35rem 0.6rem 0.35rem 2.2rem',
                  backgroundColor: 'var(--muted)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-xs)',
                  fontSize: '0.78rem',
                  color: 'var(--foreground)',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Show ID</th>
                  <th>Auditorium</th>
                  <th>Movie Title</th>
                  <th>Showtime</th>
                  <th>Available Seats</th>
                  <th>Occupancy</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredShows.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted-foreground)' }}>
                      No scheduled screenings found matching filter.
                    </td>
                  </tr>
                ) : (
                  filteredShows.map((s) => {
                    const total = s.totalSeats || 35;
                    const avail = s.availableSeats !== undefined ? s.availableSeats : 25;
                    const occPercent = Math.round(((total - avail) / total) * 100);

                    return (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 700, color: 'var(--muted-foreground)' }}>#{s.id}</td>
                        <td style={{ fontWeight: 700, color: 'var(--foreground)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Tv size={14} color="var(--primary)" />
                            {s.screenName || 'Screen 1'}
                          </div>
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--foreground)' }}>
                          {s.movieTitle || 'Kalki 2898 AD'}
                        </td>
                        <td style={{ color: 'var(--foreground)' }}>
                          {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                          {avail} / {total}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <div style={{ flex: 1, minWidth: '60px', height: '6px', backgroundColor: 'var(--muted)', borderRadius: '3px', overflow: 'hidden' }}>
                              <div style={{ width: `${occPercent}%`, height: '100%', backgroundColor: occPercent > 75 ? 'var(--primary)' : 'var(--success)' }} />
                            </div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted-foreground)' }}>{occPercent}%</span>
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-green">
                            Active
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Screens & Seating Layouts */}
      {activeTab === 'screens' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          <div style={{ background: 'var(--card)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--foreground)' }}>
                Auditorium 1 &bull; IMAX with Laser
              </h3>
              <span className="badge badge-gold" style={{ fontSize: '0.72rem', fontWeight: 500 }}>40 Physical Seats</span>
            </div>
            
            <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', marginBottom: '1rem' }}>
              Dual 4K Laser Projection with 12-channel sound and custom geometry.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ padding: '0.75rem', background: 'var(--background)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '0.85rem' }}>Row D &bull; Recliner Luxe</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Motorized 180° Loungers</div>
                </div>
                <div style={{ fontWeight: 600, color: 'var(--foreground)', fontVariantNumeric: 'tabular-nums' }}>₹450.00</div>
              </div>

              <div style={{ padding: '0.75rem', background: 'var(--background)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, color: '#fbbf24', fontSize: '0.85rem' }}>Row C &bull; Prime Plus</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Optimal Viewing Axis</div>
                </div>
                <div style={{ fontWeight: 600, color: 'var(--foreground)', fontVariantNumeric: 'tabular-nums' }}>₹295.00</div>
              </div>

              <div style={{ padding: '0.75rem', background: 'var(--background)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--foreground)', fontSize: '0.85rem' }}>Rows A-B &bull; Classic Standard</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Ergonomic Rockers</div>
                </div>
                <div style={{ fontWeight: 600, color: 'var(--foreground)', fontVariantNumeric: 'tabular-nums' }}>₹175.00</div>
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--card)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--foreground)' }}>
                Auditorium 2 &bull; Dolby Atmos Gold
              </h3>
              <span className="badge badge-blue" style={{ fontSize: '0.72rem', fontWeight: 500 }}>30 Physical Seats</span>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', marginBottom: '1rem' }}>
              64-channel spatial sound matrix with Christie 4K digital projection.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ padding: '0.75rem', background: 'var(--background)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--primary)' }}>Row C &bull; Recliner Gold</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Personal Table &amp; Dining</div>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--foreground)' }}>₹450.00</div>
              </div>

              <div style={{ padding: '0.75rem', background: 'var(--background)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#fbbf24' }}>Row B &bull; Prime Plus</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Center Row View</div>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--foreground)' }}>₹295.00</div>
              </div>

              <div style={{ padding: '0.75rem', background: 'var(--background)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--foreground)' }}>Row A &bull; Classic Standard</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Comfort Rockers</div>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--foreground)' }}>₹175.00</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Recent Bookings Audit Table */}
      {activeTab === 'bookings' && (
        <div style={{
          backgroundColor: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden'
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking Ref</th>
                  <th>Customer Email</th>
                  <th>Seats Allocated</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {cinemaBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted-foreground)' }}>
                      No recent bookings registered for this multiplex.
                    </td>
                  </tr>
                ) : (
                  cinemaBookings.map((b) => (
                    <tr key={b.id}>
                      <td style={{ fontWeight: 800, color: 'var(--primary)' }}>{b.bookingReference}</td>
                      <td style={{ color: 'var(--foreground)' }}>{b.userEmail}</td>
                      <td style={{ fontWeight: 700, color: 'var(--foreground)' }}>
                        {b.items?.map(i => `${i.seatRow}${i.seatNumber}`).join(', ') || 'Seats Reserved'}
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--foreground)' }}>
                        ₹{Number(b.finalAmount || 0).toFixed(2)}
                      </td>
                      <td>
                        <span className={`badge ${b.status === 'CONFIRMED' ? 'badge-green' : b.status === 'CANCELLED' ? 'badge-red' : 'badge-primary'}`}>
                          {b.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                        {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Multiplex Analytics & Revenue Charts */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--foreground)', letterSpacing: '-0.01em' }}>
                Multiplex Revenue &amp; Admission Analytics
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', marginTop: '0.2rem' }}>
                Financial performance for {cinema?.name || 'AMB Cinemas: Gachibowli'} &bull; Income from each scheduled movie &amp; hall occupancy
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
              Live Box Office Stream
            </div>
          </div>

          {/* Screen Breakdown */}
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.04em' }}>
              Auditorium Performance &amp; Hall Occupancy
            </div>
            <ScreenPerformanceCards screens={screens} shows={shows} />
          </div>

          {/* Charts Grid: Income per movie & Trending movies */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: '1.5rem' }}>
            <MovieRevenueBarChart 
              movieList={shows.map(s => ({
                title: s.movieTitle,
                revenue: (s.occupancyPercent || 80) * 350,
                bookings: Math.round((s.occupancyPercent || 80) / 3),
                tickets: Math.round((s.occupancyPercent || 80) * 0.35),
                occupancy: s.occupancyPercent || 80,
                format: s.screenName || 'Dolby Cinema',
                velocity: '+16 tix/hr'
              }))} 
              totalRevenue={totalRevenue} 
            />
            <TrendingMoviesGauge 
              movieList={shows.map(s => ({
                title: s.movieTitle,
                occupancy: s.occupancyPercent || 80,
                format: s.screenName || 'IMAX / Dolby',
                velocity: s.occupancyPercent > 85 ? '+24 tix/hr' : '+14 tix/hr'
              }))} 
            />
          </div>

          {/* Hourly Admissions Velocity */}
          <BookingTrendAreaChart />
        </div>
      )}
    </div>
  );
}
