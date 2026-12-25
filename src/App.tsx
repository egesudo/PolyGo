import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { XpResult } from './lib/xp';
import { supabase, signInWithGoogle } from './supabaseClient';
import { Tutor } from './data';
import PolyCompanion from './components/PolyCompanion';
import CookieConsent from './components/CookieConsent';
import LegalModal from './components/LegalModals';
import { AboutView, ContactView, SecuritySection } from './components/LegalViews';

// Component Imports
import Logo from './components/Logo';
import AuthView from './views/AuthView';
import DashboardView from './views/DashboardView';
import { HomeView } from './views/HomeView';
import { BrowseView } from './views/BrowseView';
import { VocabularyView } from './views/VocabularyView';
import { PricingView } from './views/PricingView';
import { PackagesView } from './views/PackagesView';
import { GiftsView } from './views/GiftsView';
import PracticeTestsView from './views/PracticeTestsView';
import WorldExplorerView from './views/WorldExplorerView';

import { Routes, Route, useLocation, useNavigate } from 'react-router';
import type { View } from './types';
import { VIEW_PATHS, VIEW_TITLES, viewForPath } from './routes';
import NotFoundView from './views/NotFoundView';
import RequireSession from './components/RequireSession';
import { AppNav } from './shell/AppNav';
import { AppFooter } from './shell/AppFooter';


// --- CONFIGURATION ---

