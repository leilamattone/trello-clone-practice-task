import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      navigate('/boards');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  function onInputFocus(e) {
    e.target.style.border = '1px solid rgba(99,102,241,0.55)';
    e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.12)';
  }
  function onInputBlur(e) {
    e.target.style.border = '1px solid var(--border-normal)';
    e.target.style.boxShadow = 'none';
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ backgroundColor: 'var(--bg-base)' }}
    >
      {/* Atmospheric glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[520px] h-[520px] rounded-full"
          style={{ background: 'radial-gradient(circle, var(--glow-1) 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(circle, var(--glow-2) 0%, transparent 70%)' }} />
        <div className="dot-grid absolute inset-0 opacity-40" />
      </div>

      <div className="relative w-full max-w-[400px] animate-slide-up">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-9">
          <div
            className="w-10 h-10 rounded-xl grid grid-cols-2 gap-0.5 p-2"
            style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)', boxShadow: '0 0 28px rgba(99,102,241,0.4)' }}
          >
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-sm bg-white/90" />
            ))}
          </div>
          <span className="text-2xl font-bold font-display gradient-text tracking-wide">TaskFlow</span>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-modal)',
          }}
        >
          <div className="text-center mb-8">
            <h1 className="text-xl font-bold font-display mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Welcome back
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Sign in to continue to your workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email"
                className="block text-[10px] font-semibold uppercase tracking-[0.12em] mb-2"
                style={{ color: 'var(--text-muted)' }}>
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full rounded-lg px-4 py-2.5 text-sm outline-none transition-all duration-150"
                style={{
                  background: 'var(--input-bg)',
                  border: '1px solid var(--border-normal)',
                  color: 'var(--text-primary)',
                }}
                onFocus={onInputFocus}
                onBlur={onInputBlur}
              />
            </div>

            <div>
              <label htmlFor="password"
                className="block text-[10px] font-semibold uppercase tracking-[0.12em] mb-2"
                style={{ color: 'var(--text-muted)' }}>
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full rounded-lg px-4 py-2.5 text-sm outline-none transition-all duration-150"
                style={{
                  background: 'var(--input-bg)',
                  border: '1px solid var(--border-normal)',
                  color: 'var(--text-primary)',
                }}
                onFocus={onInputFocus}
                onBlur={onInputBlur}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg font-semibold text-sm text-white mt-1
                disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
                boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.background = 'linear-gradient(135deg, #6366f1, #06b6d4)';
                  e.target.style.boxShadow = '0 6px 28px rgba(99,102,241,0.45)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'linear-gradient(135deg, #4f46e5, #0891b2)';
                e.target.style.boxShadow = '0 4px 20px rgba(99,102,241,0.3)';
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Logging in…
                </span>
              ) : 'Log in'}
            </button>
          </form>

          <p className="text-center text-sm mt-7" style={{ color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
