/**
 * Supabase Auth Security Best Practices & Service Examples
 * 
 * This service demonstrates common security patterns for Supabase Auth.
 */

import { supabase } from '../supabaseClient';

/**
 * 1. EMAIL VERIFICATION FLOW
 * 
 * Flow: 
 * - User signs up.
 * - Supabase sends email with confirmation link.
 * - Redirected back to the app.
 */
export const signUpWithEmailVerification = async (email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) throw error;
  return data;
};

/**
 * 2. PASSWORD RESET FLOW
 * 
 * Step 1: Send reset email.
 * Step 2: User clicks link, enters new password on the update page.
 */
export const requestPasswordReset = async (email) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/update-password`,
  });
  if (error) throw error;
};

export const updatePassword = async (newPassword) => {
  const { error } = await supabase.auth.updateUser({
    password: newPassword
  });
  if (error) throw error;
};

/**
 * 3. RATE LIMITING (Client-side helper)
 * 
 * NOTE: True rate limiting must be done on the server (Supabase Dashboard > Auth > Settings).
 * This is a debounced helper to prevent accidental multiple clicks in UI.
 */
let lastAttempt = 0;
export const loginRateLimitCheck = () => {
  const now = Date.now();
  if (now - lastAttempt < 2000) { // 2 second throttle
    throw new Error('Too many attempts. Please wait.');
  }
  lastAttempt = now;
};

/**
 * 4. PROTECTING API ROUTES (Middleware Pattern)
 * 
 * Use this in your API routes or protected views.
 */
export const getAuthenticatedSession = async () => {
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error || !session) {
    throw new Error('Unauthorized: No valid session found');
  }

  // Security check: Ensure email is verified if required
  if (!session.user.email_confirmed_at) {
    throw new Error('Email not verified. Please check your inbox.');
  }

  return session;
};

/**
 * 5. SECURE JWT HANDLING
 * 
 * By default, Supabase uses localStorage. For SSR or higher security, 
 * use onAuthStateChanged to sync with a secure cookie or server state.
 */
export const setupAuthListener = (onAuthChange) => {
  return supabase.auth.onAuthStateChanged((event, session) => {
    if (event === 'SIGNED_IN') {
      console.log('User signed in securely:', session.user.id);
    }
    if (event === 'SIGNED_OUT') {
      // Clear persistent sensitive states
      localStorage.removeItem('user-data-cache');
    }
    onAuthChange(session);
  });
};
