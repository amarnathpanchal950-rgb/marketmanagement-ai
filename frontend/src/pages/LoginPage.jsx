import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Coffee,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Tilt3DCard from '../components/Tilt3DCard';
import MotionBackground from '../components/MotionBackground';
import PageTransition from '../components/PageTransition';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(
    searchParams.get('mode') === 'signup' ? 'signup' : 'signin'
  ); // 'signin' | 'signup' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { loginWithDemo, signInEmail, signUpEmail, signInGoogle, resetPassword } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleDemo = () => {
    loginWithDemo();
    addToast('Welcome to Chai & Crumb Café demo! Explore every tool freely.', 'success');
    navigate('/app');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'forgot') {
        await resetPassword(email);
        addToast('If an account exists for that email, a reset link is on the way!', 'info');
        setMode('signin');
      } else if (mode === 'signup') {
        await signUpEmail(name, email, password);
        addToast('Account created! Let’s set up your shop profile.', 'success');
        navigate('/app/profile');
      } else {
        await signInEmail(email, password);
        addToast('Welcome back! Ready to grow your business today?', 'success');
        navigate('/app');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please check your details.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      await signInGoogle();
      addToast('Signed in with Google! Welcome to MarketMate AI.', 'success');
      navigate('/app');
    } catch (err) {
      setError(err.message || 'Could not sign in with Google.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageTransition className="min-h-screen relative flex items-center justify-center px-4 py-10 overflow-hidden bg-slate-50 dark:bg-[#070b16]">
      <MotionBackground variant="auth" />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <main id="main-content" className="relative z-10 w-full max-w-md space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-500 dark:text-slate-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <Tilt3DCard maxTilt={4} className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-teal-500 to-violet-500 text-white shadow-md">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="font-heading text-lg font-bold text-slate-900 dark:text-white">
              MarketMate <span className="text-teal-500">AI</span>
            </span>
          </div>

          <h1 className="font-heading text-2xl font-bold text-slate-900 dark:text-white mt-3">
            {mode === 'signup'
              ? 'Create your free account'
              : mode === 'forgot'
              ? 'Reset your password'
              : 'Welcome back, owner!'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {mode === 'forgot'
              ? 'Enter your email and we will send you a friendly reset link.'
              : 'Simple, jargon-free marketing built for local shops and cafés.'}
          </p>

          {/* Instant Demo Account CTA */}
          <button
            type="button"
            onClick={handleDemo}
            className="mt-5 w-full flex items-center justify-center gap-2.5 rounded-xl border border-teal-500/40 bg-teal-500/10 px-4 py-3 text-sm font-semibold text-teal-700 dark:text-teal-300 transition hover:bg-teal-500/20 hover:shadow-teal-glow"
          >
            <Coffee className="h-4 w-4" />
            Try Demo Account (Chai &amp; Crumb Café)
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            <span className="text-xs text-slate-400">or use your email</span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Your Name or Shop Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya's Blossom Boutique"
                    className="input-field pl-10"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@yourshop.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setMode('forgot');
                      }}
                      className="text-xs font-medium text-teal-600 hover:text-teal-500 dark:text-teal-400"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
                  <input
                    id="auth-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="input-field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
                {mode === 'signup' && password.length > 0 && (
                  <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    Password strength:{' '}
                    <strong className={password.length >= 10 ? 'text-emerald-500' : password.length >= 6 ? 'text-teal-500' : 'text-amber-500'}>
                      {password.length >= 10 ? 'Strong' : password.length >= 6 ? 'Good' : 'Too short (min 6)'}
                    </strong>
                  </p>
                )}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy
                ? 'Please wait…'
                : mode === 'signup'
                ? 'Create Free Account'
                : mode === 'forgot'
                ? 'Send Reset Link'
                : 'Sign In'}
            </button>
          </form>

          {mode !== 'forgot' && (
            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy}
              className="mt-3 btn-secondary w-full py-2.5"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Continue with Google
            </button>
          )}

          <div className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            {mode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('signin');
                  }}
                  className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                New to MarketMate AI?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('signup');
                  }}
                  className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                >
                  Create Free Account
                </button>
              </>
            )}
          </div>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Protected with encrypted sessions &amp; strict privacy controls
          </div>
        </Tilt3DCard>
      </main>
    </PageTransition>
  );
}
