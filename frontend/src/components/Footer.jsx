import React, { useState } from 'react';
import { Film, Send, Mail, Phone, MapPin, Heart, ShieldCheck, CreditCard, Sparkles } from 'lucide-react';

export default function Footer({ onSelectCity }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const cities = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Delhi-NCR', 'Chennai', 'Vijayawada', 'Visakhapatnam', 'Kolkata', 'Pune', 'Kochi'];

  return (
    <footer style={{
      backgroundColor: 'var(--background)',
      borderTop: '1px solid var(--border)',
      paddingTop: '3.5rem',
      paddingBottom: '2.5rem',
      color: 'var(--muted-foreground)'
    }}>
      <div className="container">
        
        {/* Trust Badges Bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.5rem',
          paddingBottom: '2.5rem',
          marginBottom: '2.5rem',
          borderBottom: '1px solid var(--border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ color: 'var(--foreground)', fontWeight: 700, fontSize: '0.9rem' }}>100% Safe Payments</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>256-Bit SSL Encrypted Gateway</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
              <Sparkles size={22} />
            </div>
            <div>
              <div style={{ color: 'var(--foreground)', fontWeight: 700, fontSize: '0.9rem' }}>Pessimistic Seat Hold</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>Zero Double-Booking Guarantee</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-xs)', backgroundColor: 'var(--accent-gold-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
              <CreditCard size={22} />
            </div>
            <div>
              <div style={{ color: 'var(--foreground)', fontWeight: 700, fontSize: '0.9rem' }}>All Indian Modes</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>UPI, RuPay, Cards &amp; NetBanking</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: 'var(--radius-xs)', backgroundColor: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
              <Phone size={20} />
            </div>
            <div>
              <div style={{ color: 'var(--foreground)', fontWeight: 700, fontSize: '0.9rem' }}>24x7 Customer Care</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>1800-TRIO-CINEMAS (Toll Free)</div>
            </div>
          </div>
        </div>

        {/* Main Footer Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2.5rem',
          marginBottom: '3rem'
        }}>
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-xs)',
                background: 'linear-gradient(135deg, var(--primary), #c25e1a)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px var(--primary-glow)'
              }}>
                <Film size={20} color="var(--primary-foreground)" strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', letterSpacing: '0.04em', color: 'var(--foreground)' }}>
                TRIO <span style={{ color: 'var(--primary)' }}>CINEMAS</span>
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--muted-foreground)', marginBottom: '1.2rem' }}>
              India's high-concurrency cinema ticket booking engine and multiplex discovery platform. Supporting Telugu, Hindi, Tamil, Kannada, Malayalam, and English releases across top multiplex chains.
            </p>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
              Project PS003 &bull; Enterprise Microservices Architecture
            </div>
          </div>

          {/* Languages & Formats */}
          <div>
            <h4 style={{ color: 'var(--foreground)', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
              Movies by Language
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.88rem' }}>
              <li><a href="#movies" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>Telugu Movies</a></li>
              <li><a href="#movies" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>Hindi Movies</a></li>
              <li><a href="#movies" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>Tamil Movies</a></li>
              <li><a href="#movies" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>Kannada Movies</a></li>
              <li><a href="#movies" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>Malayalam Movies</a></li>
              <li><a href="#movies" style={{ color: 'var(--muted-foreground)', textDecoration: 'none' }}>English &amp; Hollywood</a></li>
            </ul>
          </div>

          {/* Multiplex Hubs in India */}
          <div>
            <h4 style={{ color: 'var(--foreground)', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
              Multiplex Chains
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.88rem' }}>
              <li>Hyderabad &bull; AMB Cinemas Gachibowli</li>
              <li>Hyderabad &bull; Prasads Multiplex &amp; IMAX</li>
              <li>Bengaluru &bull; PVR Forum Mall Koramangala</li>
              <li>Mumbai &bull; PVR ICON Phoenix Palladium</li>
              <li>Chennai &bull; SPI Escape Cinemas Express Avenue</li>
              <li>Vijayawada &bull; PVR Ripples Mall</li>
            </ul>
          </div>

          {/* Newsletter Subscription */}
          <div>
            <h4 style={{ color: 'var(--foreground)', fontSize: '1rem', fontWeight: 700, marginBottom: '0.6rem' }}>
              Cinema Insider Newsletter
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted-foreground)', marginBottom: '1rem', lineHeight: 1.5 }}>
              Be the first to know about advance bookings for major Indian festive releases and exclusive multiplex discounts.
            </p>
            {subscribed ? (
              <div style={{ color: 'var(--success)', fontSize: '0.88rem', fontWeight: 600 }}>
                ✓ Subscribed! You will receive premiere alerts.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '0.4rem' }}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.6rem 0.8rem',
                    borderRadius: 'var(--radius-xs)',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--card)',
                    color: 'var(--foreground)',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                  required
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '0.6rem 0.9rem', borderRadius: 'var(--radius-xs)' }}
                >
                  <Send size={15} />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Cities Directory Bar */}
        <div style={{
          padding: '1.25rem 0',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          marginBottom: '2rem'
        }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginBottom: '0.5rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            MOVIES NOW SHOWING IN MAJOR INDIAN CITIES:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', fontSize: '0.82rem' }}>
            {cities.map((city, idx) => (
              <React.Fragment key={city}>
                <span 
                  onClick={() => onSelectCity && onSelectCity(city)}
                  style={{ color: 'var(--muted-foreground)', cursor: 'pointer', transition: 'color var(--transition-fast)' }}
                  onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                  onMouseLeave={(e) => e.target.style.color = 'var(--muted-foreground)'}
                >
                  Movies in {city}
                </span>
                {idx < cities.length - 1 && <span style={{ color: 'var(--border)' }}>|</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.82rem',
          color: 'var(--muted-foreground)'
        }}>
          <div>
            &copy; {new Date().getFullYear()} Trio Cinemas Private Limited. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Darkmatter Theme</span>
            <span>Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
