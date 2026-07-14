import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User, Sparkles, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  onLoginSuccess: (user: any) => void;
}

export default function AuthModal({ isOpen, onClose, initialMode = 'login', onLoginSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'verify'>(initialMode);
  
  // Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  
  // Statuses
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleReset = () => {
    setError('');
    setSuccess('');
    setName('');
    setEmail('');
    setPassword('');
    setVerificationCode('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please input your email and password.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setError(data.error || 'Authentication failed. Review parameters.');
      }
    } catch (err) {
      setError('A connection failure occurred. Please review backend activity.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('All parameters name, email, and password are required.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('Account created successfully! We have generated a verification token. Please proceed.');
        // Auto sign in for demo convenience, but transition to verification screen for high-fidelity simulation
        setTimeout(() => {
          setMode('verify');
          setSuccess('');
        }, 1500);
      } else {
        setError(data.error || 'Registration failed. Try again.');
      }
    } catch (err) {
      setError('A network failure prevented registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please input your registered email.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess('Success: Simulated recovery token generated in log stream.');
        setEmail('');
      } else {
        setError(data.error || 'Password recovery failed.');
      }
    } catch (err) {
      setError('Network connection failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode) {
      setError('Please input the 6-digit confirmation code.');
      return;
    }
    setLoading(true);
    setError('');
    
    // Simulate verification
    setTimeout(() => {
      setLoading(false);
      setSuccess('Account email successfully verified! Welcome to Pro SaaS.');
      setTimeout(async () => {
        // Auto-login after verification using registered email + password
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
          });
          const data = await res.json();
          if (res.ok) {
            onLoginSuccess(data.user);
            onClose();
          }
        } catch (err) {
          setMode('login');
        }
      }, 1500);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative w-full max-w-md bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.6)] z-10">
        {/* Glowing visual top */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600" />
        
        <button 
          onClick={onClose} 
          className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-400 mb-3 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
            </div>
            
            <h3 className="font-display font-extrabold text-2xl text-white">
              {mode === 'login' && 'Welcome Back'}
              {mode === 'register' && 'Create Premium Account'}
              {mode === 'forgot' && 'Reset Secure Password'}
              {mode === 'verify' && 'Verify Your Email'}
            </h3>
            <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
              {mode === 'login' && 'Unlock executive-grade ATS resumes and Gemini features.'}
              {mode === 'register' && 'Initiate your professional portfolio building journey.'}
              {mode === 'forgot' && 'We will simulate generating a recovery token.'}
              {mode === 'verify' && 'A simulation code was generated to complete verification.'}
            </p>
          </div>

          {/* Error and Success Notifications */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-2xl text-xs mb-5"
              >
                <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-start gap-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-2xl text-xs mb-5"
              >
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
                <span>{success}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form Content */}
          <form className="flex flex-col gap-4">
            {mode === 'register' && (
              <div>
                <label className="block text-slate-400 text-[10px] font-mono uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="text"
                    required
                    placeholder="E.g. Haseeb Ahmad"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3 pl-11 pr-4 text-xs text-white outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <div>
                <label className="block text-slate-400 text-[10px] font-mono uppercase tracking-wider mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="email"
                    required
                    placeholder="haseeb@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3 pl-11 pr-4 text-xs text-white outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register') && (
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-slate-400 text-[10px] font-mono uppercase tracking-wider">Password</label>
                  {mode === 'login' && (
                    <button 
                      type="button" 
                      onClick={() => { handleReset(); setMode('forgot'); }}
                      className="text-[10px] text-amber-400 hover:underline"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3 pl-11 pr-4 text-xs text-white outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {mode === 'verify' && (
              <div>
                <label className="block text-slate-400 text-[10px] font-mono uppercase tracking-wider mb-1.5">Verification Code (6-Digits)</label>
                <input 
                  type="text"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3.5 px-4 text-center font-mono text-lg tracking-widest text-white outline-none transition-all"
                />
              </div>
            )}

            {mode === 'login' && (
              <button 
                type="submit"
                onClick={handleLogin}
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-[0_4px_15px_rgba(245,158,11,0.25)] mt-2 disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
            )}

            {mode === 'register' && (
              <button 
                type="submit"
                onClick={handleRegister}
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-[0_4px_15px_rgba(245,158,11,0.25)] mt-2 disabled:opacity-50"
              >
                {loading ? 'Registering Account...' : 'Create Account'}
              </button>
            )}

            {mode === 'forgot' && (
              <button 
                type="submit"
                onClick={handleForgot}
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-[0_4px_15px_rgba(245,158,11,0.25)] mt-2 disabled:opacity-50"
              >
                {loading ? 'Verifying Account...' : 'Generate Password Reset'}
              </button>
            )}

            {mode === 'verify' && (
              <button 
                type="submit"
                onClick={handleVerify}
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-[0_4px_15px_rgba(245,158,11,0.25)] mt-2 disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify Email Address'}
              </button>
            )}
          </form>

          {/* Footer controls */}
          <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs">
            {mode === 'login' && (
              <p className="text-slate-400">
                Don't have an account?{' '}
                <button onClick={() => { handleReset(); setMode('register'); }} className="text-amber-400 hover:underline">
                  Create free account
                </button>
              </p>
            )}

            {mode === 'register' && (
              <p className="text-slate-400">
                Already registered?{' '}
                <button onClick={() => { handleReset(); setMode('login'); }} className="text-amber-400 hover:underline">
                  Sign in
                </button>
              </p>
            )}

            {(mode === 'forgot' || mode === 'verify') && (
              <button onClick={() => { handleReset(); setMode('login'); }} className="text-amber-400 hover:underline">
                Return to Login Page
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