export default function App() {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const view = viewForPath(location.pathname);
  const [session, setSession] = useState<any>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isPolyCelebrating, setIsPolyCelebrating] = useState(false);
  const [polyStatus, setPolyStatus] = useState<'idle' | 'correct' | 'wrong' | 'levelUp'>('idle');
  const [legalModal, setLegalModal] = useState<{ isOpen: boolean, type: 'tos' | 'privacy' }>({ isOpen: false, type: 'tos' });

  // Global Retrieval/Level Stats (Lifted for Poly Companion)
  const [retrievalStats, setRetrievalStats] = useState({ 
    correct: 0, 
    total: 0, 
    xp: 0, 
    streak: 0,
    level: 1,
    tokens: 50
  });

  // XP is awarded by the server (award_xp); this applies its result to the UI.
  const applyXpResult = (result: XpResult | null) => {
    if (!result) return;
    setRetrievalStats(prev => {
      const leveledUp = result.level > prev.level;
      if (result.awarded > 0 || leveledUp) {
        setIsPolyCelebrating(true);
        setTimeout(() => setIsPolyCelebrating(false), 5000);
        if (leveledUp) setPolyStatus('levelUp');
      }
      return { ...prev, xp: result.xp, level: result.level, streak: result.streak };
    });
  };

  // User state for UI (mirrors profile)
  const [userState, setUserState] = useState({
    tokens: 50,
    freeTrialsRemaining: 2,
    subscription: null,
    enrolledLanguages: ['English']
  });

  // Sync userState with retrievalStats
  useEffect(() => {
    setUserState(prev => ({
      ...prev,
      tokens: retrievalStats.tokens
    }));
  }, [retrievalStats.tokens]);

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setSession(session);
        setIsAuthChecking(false);
      })
      .catch((err) => {
        console.error("Initial auth check failed:", err.message);
        setIsAuthChecking(false);
      });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'SIGNED_IN') {
        setIsAuthChecking(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Handle Profile loading/creation
  useEffect(() => {
    if (session?.user) {
      const fetchProfile = async () => {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (error) {
            // The profile row is created by a database trigger on signup.
            console.error("Profile fetch error:", error.message);
          } else if (data) {
            setRetrievalStats({
              correct: 0,
              total: 0,
              xp: data.xp,
              streak: data.streak,
              level: data.level,
              tokens: data.tokens || 50
            });
          }
        } catch (err) {
          console.error("Profile fetch error:", err);
        }
      };
      fetchProfile();
    }
  }, [session]);

  const navigate = (newView: View) => {
    routerNavigate(VIEW_PATHS[newView]);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    document.title = view ? VIEW_TITLES[view] : 'Page not found · PolyGo';
  }, [view]);

  const handleBook = async (tutor?: Tutor) => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) {
        navigate('auth');
        return;
      }
      
      if (tutor) {
        const { error } = await supabase
          .from('lessons')
          .insert([{
            user_id: currentSession.user.id,
            tutor_name: tutor.name,
            scheduled_at: new Date(Date.now() + 86400000).toISOString(), // Default to tomorrow
            lesson_type: tutor.specialties[0] || 'General Lesson',
            status: 'upcoming'
          }]);

        if (error) {
          // Check for 403/Forbidden specifically for RLS issues
          if (error.code === '42501' || error.message.includes('permission denied')) {
            alert("Permission denied. Our database security rules (RLS) might be restricting this action. Please contact support.");
          } else {
            alert("Error booking lesson: " + error.message);
          }
        } else {
          alert(`Successfully booked a trial with ${tutor.name}! Check your dashboard.`);
          navigate('dashboard');
        }
      }
    } catch (error: any) {
      console.error("Booking error:", error);
      alert("An unexpected error occurred during booking.");
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('home');
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col items-center gap-6"
        >
          <Logo />
          <div className="flex flex-col items-center gap-2">
            <div className="w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: '100%' }}
                 transition={{ duration: 1.5, repeat: Infinity }}
                 className="h-full bg-primary"
               />
            </div>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] animate-pulse">Checking authentication...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav session={session} xp={retrievalStats.xp} onSignOut={handleSignOut} />

      <main className="flex-grow pt-20">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path={VIEW_PATHS.home} element={<HomeView navigate={navigate} onBook={handleBook} userState={userState} />} />
            <Route path={VIEW_PATHS.browse} element={<BrowseView onBook={handleBook} />} />
            <Route path={VIEW_PATHS.auth} element={<AuthView navigate={navigate} />} />
            <Route path={VIEW_PATHS.dashboard} element={
              <RequireSession session={session} isChecking={isAuthChecking}>
                <DashboardView session={session} navigate={navigate} userState={userState} setUserState={setUserState} />
              </RequireSession>
            } />
            <Route path={VIEW_PATHS['practice-tests']} element={
              <PracticeTestsView 
                session={session} 
                navigate={navigate} 
                retrievalStats={retrievalStats}
                setRetrievalStats={setRetrievalStats}
                onXp={applyXpResult}
                setIsAiProcessing={setIsAiProcessing}
                setPolyStatus={setPolyStatus}
                view="practice-tests"
                isAiProcessing={isAiProcessing}
                polyStatus={polyStatus}
              />
            } />
            <Route path={VIEW_PATHS.explorer} element={<WorldExplorerView session={session} navigate={navigate} onXp={applyXpResult} />} />
            <Route path={VIEW_PATHS.vocabulary} element={
              <RequireSession session={session} isChecking={isAuthChecking}>
                <VocabularyView session={session} navigate={navigate} setIsAiProcessing={setIsAiProcessing} />
              </RequireSession>
            } />
            <Route path={VIEW_PATHS.pricing} element={<PricingView navigate={navigate} userState={userState} />} />
            <Route path={VIEW_PATHS.packages} element={<PackagesView navigate={navigate} />} />
            <Route path={VIEW_PATHS.gifts} element={<GiftsView navigate={navigate} />} />
            <Route path={VIEW_PATHS.about} element={<AboutView />} />
            <Route path={VIEW_PATHS.contact} element={<ContactView />} />
            <Route path="*" element={<NotFoundView />} />
          </Routes>
        </AnimatePresence>
      </main>

      {view !== 'practice-tests' && (
        <PolyCompanion 
          view={view ?? 'not-found'} 
          level={retrievalStats.level} 
          xp={retrievalStats.xp} 
          isGenerating={isAiProcessing} 
          celebrating={isPolyCelebrating}
          status={polyStatus}
        />
      )}

      <CookieConsent />

      <LegalModal 
        isOpen={legalModal.isOpen} 
        type={legalModal.type} 
        onClose={() => setLegalModal(prev => ({ ...prev, isOpen: false }))} 
      />

      <AppFooter onOpenLegal={(type) => setLegalModal({ isOpen: true, type })} />
    </div>
  );
}
