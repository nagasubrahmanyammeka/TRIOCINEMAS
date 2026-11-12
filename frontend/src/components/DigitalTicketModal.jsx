import React from 'react';
import { X, CheckCircle2, Printer, Ticket, Calendar, Clock, MapPin, Download } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function DigitalTicketModal({ booking, onClose, onOpenMyBookings }) {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const bookingRef = booking.bookingReference || `TRIO-${Math.floor(100000 + Math.random() * 900000)}`;
  const qrValue = `https://triocinemas.in/m-ticket?ref=${bookingRef}&id=${booking.id}`;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1000, overflowY: 'auto', padding: '1.5rem 1rem' }}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '560px',
          width: '100%',
          padding: '2rem',
          backgroundColor: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-xl)',
          textAlign: 'center',
          margin: 'auto',
          position: 'relative'
        }}
      >
        {/* Close Button */}
        <button 
          onClick={onClose} 
          aria-label="Close Digital Ticket"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'var(--muted)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xs)',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--foreground)',
            cursor: 'pointer'
          }}
        >
          <X size={18} />
        </button>

        {/* Success Icon */}
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'var(--success-bg)',
          color: 'var(--success)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 0.75rem',
          border: '1px solid rgba(16, 185, 129, 0.3)'
        }}>
          <CheckCircle2 size={32} />
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', letterSpacing: '0.03em', color: 'var(--foreground)' }}>
          BOOKING CONFIRMED!
        </h2>
        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          Your digital M-Ticket is confirmed and synchronized to your account.
        </p>

        {/* Digital M-Ticket Pass Card */}
        <div style={{
          background: 'var(--background)',
          borderRadius: 'var(--radius-sm)',
          padding: '1.5rem',
          textAlign: 'left',
          position: 'relative',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '1.5rem',
          color: 'var(--foreground)',
          border: '1px solid var(--border)'
        }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px dashed var(--border)', paddingBottom: '0.9rem', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.68rem', color: 'var(--primary)', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                TRIO CINEMAS M-TICKET PASS
              </span>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', letterSpacing: '0.03em', color: 'var(--foreground)', marginTop: '0.15rem' }}>
                {booking.movieTitle || 'Blockbuster Premiere'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
                UA 16+ &bull; 2D &bull; Dolby Atmos
              </div>
            </div>

            <div style={{
              background: 'var(--primary-light)',
              border: '1px solid var(--primary)',
              borderRadius: 'var(--radius-xs)',
              padding: '0.3rem 0.6rem',
              color: 'var(--primary)',
              fontSize: '0.8rem',
              fontWeight: 800
            }}>
              {bookingRef}
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', fontSize: '0.82rem', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ color: 'var(--muted-foreground)' }}>Multiplex &amp; Screen</div>
              <div style={{ fontWeight: 700, color: 'var(--foreground)' }}>{booking.cinemaName || 'AMB Cinemas: Gachibowli'}</div>
              <div style={{ color: 'var(--muted-foreground)', fontSize: '0.75rem' }}>Screen 1 &bull; 4K Laser Projection</div>
            </div>

            <div>
              <div style={{ color: 'var(--muted-foreground)' }}>Allocated Seats</div>
              <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.05rem' }}>
                {booking.items?.map(i => `${i.seatRow}${i.seatNumber}`).join(', ') || 'Selected Seats'}
              </div>
            </div>

            <div>
              <div style={{ color: 'var(--muted-foreground)' }}>Customer Account</div>
              <div style={{ color: 'var(--foreground)', fontWeight: 500 }}>{booking.userEmail}</div>
            </div>

            <div>
              <div style={{ color: 'var(--muted-foreground)' }}>Total Amount Paid</div>
              <div style={{ fontWeight: 800, color: 'var(--success)', fontSize: '1rem' }}>
                ₹{Number(booking.finalAmount || 0).toFixed(2)} (Paid)
              </div>
            </div>
          </div>

          {/* QR Code Section */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '0.85rem',
            backgroundColor: 'var(--card)',
            borderRadius: 'var(--radius-xs)',
            border: '1px solid var(--border)'
          }}>
            <div style={{ backgroundColor: '#ffffff', padding: '0.4rem', borderRadius: '4px', display: 'flex' }}>
              <QRCodeSVG value={qrValue} size={64} level="M" />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--foreground)' }}>
                Gate &amp; Turnstile Entry Pass
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)', marginTop: '0.2rem', lineHeight: 1.4 }}>
                Scan this QR at the cinema gate turnstile for instant paperless admission.
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-primary"
            onClick={handlePrint}
            style={{ padding: '0.65rem 1.4rem', fontSize: '0.85rem', gap: '0.4rem' }}
          >
            <Printer size={16} />
            Print / Save PDF
          </button>

          <button 
            className="btn btn-secondary"
            onClick={() => {
              onClose();
              if (onOpenMyBookings) onOpenMyBookings();
            }}
            style={{ padding: '0.65rem 1.4rem', fontSize: '0.85rem' }}
          >
            View in My Bookings
          </button>
        </div>
      </div>
    </div>
  );
}
