import React, { useState } from 'react';
import { TrendingUp, Mail, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { login } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { setAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = (): string => {
    if (!email.trim()) return 'Please enter your email address';
    if (!EMAIL_REGEX.test(email.trim())) return 'Please enter a valid email address';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setError('');
    setLoading(true);
    try {
      const data = await login(email.trim().toLowerCase());
      setSuccess(true);
      setTimeout(() => { setAuth(data.token, data.user); }, 400);
    } catch (err: any) {
      const msg = err?.response?.data?.message ??
        (err?.code === 'ERR_NETWORK' ? 'Cannot reach server. Is the backend running?' : 'Login failed. Please try again.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const hasError = !!error;
  const emailIsValid = EMAIL_REGEX.test(email.trim());

  return (
    <div className="min-h-screen bg-surface-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
        <div className="absolute -top-48 -right-48 w-[500px] h-[500px] bg-brand-500/8 rounded-full blur-[80px]" />
        <div className="absolute -bottom-48 -left-48 w-[500px] h-[500px] bg-purple-600/8 rounded-full blur-[80px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-brand-500/4 rounded-full blur-[60px]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: 'linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative w-full max-w-[420px] animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 mb-5 shadow-lg shadow-brand-500/30">
            <TrendingUp size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">StockPulse</h1>
          <p className="text-slate-400 text-sm mt-1.5">Real-Time Trading Dashboard</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-2xl rounded-2xl border border-slate-700/40 p-8 shadow-[0_8px_48px_rgba(0,0,0,0.5)]">
          <h2 className="text-xl font-semibold text-white mb-1">Welcome</h2>
          <p className="text-slate-400 text-sm mb-7">Enter your email to access your dashboard</p>

          <form id="login-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email-input" className="block text-sm font-medium text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                    hasError ? 'text-red-400' : emailIsValid && email ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                />
                <input
                  id="email-input"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
                  placeholder="you@example.com"
                  disabled={loading || success}
                  autoComplete="email"
                  autoFocus
                  className={[
                    'w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-slate-600 text-sm',
                    'bg-slate-900/70 border transition-all duration-200 outline-none disabled:opacity-50',
                    hasError
                      ? 'border-red-500/60 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                      : 'border-slate-700/60 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15',
                  ].join(' ')}
                />
              </div>

              {error && (
                <div className="flex items-center gap-1.5 mt-2 text-red-400 text-xs animate-slide-in">
                  <AlertCircle size={12} />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <button
              id="login-button"
              type="submit"
              disabled={loading || !email.trim() || success}
              className={[
                'w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl',
                'font-semibold text-sm transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-brand-500/40',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                success
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-lg shadow-brand-500/20 hover:shadow-brand-500/35 active:scale-[0.98]',
              ].join(' ')}
            >
              {success ? (
                <><CheckCircle size={16} />Redirecting...</>
              ) : loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>Access Dashboard<ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="text-center text-slate-600 text-xs mt-6">
            No password required &middot; Account created on first login
          </p>
        </div>

        <p className="text-center text-slate-700 text-xs mt-4">
          Try: alice@demo.com · bob@demo.com · charlie@demo.com
        </p>
      </div>
    </div>
  );
}
