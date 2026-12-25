import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { XpResult } from './lib/xp';
import { supabase, signInWithGoogle } from './supabaseClient';
import PolyCompanion from './components/PolyCompanion';
import CookieConsent from './components/CookieConsent';
import LegalModal from './components/LegalModals';
import { AboutView, ContactView } from './components/LegalViews';

// Component Imports
import Logo from './components/Logo';
import AuthView from './views/AuthView';
import DashboardView from './views/DashboardView';
import { HomeView } from './views/HomeView';
import { VocabularyView } from './views/VocabularyView';
import { PricingView } from './views/PricingView';
import PracticeTestsView from './views/PracticeTestsView';
import WorldExplorerView from './views/WorldExplorerView';

import { Navigate, Routes, Route, useLocation, useNavigate } from 'react-router';
import type { View } from './types';
import { LEGACY_REDIRECTS, VIEW_PATHS, VIEW_TITLES, viewForPath } from './routes';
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
            <Route path={VIEW_PATHS.home} element={<HomeView />} />
            <Route path={VIEW_PATHS.auth} element={<AuthView navigate={navigate} onOpenLegal={(type) => setLegalModal({ isOpen: true, type })} />} />
            <Route path={VIEW_PATHS.dashboard} element={
              <RequireSession session={session} isChecking={isAuthChecking}>
                <DashboardView session={session} navigate={navigate} />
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
            <Route path={VIEW_PATHS.pricing} element={<PricingView />} />
            <Route path={VIEW_PATHS.about} element={<AboutView />} />
            <Route path={VIEW_PATHS.contact} element={<ContactView />} />
            {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => (
              <Route key={from} path={from} element={<Navigate to={to} replace />} />
            ))}
            <Route path="*" element={<NotFoundView />} />
          </Routes>
        </AnimatePresence>
      </main>

      {view !== 'practice-tests' && view !== 'home' && view !== 'auth' && (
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
