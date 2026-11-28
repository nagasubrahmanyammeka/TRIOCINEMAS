import React, { useState } from 'react';
import { X, MapPin, Search, CheckCircle2, Navigation } from 'lucide-react';

export default function CitySelectorModal({ currentCity, onSelectCity, onClose }) {
  const [search, setSearch] = useState('');

  const popularCities = [
    { name: 'Hyderabad', label: 'Flagship Hub • 12 Screens' },
    { name: 'Vijayawada', label: 'MG Road • 6 Screens' },
    { name: 'Guntur', label: 'Lakshmipuram • 5 Screens' },
    { name: 'Visakhapatnam', label: 'Beach Road • 6 Screens' },
    { name: 'Bengaluru', label: 'Koramangala • 8 Screens' },
    { name: 'Mumbai', label: 'Lower Parel • 8 Screens' },
    { name: 'Chennai', label: 'Express Ave • 6 Screens' },
    { name: 'Delhi-NCR', label: 'Saket • 7 Screens' },
  ];

  const otherCities = [
    'Tirupati', 'Warangal', 'Rajahmundry', 'Kakinada', 'Nellore',
    'Kurnool', 'Pune', 'Kolkata', 'Kochi', 'Ahmedabad', 'Chandigarh', 'Jaipur',
  ];

  const q = search.trim().toLowerCase();
  const filteredPopular = popularCities.filter((c) => c.name.toLowerCase().includes(q));
  const filteredOther = otherCities.filter((c) => c.toLowerCase().includes(q));

  const choose = (cityName) => {
    onSelectCity(cityName);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content modal-flex-shell"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '640px' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <MapPin size={20} color="var(--primary)" />
            <h2 className="font-display" style={{ fontSize: '1.65rem', color: 'var(--foreground)' }}>
              SELECT YOUR CITY
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close city selector"
            className="btn btn-secondary"
            style={{ padding: '0.4rem' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-flex-body" style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              color="var(--muted-foreground)"
              style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="text"
              placeholder="Search Hyderabad, Vijayawada, Guntur, Visakhapatnam..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '2.45rem' }}
            />
          </div>

          {filteredPopular.length > 0 && (
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Navigation size={13} color="var(--primary)" /> Flagship Trio Cinemas Cities
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: '0.65rem' }}>
                {filteredPopular.map((city) => {
                  const active = currentCity === city.name;
                  return (
                    <button
                      key={city.name}
                      type="button"
                      onClick={() => choose(city.name)}
                      style={{
                        padding: '0.75rem 0.85rem',
                        borderRadius: 'var(--radius-sm)',
                        border: active ? '1px solid var(--primary)' : '1px solid var(--border)',
                        backgroundColor: active ? 'var(--primary-light)' : 'var(--muted)',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.2rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: active ? 'var(--primary-text)' : 'var(--foreground)' }}>
                          {city.name}
                        </span>
                        {active && <CheckCircle2 size={14} color="var(--primary)" />}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{city.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredOther.length > 0 && (
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.65rem' }}>
                Other Cities
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {filteredOther.map((city) => {
                  const active = currentCity === city;
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => choose(city)}
                      style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: 'var(--radius-full)',
                        border: active ? '1px solid var(--primary)' : '1px solid var(--border)',
                        backgroundColor: active ? 'var(--primary-light)' : 'var(--muted)',
                        color: active ? 'var(--primary-text)' : 'var(--foreground)',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                      }}
                    >
                      {city}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
