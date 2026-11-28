import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Film,
  Tv,
  Armchair,
  Calendar,
  FileSpreadsheet,
  IndianRupee,
  Building2,
  RefreshCw,
  ArrowLeft,
  Plus,
  Download,
  CheckCircle2,
  Crown,
  Grid3X3,
  Edit3,
} from 'lucide-react';
import { showApi, bookingApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AnalyticsDashboard from './AnalyticsCharts';
import ScreenLayoutDesigner from './ScreenLayoutDesigner';
import ScreenHeatMapView from './ScreenHeatMapView';
import { FLAGSHIP_THEATERS, MOVIES_CATALOG } from '../data/catalog';
import { getScreenLayout, layoutToDatabaseSeats } from '../data/screenLayoutStore';

const MANAGER_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'screens', label: 'Screen Management', icon: Tv },
  { id: 'layout-designer', label: 'Screen Layout Designer', icon: Grid3X3 },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'seats', label: 'Seat Pricing', icon: Armchair },
  { id: 'shows', label: 'Shows', icon: Calendar },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { id: 'revenue', label: 'Analytics & Heat Map', icon: IndianRupee },
];

export default function TheaterManagerPortal({ onBack }) {
  const { user, isAdmin } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedCinemaId, setSelectedCinemaId] = useState(user?.assignedCinemaId || 1);
  const [cinema, setCinema] = useState(FLAGSHIP_THEATERS[0]);
  const [screens, setScreens] = useState([]);
  const [designerScreenId, setDesignerScreenId] = useState(1);
  const [editingScreenId, setEditingScreenId] = useState(null);
  const [shows, setShows] = useState([]);
  const [assignedMovieIds, setAssignedMovieIds] = useState([1, 2, 3, 8]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [pricing, setPricing] = useState({
    recliner: 450,
    prime: 295,
    classic: 175,
  });

  const [screenForm, setScreenForm] = useState({
    name: '',
    screenType: 'DOLBY_ATMOS',
    totalSeats: 40,
  });

  const [newShow, setNewShow] = useState({
    movieId: 1,
    screenId: 1,
    screenName: 'Screen 1 (IMAX Laser)',
    startTime: '2026-11-13T18:30',
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadManagerData = () => {
    setLoading(true);
    const matchedTheater =
      FLAGSHIP_THEATERS.find((t) => Number(t.id) === Number(selectedCinemaId)) || FLAGSHIP_THEATERS[0];

    const fallbackScreens = [
      { id: 1, name: 'Screen 1 (IMAX Laser)', totalSeats: 45, screenType: 'IMAX_LASER', rows: 'E (VIP), D (Platinum), C (Gold), B (Silver), A (Standard)' },
      { id: 2, name: 'Screen 2 (Dolby Atmos)', totalSeats: 45, screenType: 'DOLBY_ATMOS', rows: 'E (VIP), D (Platinum), C (Gold), B (Silver), A (Standard)' },
      { id: 3, name: 'Screen 3 (4DX Motion)', totalSeats: 40, screenType: '4DX', rows: 'D (VIP), C-A (Motion)' },
    ];

    const fallbackShows = [
      {
        id: 201,
        screenId: 1,
        screenName: 'Screen 1 (IMAX Laser)',
        movieTitle: 'Kalki 2898 AD',
        startTime: '2026-11-12T11:30:00',
        reclinerPrice: pricing.recliner,
        primePrice: pricing.prime,
        classicPrice: pricing.classic,
        occupancyPercent: 91,
      },
      {
        id: 202,
        screenId: 1,
        screenName: 'Screen 1 (IMAX Laser)',
        movieTitle: 'Devara: Part 1',
        startTime: '2026-11-12T15:15:00',
        reclinerPrice: pricing.recliner,
        primePrice: pricing.prime,
        classicPrice: pricing.classic,
        occupancyPercent: 86,
      },
      {
        id: 203,
        screenId: 2,
        screenName: 'Screen 2 (Dolby Atmos)',
        movieTitle: 'Stree 2: Sarkate Ka Aatank',
        startTime: '2026-11-12T18:45:00',
        reclinerPrice: 420,
        primePrice: 280,
        classicPrice: 165,
        occupancyPercent: 79,
      },
      {
        id: 204,
        screenId: 3,
        screenName: 'Screen 3 (4DX Motion)',
        movieTitle: 'Oppenheimer',
        startTime: '2026-11-12T22:15:00',
        reclinerPrice: pricing.recliner,
        primePrice: pricing.prime,
        classicPrice: pricing.classic,
        occupancyPercent: 84,
      },
    ];

    const fallbackBookings = [
      {
        id: 1,
        bookingReference: 'TRIO-20261112-8491',
        movieTitle: 'Kalki 2898 AD',
        cinemaName: matchedTheater.name,
        customerName: 'Arjun Verma',
        userEmail: 'arjun.verma@example.com',
        seatNumbers: 'E4, E5',
        finalAmount: 900.0,
        status: 'CONFIRMED',
        createdAt: '2026-11-12T19:20:00',
      },
      {
        id: 2,
        bookingReference: 'TRIO-20261112-5203',
        movieTitle: 'Devara: Part 1',
        cinemaName: matchedTheater.name,
        customerName: 'Priya Sharma',
        userEmail: 'priya.sharma@example.com',
        seatNumbers: 'D8',
        finalAmount: 360.0,
        status: 'CONFIRMED',
        createdAt: '2026-11-12T18:45:00',
      },
      {
        id: 3,
        bookingReference: 'TRIO-20261112-1922',
        movieTitle: 'Stree 2: Sarkate Ka Aatank',
        cinemaName: matchedTheater.name,
        customerName: 'Rahul Reddy',
        userEmail: 'rahul.reddy@example.com',
        seatNumbers: 'C1, C2',
        finalAmount: 590.0,
        status: 'CONFIRMED',
        createdAt: '2026-11-12T17:10:00',
      },
    ];

    Promise.all([
      showApi.getCinemaById(selectedCinemaId),
      showApi.getCinemaScreens(selectedCinemaId),
      showApi.getShows({ cinemaId: selectedCinemaId }),
      bookingApi.getAllBookings(),
    ])
      .then(([cinRes, scrRes, shwRes, bkgRes]) => {
        setCinema(cinRes.data || matchedTheater);
        const resolvedScreens = scrRes.data?.length ? scrRes.data : fallbackScreens;
        setScreens(resolvedScreens);
        setDesignerScreenId(resolvedScreens[0]?.id || 1);
        setShows(shwRes.data?.length ? shwRes.data : fallbackShows);
        setBookings(bkgRes.data?.length ? bkgRes.data : fallbackBookings);
      })
      .catch(() => {
        setCinema(matchedTheater);
        setScreens(fallbackScreens);
        setDesignerScreenId(fallbackScreens[0].id);
        setShows(fallbackShows);
        setBookings(fallbackBookings);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadManagerData();
  }, [selectedCinemaId]);

  const openDesignerForScreen = (screenId) => {
    setDesignerScreenId(screenId);
    setActivePage('layout-designer');
  };

  const handleSaveScreen = async (e) => {
    e.preventDefault();
    if (!screenForm.name.trim()) return;

    if (editingScreenId) {
      try {
        await showApi.updateScreen(editingScreenId, screenForm);
      } catch {
        // Offline fallback
      }
      setScreens((prev) =>
        prev.map((s) =>
          s.id === editingScreenId
            ? { ...s, name: screenForm.name, screenType: screenForm.screenType, totalSeats: Number(screenForm.totalSeats) || s.totalSeats }
            : s
        )
      );
      showToast(`Updated ${screenForm.name}.`);
      setEditingScreenId(null);
      setScreenForm({ name: '', screenType: 'DOLBY_ATMOS', totalSeats: 40 });
      return;
    }

    const newId = Date.now();
    const created = {
      id: newId,
      name: screenForm.name,
      screenType: screenForm.screenType,
      totalSeats: Number(screenForm.totalSeats) || 40,
      rows: 'E (VIP), D (Platinum), C (Gold), B (Silver), A (Standard)',
    };
    try {
      const res = await showApi.createScreen(selectedCinemaId, created);
      if (res.data?.id) created.id = res.data.id;
    } catch {
      // Offline fallback
    }
    setScreens((prev) => [...prev, created]);
    setScreenForm({ name: '', screenType: 'DOLBY_ATMOS', totalSeats: 40 });
    showToast(`Created ${created.name}. Opening Screen Layout Designer...`);
    openDesignerForScreen(created.id);
  };

  const handleLayoutSaved = (savedLayout, dbSeats) => {
    const activeCount = dbSeats.filter((s) => s.availability === 'ACTIVE').length;
    setScreens((prev) =>
      prev.map((s) => (Number(s.id) === Number(savedLayout.screenId) ? { ...s, totalSeats: activeCount } : s))
    );
  };

  const toggleMovieAssignment = (movieId) => {
    setAssignedMovieIds((prev) =>
      prev.includes(movieId) ? prev.filter((id) => id !== movieId) : [...prev, movieId]
    );
    showToast('Updated movie assignment for ' + cinema.name);
  };

  const handleScheduleShow = async (e) => {
    e.preventDefault();
    const movie = MOVIES_CATALOG.find((m) => Number(m.id) === Number(newShow.movieId));
    const scr = screens.find((s) => Number(s.id) === Number(newShow.screenId)) || screens[0];
    const created = {
      id: Date.now(),
      screenId: scr?.id || 1,
      screenName: scr?.name || newShow.screenName,
      movieTitle: movie?.title || 'Kalki 2898 AD',
      startTime: newShow.startTime,
      reclinerPrice: pricing.recliner,
      primePrice: pricing.prime,
      classicPrice: pricing.classic,
      occupancyPercent: 45,
    };
    try {
      await showApi.createShow({ ...created, cinemaId: selectedCinemaId, movieId: newShow.movieId });
    } catch {
      // Offline fallback
    }
    setShows((prev) => [created, ...prev]);
    showToast(`Scheduled "${created.movieTitle}" using ${created.screenName}'s saved layout.`);
  };

  const totalSeats = screens.reduce((acc, s) => {
    const saved = getScreenLayout(selectedCinemaId, s.id, s.name);
    const activeCount = layoutToDatabaseSeats(saved).filter((seat) => seat.availability === 'ACTIVE').length;
    return acc + (activeCount || s.totalSeats || 40);
  }, 0);

  const avgOccupancy = Math.round(
    shows.reduce((acc, s) => acc + (s.occupancyPercent || 80), 0) / (shows.length || 1)
  );
  const totalRevenue = bookings.reduce((acc, b) => acc + Number(b.finalAmount || 0), 0);

  return (
    <div className="portal-shell">
      {/* Sidebar */}
      <aside className="portal-sidebar" aria-label="Theater Manager Navigation">
        <div style={{ padding: '0.25rem 0.5rem' }}>
          <span className="badge badge-gold" style={{ marginBottom: '0.45rem' }}>
            <Building2 size={12} /> Role 2 • Theater Manager
          </span>
          <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--foreground)' }}>
            {cinema?.name || 'Trio Cinemas Hyderabad'}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>
            {cinema?.city || 'Hyderabad'} &bull; Assigned Scope Only
          </div>
        </div>

        {isAdmin && (
          <div style={{ padding: '0 0.5rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted-foreground)', display: 'block', marginBottom: '0.3rem' }}>
              Inspect Theater Node
            </label>
            <select
              value={selectedCinemaId}
              onChange={(e) => setSelectedCinemaId(Number(e.target.value))}
              className="select-field"
              style={{ padding: '0.45rem 0.6rem', fontSize: '0.78rem' }}
            >
              {FLAGSHIP_THEATERS.slice(0, 4).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {MANAGER_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.6rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: active ? '1px solid rgba(201, 164, 92, 0.35)' : '1px solid transparent',
                  backgroundColor: active ? 'var(--accent-gold-bg)' : 'transparent',
                  color: active ? 'var(--accent-brass-text)' : 'var(--muted-foreground)',
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.84rem',
                  textAlign: 'left',
                  width: '100%',
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button type="button" onClick={loadManagerData} className="btn btn-secondary" style={{ width: '100%' }}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Sync Operations
          </button>
          {onBack && (
            <button type="button" onClick={onBack} className="btn btn-ghost" style={{ width: '100%' }}>
              <ArrowLeft size={14} /> Storefront
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div style={{ minWidth: 0 }}>
        <div className="portal-mobile-nav">
          {MANAGER_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  border: active ? '1px solid var(--accent-brass)' : '1px solid var(--border)',
                  backgroundColor: active ? 'var(--accent-gold-bg)' : 'var(--card)',
                  color: active ? 'var(--accent-brass-text)' : 'var(--foreground)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <Icon size={14} />
                {item.label}
              </button>
            );
          })}
        </div>

        <main className="portal-main">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--foreground)' }}>
                {cinema?.name} — {MANAGER_NAV.find((n) => n.id === activePage)?.label}
              </h1>
              <p style={{ fontSize: '0.84rem', color: 'var(--muted-foreground)', marginTop: '0.15rem' }}>
                {cinema?.address} &bull; Manager: <strong style={{ color: 'var(--foreground)' }}>{user?.fullName || cinema?.managerName}</strong>
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              {toast && (
                <span className="badge badge-green" style={{ padding: '0.45rem 0.8rem' }}>
                  <CheckCircle2 size={14} /> {toast}
                </span>
              )}
              {activePage !== 'layout-designer' && (
                <button type="button" onClick={() => setActivePage('screens')} className="btn btn-primary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}>
                  <Grid3X3 size={14} /> Screen Management &amp; Designer
                </button>
              )}
            </div>
          </div>

          {/* 1. DASHBOARD */}
          {activePage === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Configured Screens</span>
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>{screens.length} Screens</div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>{totalSeats} active layout seats</span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Today&apos;s Scheduled Shows</span>
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>{shows.length} Shows</div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--success)' }}>{assignedMovieIds.length} active titles</span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Average Occupancy</span>
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--accent-brass-text)' }}>{avgOccupancy}%</div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>Across all auditoriums</span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Box-Office Revenue</span>
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--success)' }}>
                    ₹{totalRevenue.toLocaleString('en-IN')}
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>{bookings.length} recent bookings</span>
                </div>
              </div>

              <ScreenHeatMapView theaterId={selectedCinemaId} screens={screens} />

              <AnalyticsDashboard
                movies={MOVIES_CATALOG.filter((m) => assignedMovieIds.includes(m.id))}
                shows={shows}
                bookings={bookings}
                role="THEATER_MANAGER"
                cinemaName={cinema?.name}
              />
            </div>
          )}

          {/* 2. SCREEN MANAGEMENT -> CREATE/EDIT SCREEN -> SCREEN LAYOUT DESIGNER */}
          {activePage === 'screens' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Plus size={16} color="var(--primary)" /> {editingScreenId ? 'Edit Screen Details' : 'Create Screen'}
                </h2>
                <form onSubmit={handleSaveScreen} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <input
                    type="text"
                    required
                    placeholder="Screen Name (e.g. Screen 4 - Gold Lounge)"
                    value={screenForm.name}
                    onChange={(e) => setScreenForm({ ...screenForm, name: e.target.value })}
                    className="input-field"
                  />
                  <select
                    value={screenForm.screenType}
                    onChange={(e) => setScreenForm({ ...screenForm, screenType: e.target.value })}
                    className="select-field"
                  >
                    <option value="IMAX_LASER">IMAX Laser 4K</option>
                    <option value="DOLBY_ATMOS">Dolby Atmos</option>
                    <option value="4DX">4DX Dynamic Motion</option>
                    <option value="VIP_GOLD">VIP Gold Recliners</option>
                  </select>
                  <input
                    type="number"
                    min={16}
                    max={300}
                    value={screenForm.totalSeats}
                    onChange={(e) => setScreenForm({ ...screenForm, totalSeats: e.target.value })}
                    className="input-field"
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                      {editingScreenId ? 'Save Screen Changes' : 'Create & Open Designer'}
                    </button>
                    {editingScreenId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingScreenId(null);
                          setScreenForm({ name: '', screenType: 'DOLBY_ATMOS', totalSeats: 40 });
                        }}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '0.9rem' }}>Auditoriums ({screens.length})</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {screens.map((s) => {
                    const savedLayout = getScreenLayout(selectedCinemaId, s.id, s.name);
                    const dbSeats = layoutToDatabaseSeats(savedLayout);
                    const activeSeats = dbSeats.filter((seat) => seat.availability === 'ACTIVE').length;
                    return (
                      <div key={s.id} style={{ padding: '1rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>{s.name}</span>
                          <span className="badge badge-blue">{s.screenType}</span>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
                          Active Capacity: <strong style={{ color: 'var(--foreground)' }}>{activeSeats || s.totalSeats} seats</strong> &bull; Matrix: {savedLayout.rows.length} rows × {savedLayout.cols} cols
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => openDesignerForScreen(s.id)}
                            className="btn btn-primary"
                            style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
                          >
                            <Grid3X3 size={14} /> Open Screen Layout Designer
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingScreenId(s.id);
                              setScreenForm({ name: s.name, screenType: s.screenType, totalSeats: s.totalSeats });
                            }}
                            className="btn btn-secondary"
                            style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
                          >
                            <Edit3 size={14} /> Edit Screen
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 3. SCREEN LAYOUT DESIGNER */}
          {activePage === 'layout-designer' && (
            <ScreenLayoutDesigner
              theaterId={selectedCinemaId}
              theaterName={cinema?.name}
              screens={screens}
              initialScreenId={designerScreenId}
              onLayoutSaved={handleLayoutSaved}
            />
          )}

          {/* 4. MOVIES */}
          {activePage === 'movies' && (
            <div className="surface-card" style={{ padding: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', marginBottom: '0.35rem' }}>Assign Movies to {cinema?.name}</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)', marginBottom: '1rem' }}>
                Toggle active catalog titles licensed for screening at this multiplex.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.85rem' }}>
                {MOVIES_CATALOG.map((m) => {
                  const assigned = assignedMovieIds.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      style={{
                        padding: '0.9rem',
                        backgroundColor: 'var(--background)',
                        border: assigned ? '1px solid var(--primary-border)' : '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.75rem',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>{m.language} &bull; {m.durationMins}m</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleMovieAssignment(m.id)}
                        className={`btn ${assigned ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '0.4rem 0.7rem', fontSize: '0.76rem', flexShrink: 0 }}
                      >
                        {assigned ? 'Assigned' : 'Assign'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. SEAT PRICING */}
          {activePage === 'seats' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
              <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <h2 style={{ fontSize: '1.05rem' }}>Seat Tier Pricing Configurator</h2>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--accent-brass-text)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}>
                    <Crown size={14} /> VIP Recliner Luxe (₹)
                  </label>
                  <input type="number" value={pricing.recliner} onChange={(e) => setPricing({ ...pricing, recliner: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--primary-text)', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>
                    Gold / Platinum Prime (₹)
                  </label>
                  <input type="number" value={pricing.prime} onChange={(e) => setPricing({ ...pricing, prime: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>
                    Standard / Silver (₹)
                  </label>
                  <input type="number" value={pricing.classic} onChange={(e) => setPricing({ ...pricing, classic: Number(e.target.value) })} className="input-field" />
                </div>
                <button type="button" onClick={() => showToast('Updated seat pricing tiers for upcoming shows.')} className="btn btn-primary">
                  Save Pricing Matrix
                </button>
              </div>

              <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h2 style={{ fontSize: '1.05rem' }}>Need to rearrange rows, aisles, or broken seats?</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--muted-foreground)', lineHeight: 1.55 }}>
                  Use the visual Screen Layout Designer to manage Standard, Silver, Gold, Platinum, VIP, Couple, and Wheelchair seats with drag-and-drop aisles and exits.
                </p>
                <button type="button" onClick={() => setActivePage('layout-designer')} className="btn btn-outline-primary">
                  <Grid3X3 size={15} /> Launch Screen Layout Designer
                </button>
              </div>
            </div>
          )}

          {/* 6. SHOWS */}
          {activePage === 'shows' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <form
                onSubmit={handleScheduleShow}
                className="surface-card"
                style={{ padding: '1.15rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'end' }}
              >
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Movie</label>
                  <select value={newShow.movieId} onChange={(e) => setNewShow({ ...newShow, movieId: Number(e.target.value) })} className="select-field">
                    {MOVIES_CATALOG.filter((m) => assignedMovieIds.includes(m.id)).map((m) => (
                      <option key={m.id} value={m.id}>{m.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Auditorium</label>
                  <select value={newShow.screenId} onChange={(e) => setNewShow({ ...newShow, screenId: Number(e.target.value) })} className="select-field">
                    {screens.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Showtime</label>
                  <input type="datetime-local" value={newShow.startTime} onChange={(e) => setNewShow({ ...newShow, startTime: e.target.value })} className="input-field" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ height: '39px' }}>
                  <Plus size={15} /> Schedule Show
                </button>
              </form>

              <div className="surface-card" style={{ padding: '1.15rem' }}>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Movie</th>
                        <th>Auditorium</th>
                        <th>Showtime</th>
                        <th>Tier Pricing (VIP / Prime / Classic)</th>
                        <th>Occupancy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shows.map((s) => (
                        <tr key={s.id}>
                          <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{s.movieTitle}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                              <Tv size={14} color="var(--primary)" style={{ flexShrink: 0 }} />
                              <span>{s.screenName}</span>
                            </span>
                          </td>
                          <td className="font-mono" style={{ whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
                            {new Date(s.startTime).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="font-mono" style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                            ₹{s.reclinerPrice || pricing.recliner} / ₹{s.primePrice || pricing.prime} / ₹{s.classicPrice || pricing.classic}
                          </td>
                          <td>
                            <span className={`badge ${(s.occupancyPercent || 80) >= 85 ? 'badge-primary' : 'badge-green'}`}>
                              {s.occupancyPercent || 80}% Fill
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. REPORTS */}
          {activePage === 'reports' && (
            <div className="surface-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.1rem' }}>Admissions &amp; Booking Reports ({bookings.length})</h2>
                <button type="button" onClick={() => showToast(`Exported ${bookings.length} records for ${cinema.name}.`)} className="btn btn-secondary">
                  <Download size={15} /> Export Theater Report
                </button>
              </div>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Booking Ref</th>
                      <th>Movie</th>
                      <th>Customer Email</th>
                      <th>Seats Allocated</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="font-mono" style={{ color: 'var(--primary-text)', fontWeight: 600 }}>{b.bookingReference}</td>
                        <td style={{ fontWeight: 600 }}>{b.movieTitle}</td>
                        <td>{b.userEmail || 'customer@triocinemas.com'}</td>
                        <td style={{ fontWeight: 700 }}>{b.seatNumbers || 'E4, E5'}</td>
                        <td className="font-mono" style={{ fontWeight: 700 }}>₹{Number(b.finalAmount || 0).toFixed(2)}</td>
                        <td><span className="badge badge-green">{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 8. ANALYTICS & HEAT MAP */}
          {activePage === 'revenue' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <ScreenHeatMapView theaterId={selectedCinemaId} screens={screens} />
              <AnalyticsDashboard
                movies={MOVIES_CATALOG.filter((m) => assignedMovieIds.includes(m.id))}
                shows={shows}
                bookings={bookings}
                role="THEATER_MANAGER"
                cinemaName={cinema?.name}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
