import React, { useState } from 'react';
import { X, Search, MapPin, Check } from 'lucide-react';

export const INDIAN_CITIES = [
  { name: 'Hyderabad', state: 'Telangana', icon: '🏛️', popular: true },
  { name: 'Bengaluru', state: 'Karnataka', icon: '🌳', popular: true },
  { name: 'Mumbai', state: 'Maharashtra', icon: '🌊', popular: true },
  { name: 'Delhi-NCR', state: 'National Capital', icon: '🏰', popular: true },
  { name: 'Chennai', state: 'Tamil Nadu', icon: '🏖️', popular: true },
  { name: 'Vijayawada', state: 'Andhra Pradesh', icon: '🛕', popular: true },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', icon: '⚓', popular: true },
  { name: 'Kolkata', state: 'West Bengal', icon: '🌉', popular: false },
  { name: 'Kochi', state: 'Kerala', icon: '🌴', popular: false },
  { name: 'Pune', state: 'Maharashtra', icon: '🎓', popular: false }
];

export default function CitySelectorModal({ currentCity, onSelectCity, onClose }) {
  const [search, setSearch] = useState('');

  const filteredCities = INDIAN_CITIES.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.state.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (cityName) => {
    localStorage.setItem('trio_city', cityName);
    onSelectCity(cityName);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1000, overflowY: 'auto', padding: '1.5rem 1rem' }}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '640px',
          width: '100%',
          padding: '1.75rem',
          backgroundColor: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-xl)',
          margin: 'auto'
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', letterSpacing: '0.03em', color: 'var(--foreground)' }}>
              SELECT YOUR CITY
            </h3>
            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.85rem' }}>
              Discover movies, cinemas, and showtimes available near you
            </p>
          </div>
          <button 
            onClick={onClose}
            aria-label="Close City Selector"
            style={{ background: 'var(--muted)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xs)', color: 'var(--foreground)', cursor: 'pointer', padding: '0.3rem', display: 'flex' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
          <Search size={18} color="var(--muted-foreground)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search for your city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 1rem 0.75rem 2.6rem',
              backgroundColor: 'var(--background)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xs)',
              color: 'var(--foreground)',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
        </div>

        {/* Popular Cities */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.85rem' }}>
            POPULAR CITIES
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.65rem' }}>
            {INDIAN_CITIES.filter(c => c.popular).map((city) => {
              const isSelected = currentCity === city.name;
              return (
                <div
                  key={city.name}
                  onClick={() => handleSelect(city.name)}
                  style={{
                    padding: '0.75rem 0.5rem',
                    textAlign: 'center',
                    borderRadius: 'var(--radius-xs)',
                    border: isSelected ? '1.5px solid var(--primary)' : '1px solid var(--border)',
                    background: isSelected ? 'var(--primary-light)' : 'var(--background)',
                    color: isSelected ? 'var(--primary)' : 'var(--foreground)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    boxShadow: isSelected ? '0 2px 8px var(--primary-glow)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.borderColor = 'var(--primary)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.borderColor = 'var(--border)';
                  }}
                >
                  <div style={{ fontSize: '1.4rem', marginBottom: '0.2rem' }}>{city.icon}</div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{city.name}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--muted-foreground)' }}>{city.state}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* All / Search Filtered Cities */}
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.65rem' }}>
            OTHER CITIES
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {filteredCities.map((city) => (
              <button
                key={city.name}
                onClick={() => handleSelect(city.name)}
                style={{
                  padding: '0.4rem 0.75rem',
                  borderRadius: 'var(--radius-xs)',
                  border: currentCity === city.name ? '1px solid var(--primary)' : '1px solid var(--border)',
                  background: currentCity === city.name ? 'var(--primary-light)' : 'var(--background)',
                  color: currentCity === city.name ? 'var(--primary)' : 'var(--foreground)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
