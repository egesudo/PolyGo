import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Star } from 'lucide-react';
import { supabase, signInWithGoogle } from '../supabaseClient';
import { validateAuthForm } from '../lib/validation';
import { isGuest } from '../lib/session';
import { View } from '../types';

export default function AuthView({ navigate }: { navigate: (v: View) => void }) {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'signin' | 'signup'>(searchParams.get('mode') === 'signup' ? 'signup' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const modeParam = searchParams.get('mode');
  useEffect(() => {
    if (modeParam === 'signup' || modeParam === 'signin') setMode(modeParam);
  }, [modeParam]);
  const routerNavigate = useNavigate();
  const rawNext = searchParams.get('next');
  const next = rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : null;

  const goNext = () => (next ? routerNavigate(next, { replace: true }) : navigate('dashboard'));

  const handleGoogleLogin = async () => {
    setError(null);
    setIsRedirecting(true);
    try {
      await signInWithGoogle(next ?? undefined);
      // The browser now leaves for Google; nothing else to do here.
    } catch (err: any) {
      setError(err.message || "Failed to start Google login");
      setIsRedirecting(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim();
    const problem = validateAuthForm(mode, cleanEmail, password);
    if (problem) {
      setError(problem);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const { data: current } = await supabase.auth.getSession();
        if (current.session && isGuest(current.session)) {
          // Upgrade the guest account in place so its progress is kept.
          const { error: updateError } = await supabase.auth.updateUser({
            email: cleanEmail,
            password,
            data: { full_name: fullName },
          });
          if (updateError) throw updateError;
          setSuccessMessage("Almost there! Check your inbox to confirm your email — your progress is saved.");
          return;
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { full_name: fullName } },
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          goNext();
        } else {
          setMode('signin');
          setPassword('');
          setSuccessMessage("Your account has been created! Check your inbox to confirm your email, then log in.");
        }
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        
        if (signInError) {
          if (signInError.message.includes('Invalid login credentials')) {
            throw new Error("Invalid email or password. If you don't have an account, please sign up first.");
          }
          throw signInError;
        }
        
        if (data.session) {
          goNext();
        } else {
          setError("Session could not be established. Please check your credentials.");
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-[calc(100vh-80px)] flex relative"
    >
      <AnimatePresence>
        {isRedirecting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-white/90 backdrop-blur-md flex items-center justify-center p-8 text-center"
          >
            <div className="space-y-6 max-w-sm">
              <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900 leading-none">Taking you to Google…</h3>
                <p className="text-sm text-slate-500 font-medium italic">You'll come right back to PolyGo after signing in.</p>
              </div>
              <button 
                onClick={() => setIsRedirecting(false)}
                className="text-xs font-bold text-primary hover:underline"
              >
                Cancel and return
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center p-20">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#2563eb_0%,transparent_50%)]"></div>
          <div className="grid grid-cols-8 gap-4 p-8">
            {Array.from({ length: 32 }).map((_, i) => (
              <div key={i} className="aspect-square bg-white/5 rounded-lg"></div>
            ))}
          </div>
        </div>
        
        <div className="relative z-10 space-y-8 max-w-md">
          <div className="space-y-4">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-500/20">
              <Zap size={32} fill="currentColor" />
            </div>
            <h2 className="text-5xl font-black text-white leading-tight">Master any language with AI precision.</h2>
            <p className="text-slate-400 text-lg font-medium">Join the world's most advanced professional language learning platform.</p>
          </div>
          
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[32px] space-y-6">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map(i => (
                <img key={i} src={`https://images.unsplash.com/photo-${1500000000000 + i}?q=80&w=100&h=100&auto=format&fit=crop`} className="w-12 h-12 rounded-full border-4 border-slate-900 object-cover" />
              ))}
              <div className="w-12 h-12 rounded-full border-4 border-slate-900 bg-primary flex items-center justify-center text-white text-xs font-bold">+12k</div>
            </div>
            <p className="text-sm font-bold text-white">"PolyGo helped me master German for my engineering role in just 3 months. Highly recommended!"</p>
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
              <Star size={12} fill="currentColor" />
              Verified Success Story
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-8 sm:p-20">
        <div className="w-full max-w-md space-y-10">
          <div className="text-center lg:text-left space-y-2">
            <h1 className="text-3xl font-extrabold text-slate-900">
              {mode === 'signin' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-slate-500">
              {mode === 'signin' ? "Don't have an account?" : "Already have an account?"}{' '}
              <button 
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin');
                setError(null);
                setSuccessMessage(null);
              }}
              className="text-primary font-bold hover:underline"
            >
              {mode === 'signin' ? 'Sign up' : 'Log in'}
            </button>
            </p>
          </div>

          <div className="space-y-4">
            <button 
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 transition-all active:scale-[0.98]"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
            <div className="flex items-center gap-4 text-slate-300">
              <div className="flex-grow h-px bg-slate-100"></div>
              <span className="text-xs font-bold uppercase tracking-widest">or email</span>
              <div className="flex-grow h-px bg-slate-100"></div>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleAuth}>
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-medium">
                {error}
              </div>
            )}
            {successMessage && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-600 text-sm font-medium">
                {successMessage}
              </div>
            )}
            {mode === 'signup' && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Full Name</label>
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-blue-50 outline-none transition-all font-medium"
                />
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Email Address</label>
              <input 
                type="email" 
                placeholder="name@company.com" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-blue-50 outline-none transition-all font-medium"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm font-bold text-slate-700">Password</label>
                {mode === 'signin' && <button type="button" className="text-xs font-bold text-primary hover:underline">Forgot password?</button>}
              </div>
              <input 
                type="password" 
                placeholder="••••••••" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-blue-50 outline-none transition-all font-medium"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white py-4 rounded-xl font-black text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : (mode === 'signin' ? 'Sign In' : 'Create Account')}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 leading-relaxed">
            By continuing, you agree to PolyGo's <button className="underline">Terms of Service</button> and <button className="underline">Privacy Policy</button>.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
