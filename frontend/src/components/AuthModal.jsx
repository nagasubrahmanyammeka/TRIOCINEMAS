import React, { useState } from 'react';
import { X, Eye, EyeOff, Lock, Mail, User, Phone, ShieldCheck, Building2, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ initialMode = 'login', onClose, onNavigate }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);

  const { login, register, loading } = useAuth();

  const handleSuccessfulAuth = (userData) => {
    if (userData?.role === 'ADMIN' && onNavigate) {
      onNavigate('admin');
    } else if (userData?.role === 'THEATER_MANAGER' && onNavigate) {
      onNavigate('theater-portal');
    }
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (mode === 'login') {
      const res = await login(email, password);
      if (res.success) handleSuccessfulAuth(res.user);
      else setError(res.message);
    } else {
      const res = await register({ email, password, fullName, phone });
      if (res.success) handleSuccessfulAuth(res.user);
      else setError(res.message);
    }
  };

  const handleQuickDemoLogin = async (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
    const res = await login(demoEmail, demoPass);
    if (res.success) handleSuccessfulAuth(res.user);
    else setError(res.message);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '460px', padding: '1.75rem' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div>
            <h2 className="font-display" style={{ fontSize: '1.85rem', color: 'var(--foreground)' }}>
              {mode === 'login' ? 'WELCOME TO TRIO CINEMAS' : 'CREATE TRIO ACCOUNT'}
            </h2>
            <p style={{ color: 'var(--muted-foreground)', fontSize: '0.84rem', marginTop: '0.15rem' }}>
              {mode === 'login'
                ? 'Sign in with JWT-secured access to reserve seats & manage bookings'
                : 'Experience Movies, Seamlessly across all Trio multiplexes'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Authentication Modal"
            className="btn btn-secondary"
            style={{ padding: '0.4rem', flexShrink: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.35rem',
            padding: '0.25rem',
            backgroundColor: 'var(--muted)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
            marginBottom: '1.25rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            style={{
              padding: '0.5rem',
              borderRadius: 'var(--radius-xs)',
              border: 'none',
              backgroundColor: mode === 'login' ? 'var(--card-elevated)' : 'transparent',
              color: mode === 'login' ? 'var(--foreground)' : 'var(--muted-foreground)',
              fontWeight: 600,
              fontSize: '0.84rem',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            style={{
              padding: '0.5rem',
              borderRadius: 'var(--radius-xs)',
              border: 'none',
              backgroundColor: mode === 'register' ? 'var(--card-elevated)' : 'transparent',
              color: mode === 'register' ? 'var(--foreground)' : 'var(--muted-foreground)',
              fontWeight: 600,
              fontSize: '0.84rem',
            }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div
            style={{
              background: 'var(--error-bg)',
              border: '1px solid rgba(239, 68, 68, 0.45)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem',
              color: '#fca5a5',
              fontSize: '0.83rem',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          {mode === 'register' && (
            <>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={15} color="var(--muted-foreground)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    required
                    placeholder="Ananya Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: '2.4rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>
                  Mobile Number
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={15} color="var(--muted-foreground)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: '2.4rem' }}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} color="var(--muted-foreground)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type="email"
                required
                placeholder="you@triocinemas.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '2.4rem' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', display: 'block', marginBottom: '0.35rem', fontWeight: 600 }}>
              Password {mode === 'register' && <span style={{ fontSize: '0.74rem', opacity: 0.8 }}>(min 6 characters)</span>}
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} color="var(--muted-foreground)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={mode === 'register' ? 6 : undefined}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '2.4rem', paddingRight: '2.5rem' }}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((p) => !p)}
                style={{
                  position: 'absolute',
                  right: '0.65rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--muted-foreground)',
                  display: 'flex',
                  padding: '0.25rem',
                }}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '0.72rem', marginTop: '0.25rem' }}>
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In to Trio Cinemas' : 'Create Account'}
          </button>
        </form>

        {/* Enterprise Demo Role Access */}
        <div style={{ marginTop: '1.35rem', paddingTop: '1.1rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.6rem' }}>
            1-Click Role Access (Demo Sandbox)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('customer@triocinemas.com', 'Customer@123')}
              className="btn btn-secondary"
              style={{ padding: '0.55rem 0.45rem', fontSize: '0.76rem', flexDirection: 'column', gap: '0.25rem' }}
            >
              <Ticket size={14} color="var(--success)" />
              <span>Customer</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('manager@triocinemas.com', 'Manager@123')}
              className="btn btn-secondary"
              style={{ padding: '0.55rem 0.45rem', fontSize: '0.76rem', flexDirection: 'column', gap: '0.25rem' }}
            >
              <Building2 size={14} color="var(--accent-brass-text)" />
              <span>Manager</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('admin@triocinemas.com', 'Admin@123')}
              className="btn btn-secondary"
              style={{ padding: '0.55rem 0.45rem', fontSize: '0.76rem', flexDirection: 'column', gap: '0.25rem' }}
            >
              <ShieldCheck size={14} color="var(--primary)" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
