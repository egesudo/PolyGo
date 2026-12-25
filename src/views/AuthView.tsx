import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Check } from 'lucide-react';
import PolyCompanion from '../components/PolyCompanion';
import { Button, Card, Field } from '../ui';
import { supabase, signInWithGoogle } from '../supabaseClient';
import { validateAuthForm } from '../lib/validation';
import { isGuest } from '../lib/session';
import { View } from '../types';

type AuthViewProps = {
  navigate: (v: View) => void;
  onOpenLegal: (type: 'tos' | 'privacy') => void;
};

export default function AuthView({ navigate, onOpenLegal }: AuthViewProps) {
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

  const switchMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setError(null);
    setSuccessMessage(null);
  };

  if (isRedirecting) {
    return (
      <div className="grid min-h-[calc(100vh-80px)] place-items-center p-8 text-center">
        <div className="max-w-sm space-y-6" role="status">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-[5px] border-ink border-t-sun" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Taking you to Google…</h1>
            <p className="text-muted">You'll come right back to PolyGo after signing in.</p>
          </div>
          <Button variant="ghost" onClick={() => setIsRedirecting(false)}>
            Cancel and return
          </Button>
        </div>
      </div>
    );
  }

  const signup = mode === 'signup';

  return (
    <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
      <Card tone="sun" className="hidden flex-col gap-6 p-10 lg:flex">
        <div className="flex justify-center" aria-hidden="true">
          <PolyCompanion view="auth" level={3} xp={0} position="relative" />
        </div>
        <h2 className="text-4xl font-bold leading-tight">Keep your streak. Keep your Poly.</h2>
        <ul className="space-y-3 text-lg">
          {['Save your XP, level and streak', '60 AI turns a day instead of 10', 'Pick up on any device'].map((t) => (
            <li key={t} className="flex gap-3">
              <Check className="mt-1 h-5 w-5 shrink-0" strokeWidth={3} aria-hidden="true" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mx-auto w-full max-w-md space-y-7 p-6 sm:p-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">{signup ? 'Create your free account' : 'Welcome back'}</h1>
          <p className="text-muted">
            {signup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button type="button" onClick={switchMode} className="font-bold text-sky underline-offset-4 hover:underline">
              {signup ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </div>

        <Button variant="secondary" className="w-full" onClick={handleGoogleLogin}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </Button>

        <div className="flex items-center gap-4 text-muted" aria-hidden="true">
          <div className="h-0.5 flex-grow bg-ink/15" />
          <span className="font-pixel text-xs uppercase">or email</span>
          <div className="h-0.5 flex-grow bg-ink/15" />
        </div>

        <form className="space-y-5" onSubmit={handleAuth} noValidate>
          {error && (
            <p role="alert" className="rounded-btn border-[3px] border-danger bg-card p-3 text-sm font-bold text-danger">
              {error}
            </p>
          )}
          {successMessage && (
            <p role="status" className="rounded-btn border-[3px] border-ink bg-win-soft p-3 text-sm font-medium">
              {successMessage}
            </p>
          )}
          {signup && (
            <Field
              id="auth-name"
              label="Name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          )}
          <Field
            id="auth-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            id="auth-password"
            label="Password"
            type="password"
            autoComplete={signup ? 'new-password' : 'current-password'}
            hint={signup ? 'At least 6 characters.' : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            {signup ? 'Create account' : 'Log in'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          By continuing, you agree to PolyGo's{' '}
          <button type="button" className="underline" onClick={() => onOpenLegal('tos')}>Terms</button> and{' '}
          <button type="button" className="underline" onClick={() => onOpenLegal('privacy')}>Privacy Policy</button>.
        </p>
      </Card>
    </div>
  );
}
