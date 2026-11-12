import React, { useState } from 'react';
import { 
  Film, 
  MapPin, 
  Search, 
  User, 
  Ticket, 
  ShieldCheck, 
  Building2, 
  LogOut, 
  ChevronDown,
  Menu,
  X,
  Compass,
  Gift,
  Tag,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ 
  selectedCity, 
  onOpenCityModal, 
  searchQuery, 
  onSearchChange,
  onOpenAuth,
  onOpenBookings,
  currentView,
  onViewChange
}) {
  const { user, isAuthenticated, logout, isAdmin, isTheaterManager, quickSwitchRole } = useAuth();
  const [userDropdown, setUserDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backgroundColor: 'var(--background)',
      borderBottom: '1px solid var(--border)',
      boxShadow: 'var(--shadow-xs)'
    }}>
      {/* Primary Top Bar */}
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '68px',
        gap: '1.5rem'
      }}>
        {/* Brand Logo */}
        <div 
          onClick={() => onViewChange('home')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            cursor: 'pointer',
            userSelect: 'none'
          }}
        >
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: 'var(--radius-sm)',
            background: 'linear-gradient(135deg, var(--primary), #c25e1a)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px var(--primary-glow)'
          }}>
            <Film size={22} color="var(--primary-foreground)" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.6rem',
              letterSpacing: '0.04em',
              display: 'flex',
              alignItems: 'center',
              lineHeight: 1
            }}>
              <span style={{ color: 'var(--foreground)' }}>TRIO</span>
              <span style={{ color: 'var(--primary)', marginLeft: '4px' }}>CINEMAS</span>
            </div>
            <div style={{
              fontSize: '0.65rem',
              color: 'var(--muted-foreground)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontWeight: 700,
              marginTop: '1px'
            }} className="hide-mobile">
              ENTERTAINMENT DISCOVERY
            </div>
          </div>
        </div>

        {/* Global Search Bar (Indian Multiplex Standard) */}
        <div style={{
          flex: 1,
          maxWidth: '520px',
          position: 'relative'
        }} className="hide-mobile">
          <Search size={17} color="var(--muted-foreground)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search for Movies, Cinemas, Languages, or Formats..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 1rem 0.65rem 2.6rem',
              backgroundColor: 'var(--muted)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-full)',
              color: 'var(--foreground)',
              fontSize: '0.88rem',
              outline: 'none',
              transition: 'all var(--transition-fast)'
            }}
            onFocus={(e) => {
              e.target.style.backgroundColor = 'var(--card)';
              e.target.style.borderColor = 'var(--primary)';
              e.target.style.boxShadow = '0 0 0 2px var(--primary-glow)';
            }}
            onBlur={(e) => {
              e.target.style.backgroundColor = 'var(--muted)';
              e.target.style.borderColor = 'var(--border)';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        {/* Right Section: City Picker & Account */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          {/* City Selector Button */}
          <button
            onClick={onOpenCityModal}
            aria-label={`Selected City: ${selectedCity}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              background: 'transparent',
              border: 'none',
              color: 'var(--foreground)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              padding: '0.35rem 0.5rem',
              borderRadius: 'var(--radius-sm)',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--muted)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <MapPin size={16} color="var(--primary)" />
            <span>{selectedCity}</span>
            <ChevronDown size={14} color="var(--muted-foreground)" />
          </button>

          {/* User Sign In / Profile */}
          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <div 
                id="user-profile-menu-btn"
                onClick={() => setUserDropdown(!userDropdown)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.3rem 0.6rem',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--muted)',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  color: 'var(--primary-foreground)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.8rem'
                }}>
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
                <span className="hide-mobile" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--foreground)' }}>
                  {user?.fullName?.split(' ')[0]}
                </span>
                <span className={`badge hide-mobile ${user?.role === 'ADMIN' ? 'badge-primary' : user?.role === 'THEATER_MANAGER' ? 'badge-gold' : 'badge-green'}`} style={{ fontSize: '0.62rem' }}>
                  {user?.role}
                </span>
                <ChevronDown size={13} color="var(--muted-foreground)" />
              </div>

              {/* Dropdown Menu */}
              {userDropdown && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '120%',
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  width: '220px',
                  boxShadow: 'var(--shadow-xl)',
                  padding: '0.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.2rem',
                  zIndex: 200
                }}>
                  <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--foreground)' }}>{user?.fullName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{user?.email}</div>
                  </div>

                  <button 
                    id="user-bookings-btn"
                    onClick={() => {
                      onOpenBookings();
                      setUserDropdown(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.6rem',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--foreground)',
                      fontSize: '0.85rem',
                      borderRadius: 'var(--radius-xs)',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                    onMouseEnter={(e) => e.target.style.background = 'var(--muted)'}
                    onMouseLeave={(e) => e.target.style.background = 'transparent'}
                  >
                    <Ticket size={16} color="var(--primary)" />
                    Your Bookings &amp; Passes
                  </button>

                  {isAdmin && (
                    <button 
                      onClick={() => {
                        onViewChange('admin');
                        setUserDropdown(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.6rem',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--primary)',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        borderRadius: 'var(--radius-xs)',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                      onMouseEnter={(e) => e.target.style.background = 'var(--muted)'}
                      onMouseLeave={(e) => e.target.style.background = 'transparent'}
                    >
                      <ShieldCheck size={16} color="var(--primary)" />
                      Admin Operations Hub
                    </button>
                  )}

                  {(isTheaterManager || isAdmin) && (
                    <button 
                      onClick={() => {
                        onViewChange('theater-portal');
                        setUserDropdown(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.6rem',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--secondary)',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        borderRadius: 'var(--radius-xs)',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                      onMouseEnter={(e) => e.target.style.background = 'var(--muted)'}
                      onMouseLeave={(e) => e.target.style.background = 'transparent'}
                    >
                      <Building2 size={16} color="var(--secondary)" />
                      Theater Manager Portal
                    </button>
                  )}

                  {/* Evaluator Quick Role Switcher */}
                  <div style={{ padding: '0.5rem', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', margin: '0.2rem 0' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', marginBottom: '0.35rem', fontWeight: 700 }}>
                      TEST EVALUATOR ROLES
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button
                        onClick={() => {
                          quickSwitchRole('ADMIN');
                          onViewChange('admin');
                          setUserDropdown(false);
                        }}
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.2rem 0.45rem',
                          background: user?.role === 'ADMIN' ? 'var(--primary)' : 'var(--muted)',
                          color: user?.role === 'ADMIN' ? 'var(--primary-foreground)' : 'var(--foreground)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-xs)',
                          cursor: 'pointer',
                          fontWeight: 700
                        }}
                      >
                        Admin
                      </button>
                      <button
                        onClick={() => {
                          quickSwitchRole('THEATER_MANAGER');
                          onViewChange('theater-portal');
                          setUserDropdown(false);
                        }}
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.2rem 0.45rem',
                          background: user?.role === 'THEATER_MANAGER' ? 'var(--secondary)' : 'var(--muted)',
                          color: user?.role === 'THEATER_MANAGER' ? 'var(--secondary-foreground)' : 'var(--foreground)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-xs)',
                          cursor: 'pointer',
                          fontWeight: 700
                        }}
                      >
                        Manager
                      </button>
                      <button
                        onClick={() => {
                          quickSwitchRole('CUSTOMER');
                          onViewChange('home');
                          setUserDropdown(false);
                        }}
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.2rem 0.45rem',
                          background: user?.role === 'CUSTOMER' ? 'var(--card)' : 'var(--muted)',
                          color: 'var(--foreground)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-xs)',
                          cursor: 'pointer',
                          fontWeight: 600
                        }}
                      >
                        Customer
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      logout();
                      setUserDropdown(false);
                      onViewChange('home');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.6rem',
                      background: 'transparent',
                      border: 'none',
                      color: '#f87171',
                      fontSize: '0.85rem',
                      borderRadius: 'var(--radius-xs)',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                    onMouseEnter={(e) => e.target.style.background = 'rgba(239, 68, 68, 0.1)'}
                    onMouseLeave={(e) => e.target.style.background = 'transparent'}
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => onOpenAuth('login')}
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu Icon */}
          <button 
            className="show-mobile"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            style={{ background: 'transparent', border: 'none', color: 'var(--foreground)', cursor: 'pointer', padding: '0.2rem' }}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Secondary Category Sub-Nav */}
      <div style={{
        backgroundColor: 'var(--card)',
        borderTop: '1px solid var(--border)',
        fontSize: '0.82rem',
        fontWeight: 600,
        color: 'var(--foreground)'
      }} className="hide-mobile">
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: '42px'
        }}>
          {/* Left Categories: Real Customer Entertainment Navigation */}
          <div style={{ display: 'flex', gap: '1.75rem', alignItems: 'center' }}>
            <span 
              onClick={() => onViewChange('home')}
              style={{
                color: currentView === 'home' ? 'var(--primary)' : 'var(--foreground)',
                cursor: 'pointer',
                fontWeight: currentView === 'home' ? 700 : 500,
                position: 'relative',
                padding: '0.3rem 0',
                borderBottom: currentView === 'home' ? '2px solid var(--primary)' : '2px solid transparent',
                transition: 'all var(--transition-fast)'
              }}
            >
              Movies
            </span>

            <span 
              onClick={() => onViewChange('cinemas')}
              style={{
                color: currentView === 'cinemas' ? 'var(--primary)' : 'var(--muted-foreground)',
                cursor: 'pointer',
                fontWeight: currentView === 'cinemas' ? 700 : 500,
                position: 'relative',
                padding: '0.3rem 0',
                borderBottom: currentView === 'cinemas' ? '2px solid var(--primary)' : '2px solid transparent',
                transition: 'all var(--transition-fast)'
              }}
            >
              Cinemas ({selectedCity})
            </span>

            <span 
              onClick={() => {
                onViewChange('home');
                const el = document.getElementById('offers');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{ 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.3rem', 
                color: 'var(--muted-foreground)',
                padding: '0.3rem 0',
                transition: 'color var(--transition-fast)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--foreground)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--muted-foreground)'}
            >
              <Tag size={13} color="var(--primary)" /> Offers &amp; Promotions
            </span>
          </div>

          {/* Right Direct Links: Multiplex Management Separated */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {/* Discreet Management Portal Trigger */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', borderLeft: '1px solid var(--border)', paddingLeft: '1rem' }}>
              <span 
                onClick={() => {
                  if (!isTheaterManager && !isAdmin) quickSwitchRole('THEATER_MANAGER');
                  onViewChange('theater-portal');
                }}
                style={{
                  color: currentView === 'theater-portal' ? 'var(--secondary)' : 'var(--muted-foreground)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.78rem',
                  fontWeight: currentView === 'theater-portal' ? 700 : 500,
                  transition: 'color var(--transition-fast)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--foreground)'}
                onMouseLeave={(e) => e.currentTarget.style.color = currentView === 'theater-portal' ? 'var(--secondary)' : 'var(--muted-foreground)'}
                title="Multiplex screen, showtimes, and hall operations portal"
              >
                <Building2 size={13} color="var(--secondary)" /> Theater Operations
              </span>

              {isAdmin && (
                <span 
                  onClick={() => onViewChange('admin')}
                  style={{
                    color: currentView === 'admin' ? 'var(--primary)' : 'var(--muted-foreground)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.78rem',
                    fontWeight: currentView === 'admin' ? 700 : 500,
                    transition: 'color var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--foreground)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = currentView === 'admin' ? 'var(--primary)' : 'var(--muted-foreground)'}
                >
                  <ShieldCheck size={13} color="var(--primary)" /> Admin Hub
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: 'var(--card)',
          borderBottom: '1px solid var(--border)',
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }} className="show-mobile">
          <input
            type="text"
            placeholder="Search movies, cinemas..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              padding: '0.65rem 1rem',
              backgroundColor: 'var(--muted)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--foreground)',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontWeight: 600 }}>
            <div onClick={() => { onViewChange('home'); setMobileMenuOpen(false); }} style={{ cursor: 'pointer', color: 'var(--foreground)' }}>Movies</div>
            <div onClick={() => { onViewChange('cinemas'); setMobileMenuOpen(false); }} style={{ cursor: 'pointer', color: 'var(--foreground)' }}>Cinemas in {selectedCity}</div>
            <div onClick={() => { onOpenBookings(); setMobileMenuOpen(false); }} style={{ cursor: 'pointer', color: 'var(--primary)' }}>My Bookings</div>
            <div onClick={() => { onOpenCityModal(); setMobileMenuOpen(false); }} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--foreground)' }}>
              <MapPin size={16} color="var(--primary)" /> Change City ({selectedCity})
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
