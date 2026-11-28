import React from 'react';
import { X, CheckCircle2, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';

export default function DigitalTicketModal({ booking, onClose, onOpenMyBookings }) {
  const { user } = useAuth();
  if (!booking) return null;

  const bookingRef = booking.bookingReference || `TRIO-${Math.floor(100000 + Math.random() * 900000)}`;
  const qrValue = `https://triocinemas.in/m-ticket?ref=${bookingRef}&id=${booking.id || 1}`;
  const customerEmail = booking.userEmail || booking.customerEmail || user?.email || 'customer@triocinemas.com';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '540px', padding: '1.75rem', textAlign: 'center' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Digital Ticket"
          className="btn btn-secondary"
          style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.4rem' }}
        >
          <X size={18} />
        </button>

        <div
          style={{
            width: '52px',
            height: '52px',
            borderRadius: '50%',
            background: 'var(--success-bg)',
            color: 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 0.75rem',
            border: '1px solid rgba(22, 163, 74, 0.35)',
          }}
        >
          <CheckCircle2 size={28} />
        </div>

        <h2 className="font-display" style={{ fontSize: '1.9rem', color: 'var(--foreground)' }}>
          BOOKING CONFIRMED!
        </h2>
        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.84rem', marginBottom: '1.25rem' }}>
          Your Trio Cinemas M-Ticket pass is ready for contactless turnstile entry.
        </p>

        {/* M-Ticket Pass */}
        <div
          style={{
            background: 'var(--background)',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem',
            textAlign: 'left',
            border: '1px solid var(--border-strong)',
            marginBottom: '1.25rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '0.65rem',
              borderBottom: '1px dashed var(--border-strong)',
              paddingBottom: '0.85rem',
              marginBottom: '0.95rem',
            }}
          >
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                TRIO CINEMAS M-TICKET PASS
              </span>
              <div className="font-display" style={{ fontSize: '1.55rem', color: 'var(--foreground)', marginTop: '0.15rem' }}>
                {booking.movieTitle || 'Blockbuster Premiere'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
                UA 16+ &bull; {booking.screenName || 'Screen 1 • 4K Laser'}
              </div>
            </div>

            <span className="badge badge-primary font-mono">{bookingRef}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.85rem', fontSize: '0.82rem', marginBottom: '1.1rem' }}>
            <div>
              <div style={{ color: 'var(--muted-foreground)' }}>Multiplex &amp; Screen</div>
              <div style={{ fontWeight: 700, color: 'var(--foreground)' }}>{booking.cinemaName || 'Trio Cinemas Hyderabad'}</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted-foreground)' }}>Allocated Seats</div>
              <div style={{ fontWeight: 800, color: 'var(--primary-text)', fontSize: '1rem' }}>
                {booking.items?.map((i) => `${i.seatRow}${i.seatNumber}`).join(', ') || booking.seatNumbers || 'Confirmed'}
              </div>
            </div>
            <div>
              <div style={{ color: 'var(--muted-foreground)' }}>Customer Account</div>
              <div style={{ fontWeight: 600, color: 'var(--foreground)', wordBreak: 'break-all' }}>{customerEmail}</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted-foreground)' }}>Total Amount Paid</div>
              <div className="font-mono" style={{ fontWeight: 700, color: 'var(--success)', fontSize: '0.98rem' }}>
                ₹{Number(booking.finalAmount || 0).toFixed(2)} (Paid)
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '0.85rem',
              backgroundColor: 'var(--card)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ backgroundColor: '#ffffff', padding: '0.35rem', borderRadius: '4px', display: 'flex', flexShrink: 0 }}>
              <QRCodeSVG value={qrValue} size={68} level="M" />
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', lineHeight: 1.45 }}>
              <div style={{ fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.15rem' }}>
                Instant Paperless Entry
              </div>
              Scan this QR pass at the Trio Cinemas auditorium entrance 15 minutes before showtime.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" onClick={() => window.print()} className="btn btn-secondary">
            <Printer size={15} /> Print / Save PDF
          </button>
          {onOpenMyBookings && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMyBookings();
              }}
              className="btn btn-primary"
            >
              View Booking History
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
