import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Globe, 
  Users, 
  Star, 
  Clock, 
  Filter, 
  ChevronRight, 
  ArrowRight, 
  TrendingUp, 
  ShieldCheck,
  Briefcase,
  Cpu,
  Stethoscope,
  Scale,
  Menu,
  X,
  Play,
  Plane,
  Utensils,
  Coins,
  GraduationCap,
  Shirt,
  Heart,
  LayoutDashboard,
  BookOpen,
  Target,
  Award,
  Settings,
  Zap,
  Calendar,
  FileText,
  CheckCircle2,
  Timer,
  BarChart3,
  ChevronLeft,
  Trash2,
  Sparkles,
  Plus,
  Edit,
  BookMarked,
  Check,
  MessageSquare,
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { validateEmail, validatePassword } from './lib/validation';
import { guards } from './services/rateLimiter';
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

import { LEGAL_CONTENT } from './data/legal';

type View = 'home' | 'browse' | 'auth' | 'dashboard' | 'practice-tests' | 'vocabulary' | 'pricing' | 'packages' | 'gifts' | 'about' | 'contact' | 'explorer';

// --- CONFIGURATION ---

export default function App() {
  const [view, setView] = useState<View>('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [showCampaign, setShowCampaign] = useState(true);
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

  const xpPerLevel = 500;
  
  const updateStatsWithXP = (xpGain: number, missionComplete: boolean = false) => {
    setRetrievalStats(prev => {
      const newXP = prev.xp + xpGain;
      const newLevel = Math.floor(newXP / xpPerLevel) + 1;
      const leveledUp = newLevel > prev.level;
      
      if (leveledUp || (missionComplete && xpGain > 0)) {
        setIsPolyCelebrating(true);
        setTimeout(() => setIsPolyCelebrating(false), 5000);
        if (leveledUp) setPolyStatus('levelUp');
      }

      const newState = {
        ...prev,
        xp: newXP,
        level: newLevel,
        streak: missionComplete ? prev.streak + 1 : prev.streak
      };

      // Persist to Supabase if session exists
      if (session?.user) {
        supabase.from('profiles')
          .update({ 
            xp: newState.xp, 
            level: newState.level, 
            streak: newState.streak,
            updated_at: new Date().toISOString()
          })
          .eq('id', session.user.id)
          .then(({ error }) => {
            if (error) console.error("Error updating profile:", error.message);
          });
      }

      return newState;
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
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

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

    // Capture success message from auth popup
    const handleAuthMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data === "supabase-auth-success") {
        console.log("Auth success signaled from popup, refreshing session...");
        supabase.auth.getSession().then(({ data: { session } }) => {
          setSession(session);
          if (session) {
            // If in auth view, navigate home or dashboard
            if (view === 'auth') {
              navigate(session ? 'dashboard' : 'home');
            }
          }
        });
      }
    };

    window.addEventListener('message', handleAuthMessage);

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("Auth event:", event);
      setSession(session);
      if (event === 'SIGNED_IN') {
        setIsAuthChecking(false);
      }
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('message', handleAuthMessage);
      subscription.unsubscribe();
    };
  }, [view]);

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
          
          if (error && (error.code === 'PGRST116' || error.message.includes('No rows found'))) {
            // Create user profile if doesn't exist
            const initialProfile = {
              id: session.user.id,
              xp: 0,
              level: 1,
              streak: 0,
              tokens: 50
            };
            const { error: insertError } = await supabase.from('profiles').insert([initialProfile]);
            if (!insertError) {
              setRetrievalStats({
                correct: 0,
                total: 0,
                xp: initialProfile.xp,
                streak: initialProfile.streak,
                level: initialProfile.level,
                tokens: initialProfile.tokens
              });
            }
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

  const navigate = async (newView: View) => {
    setView(newView);
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  };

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
      {/* Campaign Banner - Weekly Friday Campaign */}
      <AnimatePresence>
        {showCampaign && new Date().getDay() === 5 && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-accent text-white py-2 px-4 text-center text-sm font-bold relative z-[60] flex items-center justify-center gap-4"
          >
            <Zap size={16} className="animate-pulse" />
            <span>FRIDAY FLASH SALE: 20% OFF all lesson packages! Use code: FRIDAY20</span>
            <button onClick={() => setShowCampaign(false)} className="absolute right-4 hover:bg-white/20 p-1 rounded-full">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass py-2 shadow-sm border-b border-slate-200/50' : 'bg-transparent py-4'} ${showCampaign && new Date().getDay() === 5 ? 'mt-9' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <button className="flex items-center group transition-all duration-300 overflow-visible" onClick={() => navigate('home')}>
            <Logo horizontal={true} />
          </button>

          {/* Desktop Nav */}
          <div className="hidden xl:flex items-center gap-x-5">
            <button onClick={() => navigate('home')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'home' ? 'text-primary' : 'text-slate-600'}`}>Home</button>
            <button onClick={() => navigate('browse')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'browse' ? 'text-primary' : 'text-slate-600'}`}>Tutors</button>
            <div className="h-4 w-px bg-slate-200 opacity-50 -mx-1"></div>
            <button onClick={() => navigate('practice-tests')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'practice-tests' ? 'text-primary' : 'text-slate-600'}`}>Practice Test & Conversation</button>
            <button onClick={() => navigate('explorer')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'explorer' ? 'text-primary' : 'text-slate-600'}`}>World Explorer</button>
            <button onClick={() => navigate('vocabulary')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'vocabulary' ? 'text-primary' : 'text-slate-600'}`}>My Vocabulary</button>
            <div className="h-4 w-px bg-slate-200 opacity-50 -mx-1"></div>
            <button onClick={() => navigate('pricing')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'pricing' ? 'text-primary' : 'text-slate-600'}`}>Pricing</button>
            <button onClick={() => navigate('packages')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'packages' ? 'text-primary' : 'text-slate-600'}`}>Packages</button>
            <button onClick={() => navigate('gifts')} className={`text-sm font-bold text-accent animate-pulse hover:text-accent/80 transition-colors flex items-center gap-1`}>
              <Heart size={14} fill="currentColor" /> Gift Lessons
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-4">
            {session ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-yellow-50 text-yellow-700 px-3 py-1.5 rounded-full border border-yellow-100 shadow-sm cursor-default" title="Your Token Balance">
                  <Coins size={14} className="text-yellow-600" />
                  <span className="text-xs font-black">{userState.tokens}</span>
                </div>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors" onClick={() => navigate('dashboard')}>
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-[10px] font-bold">
                    {session.user.email?.[0].toUpperCase()}
                  </div>
                  <span className="text-xs font-bold text-slate-600 truncate max-w-[100px]">{session.user.user_metadata?.full_name || session.user.email?.split('@')[0]}</span>
                </button>
                <button onClick={handleSignOut} className="text-sm font-semibold text-rose-500 hover:text-rose-600 transition-colors">Sign Out</button>
              </div>
            ) : (
              <>
                <button onClick={() => navigate('auth')} className="text-sm font-semibold text-slate-600 hover:text-primary transition-colors">Log in</button>
                <button onClick={() => navigate('auth')} className="bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95">Get Started</button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2 text-slate-600" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-slate-100 overflow-hidden"
            >
              <div className="px-4 py-6 flex flex-col gap-4">
                <button onClick={() => navigate('home')} className="text-left text-lg font-semibold text-slate-900">Home</button>
                <button onClick={() => navigate('browse')} className="text-left text-lg font-semibold text-slate-900">Browse Tutors</button>
                <button onClick={() => navigate('practice-tests')} className="text-left text-lg font-semibold text-slate-900">Practice Test & Conversation</button>
                <button onClick={() => navigate('explorer')} className="text-left text-lg font-semibold text-slate-900">World Explorer</button>
                {session && <button onClick={() => navigate('vocabulary')} className="text-left text-lg font-semibold text-slate-900">My Vocabulary</button>}
                {session && <button onClick={() => navigate('dashboard')} className="text-left text-lg font-semibold text-slate-900">My Dashboard</button>}
                {session ? (
                  <>
                    <div className="flex items-center gap-3 py-3 border-t border-slate-50">
                      <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                        {session.user.email?.[0].toUpperCase()}
                      </div>
                      <span className="font-bold text-slate-600 truncate">{session.user.email}</span>
                    </div>
                    <button onClick={handleSignOut} className="text-left text-lg font-semibold text-rose-500">Sign Out</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => navigate('auth')} className="text-left text-lg font-semibold text-slate-900">Log in</button>
                    <button onClick={() => navigate('auth')} className="bg-primary text-white px-6 py-3 rounded-xl text-center font-bold">Get Started</button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="flex-grow pt-20">
        <AnimatePresence mode="wait">
          {view === 'home' && <HomeView navigate={navigate} onBook={handleBook} userState={userState} />}
          {view === 'browse' && <BrowseView onBook={handleBook} />}
          {view === 'auth' && <AuthView navigate={navigate} />}
          {view === 'dashboard' && <DashboardView session={session} navigate={navigate} userState={userState} setUserState={setUserState} />}
          {view === 'practice-tests' && (
            <PracticeTestsView 
              session={session} 
              navigate={navigate} 
              retrievalStats={retrievalStats}
              setRetrievalStats={setRetrievalStats}
              updateStatsWithXP={updateStatsWithXP}
              setIsAiProcessing={setIsAiProcessing}
              setPolyStatus={setPolyStatus}
              view={view}
              isAiProcessing={isAiProcessing}
              polyStatus={polyStatus}
            />
          )}
          {view === 'explorer' && (
            <WorldExplorerView 
              session={session} 
              navigate={navigate} 
              updateStatsWithXP={updateStatsWithXP}
            />
          )}
          {view === 'vocabulary' && (
            <VocabularyView 
              session={session} 
              navigate={navigate} 
              setIsAiProcessing={setIsAiProcessing} 
            />
          )}
          {view === 'pricing' && <PricingView navigate={navigate} userState={userState} />}
          {view === 'packages' && <PackagesView navigate={navigate} />}
          {view === 'gifts' && <GiftsView navigate={navigate} />}
          {view === 'about' && <AboutView />}
          {view === 'contact' && <ContactView />}
        </AnimatePresence>
      </main>

      {view !== 'practice-tests' && (
        <PolyCompanion 
          view={view} 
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

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <div className="mb-8">
              <Logo light={true} horizontal={true} />
            </div>
            <div className="space-y-4 text-slate-400 text-sm leading-relaxed mb-6">
              <p className="font-bold text-white">{LEGAL_CONTENT.footer.platform}</p>
              <p>{LEGAL_CONTENT.footer.org}</p>
              <p>{LEGAL_CONTENT.footer.location}</p>
              <p className="text-primary font-bold">{LEGAL_CONTENT.footer.email}</p>
              <p className="text-xs italic border-l-2 border-slate-700 pl-3">
                {LEGAL_CONTENT.footer.trustBadge}
              </p>
            </div>
            <div className="flex gap-4">
              {/* Social icons placeholder */}
              <button className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary transition-colors"><Globe size={16} /></button>
              <button className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary transition-colors"><Users size={16} /></button>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Platform</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><button onClick={() => navigate('browse')} className="hover:text-white transition-colors">Find a Tutor</button></li>
              <li><button onClick={() => navigate('pricing')} className="hover:text-white transition-colors">Membership Plans</button></li>
              <li><button onClick={() => navigate('packages')} className="hover:text-white transition-colors">Lesson Packages</button></li>
              <li><button onClick={() => navigate('gifts')} className="hover:text-white transition-colors">Gift Lessons</button></li>
              <li><button onClick={() => navigate('practice-tests')} className="hover:text-white transition-colors">Practice Test & Conversation</button></li>
              {session && <li><button onClick={() => navigate('vocabulary')} className="hover:text-white transition-colors">My Vocabulary</button></li>}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Company</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><button onClick={() => navigate('about')} className="hover:text-white transition-colors">About Us</button></li>
              <li><button className="hover:text-white transition-colors">Careers</button></li>
              <li><button className="hover:text-white transition-colors">Press</button></li>
              <li><button onClick={() => navigate('contact')} className="hover:text-white transition-colors">Contact</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Support</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><button className="hover:text-white transition-colors">Help Center</button></li>
              <li><button onClick={() => setLegalModal({ isOpen: true, type: 'tos' })} className="hover:text-white transition-colors">Terms of Service</button></li>
              <li><button onClick={() => setLegalModal({ isOpen: true, type: 'privacy' })} className="hover:text-white transition-colors">Privacy Policy</button></li>
              <li><button onClick={() => window.dispatchEvent(new CustomEvent('openCookieSettings'))} className="hover:text-white transition-colors">Cookie Settings</button></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-slate-800 text-center text-slate-500 text-xs">
          © 2026 PolyGo Marketplace. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
