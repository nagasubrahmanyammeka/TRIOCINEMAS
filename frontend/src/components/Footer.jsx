import React, { useState } from 'react';
import { Film, Send, Phone, ShieldCheck, CreditCard, Sparkles, X } from 'lucide-react';

export default function Footer({ onSelectCity, onNavigate, onReplayIntro }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [legalModal, setLegalModal] = useState(null); // 'terms' | 'privacy' | 'refund'

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const cities = [
    'Hyderabad',
    'Vijayawada',
    'Guntur',
    'Visakhapatnam',
    'Bengaluru',
    'Mumbai',
    'Chennai',
    'Delhi NCR',
  ];

  return (
    <footer
      style={{
        backgroundColor: '#181818',
        borderTop: '1px solid var(--border)',
        paddingTop: '3.5rem',
        paddingBottom: '2.5rem',
        color: 'var(--muted-foreground)',
      }}
    >
      <div className="container">
        {/* Trust Badges (Rule B1: No hyphens in copy) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            paddingBottom: '2.25rem',
            marginBottom: '2.5rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          {[
            {
              icon: <ShieldCheck size={20} />,
              bg: 'var(--primary-light)',
              color: 'var(--primary)',
              title: '256 Bit Encrypted Checkout',
              sub: 'Protected with PCI DSS and JWT Gateway verification',
            },
            {
              icon: <Sparkles size={20} />,
              bg: 'var(--success-bg)',
              color: 'var(--success)',
              title: 'Pessimistic Seat Locking',
              sub: 'Zero double booking guarantee on live maps',
            },
            {
              icon: <CreditCard size={20} />,
              bg: 'var(--accent-gold-bg)',
              color: 'var(--accent-brass-text)',
              title: 'Instant UPI and Card Settlement',
              sub: 'UPI, RuPay, NetBanking, and credit cards',
            },
            {
              icon: <Phone size={19} />,
              bg: 'var(--info-bg)',
              color: 'var(--info)',
              title: 'Box Office Concierge',
              sub: '1800 8746 2463 toll free support',
            },
          ].map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: item.bg,
                  color: item.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </div>
              <div>
                <div style={{ color: 'var(--foreground)', fontWeight: 600, fontSize: 'var(--text-sm)' }}>{item.title}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)' }}>{item.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Columns */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2.25rem',
            marginBottom: '2.5rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Film size={17} color="#000000" strokeWidth={2.4} />
              </div>
              <span className="font-display" style={{ fontSize: 'var(--text-xl)', color: 'var(--foreground)' }}>
                Trio <span style={{ color: 'var(--primary)' }}>Cinemas</span>
              </span>
            </div>
            <p className="body-5" style={{ color: 'var(--muted-foreground)', lineHeight: 1.6, marginBottom: '0.75rem' }}>
              Commercial multiplex platform engineered on Spring Cloud microservices, Netflix Eureka discovery, and PostgreSQL row level locking for zero double booking.
            </p>
            <div className="caption-2" style={{ color: 'var(--muted-foreground)' }}>
              Commercial Ticketing Platform • Multi Theater Operations
            </div>
          </div>

          <div>
            <h4 className="title-3" style={{ color: 'var(--foreground)', marginBottom: '0.9rem' }}>
              Explore platform
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: 'var(--text-sm)' }}>
              <li>
                <a href="#movies" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>
                  Now showing and coming soon
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate('cinemas')}
                  style={{ background: 'none', border: 'none', padding: 0, color: 'var(--muted-foreground)', fontSize: 'var(--text-sm)', cursor: 'pointer' }}
                >
                  Trio theater locations
                </button>
              </li>
              <li>
                <a href="#membership" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>
                  Trio Pass membership
                </a>
              </li>
              <li>
                <a href="#offers" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>
                  Bank and card promotions
                </a>
              </li>
              <li>
                <a href="#faq" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>
                  Help desk and questions
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="title-3" style={{ color: 'var(--foreground)', marginBottom: '0.9rem' }}>
              Flagship multiplexes
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: 'var(--text-sm)' }}>
              <li>Trio Cinemas Hyderabad • Gachibowli</li>
              <li>Trio Cinemas Vijayawada • MG Road</li>
              <li>Trio Cinemas Guntur • Lakshmipuram</li>
              <li>Trio Cinemas Visakhapatnam • Beach Road</li>
              <li>Trio Cinemas Bengaluru • Koramangala</li>
              <li>Trio Cinemas Mumbai • Lower Parel</li>
            </ul>
          </div>

          <div>
            <h4 className="title-3" style={{ color: 'var(--foreground)', marginBottom: '0.6rem' }}>
              Premiere alerts
            </h4>
            <p className="body-6" style={{ color: 'var(--muted-foreground)', marginBottom: '0.9rem', lineHeight: 1.5 }}>
              Receive instant notifications when advance bookings open for IMAX, 4DX, and Dolby Atmos shows.
            </p>
            {subscribed ? (
              <div style={{ color: 'var(--success)', fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                ✓ Subscribed! You will receive premiere alerts.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                <input
                  type="email"
                  required
                  aria-label="Email for premiere alerts"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  style={{ flex: 1, minWidth: 0 }}
                />
                <button type="submit" aria-label="Subscribe" className="btn btn-primary" style={{ padding: '8px 12px', flexShrink: 0 }}>
                  <Send size={15} />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* City Quick Switch */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '1.5rem',
            marginBottom: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.45rem 0.9rem',
            fontSize: 'var(--text-xs)',
          }}
        >
          <span style={{ fontWeight: 600, color: 'var(--foreground)' }}>Cities:</span>
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                onSelectCity(city);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--muted-foreground)',
                fontSize: 'var(--text-xs)',
                padding: '2px 0',
                cursor: 'pointer',
              }}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Bottom Copyright & Legal Links (B10 requirement) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            fontSize: 'var(--text-xs)',
            borderTop: '1px solid var(--border)',
            paddingTop: '1.25rem',
          }}
        >
          <div>© {new Date().getFullYear()} Trio Cinemas Entertainment Private Limited. All rights reserved.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: 0,
                }}
              >
                <Sparkles size={13} /> Replay Studio Intro
              </button>
            )}
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              style={{ background: 'none', border: 'none', color: 'var(--muted-foreground)', cursor: 'pointer', fontSize: 'var(--text-xs)' }}
            >
              Terms of admission
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              style={{ background: 'none', border: 'none', color: 'var(--muted-foreground)', cursor: 'pointer', fontSize: 'var(--text-xs)' }}
            >
              Privacy policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('refund')}
              style={{ background: 'none', border: 'none', color: 'var(--muted-foreground)', cursor: 'pointer', fontSize: 'var(--text-xs)' }}
            >
              Cancellation and refunds
            </button>
          </div>
        </div>
      </div>

      {/* Legal Modal (B10) */}
      {legalModal && (
        <div className="modal-overlay" onClick={() => setLegalModal(null)} style={{ zIndex: 1200 }}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '640px', padding: '1.5rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h3 className="title-1">
                {legalModal === 'terms' && 'Terms of admission'}
                {legalModal === 'privacy' && 'Privacy policy'}
                {legalModal === 'refund' && 'Cancellation and refund guarantee'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="btn btn-secondary"
                style={{ padding: '6px' }}
              >
                <X size={16} />
              </button>
            </div>
            <div className="body-4" style={{ color: 'var(--muted-foreground)', lineHeight: 1.6, maxHeight: '60vh', overflowY: 'auto' }}>
              {legalModal === 'terms' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <p>Admission is governed by the state multiplex regulations. Digital QR passes must be presented at auditorium turnstiles for scanning.</p>
                  <p>Patrons are requested to arrive at least 15 minutes before showtime. Outside food and beverages are not permitted inside screen auditoriums.</p>
                  <p>Children aged 3 years and older require an individual ticket. Please check age certification (A / UA) before confirming reservations.</p>
                </div>
              )}
              {legalModal === 'privacy' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <p>Trio Cinemas values your privacy. We process personal information solely for booking execution, digital ticket issuance, and customer support.</p>
                  <p>Your payment credentials are processed securely using PCI DSS compliant gateways. We never store credit card numbers or UPI PINs on our servers.</p>
                  <p>You can manage and request deletion of your account preferences at any time through the customer account portal.</p>
                </div>
              )}
              {legalModal === 'refund' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <p><strong>100% money back risk reversal:</strong> Eligible confirmed bookings can be cancelled with one click from Booking History up to 2 hours prior to showtime.</p>
                  <p>Refunds are initiated immediately and credited to the original payment source within 2 to 4 business days.</p>
                  <p>Seats are immediately released back to live inventory for other moviegoers upon cancellation confirmation.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
