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
import { TUTORS, COURSES, LANGUAGES, Tutor, Course } from './data';
import PolyCompanion from './components/PolyCompanion';
import CookieConsent from './components/CookieConsent';
import LegalModal from './components/LegalModals';
import { AboutView, ContactView, SecuritySection } from './components/LegalViews';

import { LEGAL_CONTENT } from './data/legal';

type View = 'home' | 'browse' | 'auth' | 'dashboard' | 'practice-tests' | 'vocabulary' | 'pricing' | 'packages' | 'gifts' | 'about' | 'contact';

// --- BUSINESS CONFIGURATION ---
const PLANS = [
  { name: 'Basic', price: 25, features: ['1 Private Lesson', 'Basic Materials', '2 Languages access'] },
  { name: 'Standard', price: 45, features: ['3 Private Lessons', 'Worksheets & Materials', '5 Languages access', 'Priority Booking'] },
  { name: 'Premium', price: 70, features: ['5 Private Lessons', 'Unlimited Materials', 'All Languages', 'Priority Support', 'Exclusive Workshops'] }
];

const PACKAGES = {
  private: [
    { title: 'Self-Starter', lessons: 5, price: 95, save: '5%' },
    { title: 'Standard Path', lessons: 10, price: 175, save: '12%', popular: true },
    { title: 'Expert Journey', lessons: 20, price: 320, save: '20%' },
  ],
  group: [
    { title: 'Social Intro', lessons: 5, price: 42, save: '7%' },
    { title: 'Collaborative Plus', lessons: 10, price: 79, save: '12%', popular: true },
    { title: 'Community Master', lessons: 20, price: 145, save: '20%' },
  ]
};

const GIFT_PACKS = [
  { lessons: 5, price: 90 },
  { lessons: 10, price: 170 },
  { lessons: 15, price: 240 }
];

const CAREER_ROLES = [
  { id: 'dev', name: 'Software Developer', icon: <Cpu size={24} /> },
  { id: 'mkt', name: 'Marketing Specialist', icon: <TrendingUp size={24} /> },
  { id: 'sales', name: 'Sales Representative', icon: <Coins size={24} /> },
  { id: 'hr', name: 'HR Specialist', icon: <Users size={24} /> },
  { id: 'des', name: 'Designer', icon: <LayoutDashboard size={24} /> },
  { id: 'supp', name: 'Customer Support', icon: <Heart size={24} /> },
];

// --- CONFIGURATION ---
// Site logo is now a high-fidelity SVG component for guaranteed visibility.

function Logo({ light = false, horizontal = false }: { light?: boolean; horizontal?: boolean }) {
  const brandNavy = light ? "text-white" : "text-[#0A2540]";
  const brandTeal = light ? "#FFFFFF" : "#134E4A"; 
  const taglineColor = light ? "text-slate-400" : "text-slate-500";
  
  const Icon = ({ size = 100 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="overflow-visible shrink-0">
      {/* High-Fidelity Leaf Wreath - Individual Leaf Design */}
      <g fill={brandTeal}>
        {/* Left Curve Leaves */}
        <path d="M22 75C20 70 14 62 14 52C14 42 18 32 24 25C22 28 18 35 18 45C18 55 22 65 26 72L22 75Z" />
        <path d="M12 42C10 40 14 36 18 34C16 38 12 42 12 42Z" />
        <path d="M14 55C12 53 16 49 20 47C18 51 14 55 14 55Z" />
        <path d="M18 68C16 66 20 62 24 60C22 64 18 68 18 68Z" />
        
        {/* Right Curve Leaves */}
        <path d="M78 75C80 70 86 62 86 52C86 42 82 32 76 25C78 28 82 35 82 45C82 55 78 65 74 72L78 75Z" />
        <path d="M88 42C90 40 86 36 82 34C84 38 88 42 88 42Z" />
        <path d="M86 55C88 53 84 49 80 47C82 51 86 55 86 55Z" />
        <path d="M82 68C84 66 80 62 76 60C78 64 82 68 82 68Z" />
        
        {/* Base Foundation */}
        <path d="M50 90C40 90 30 85 24 78C30 85 40 88 50 88C60 88 70 85 76 78C70 85 60 90 50 90Z" />
      </g>
      
      {/* Success Symbol - The Cap (At the Top) */}
      <g transform="translate(32, 12) scale(0.75)" fill={brandTeal}>
        <path d="M25 0L50 15L25 30L0 15L25 0Z" />
        <path d="M10 18V28C10 28 17 33 25 33C33 33 40 28 40 28V18" stroke={brandTeal} strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="50" cy="15" r="1.5" />
        <path d="M50 15V25" stroke={brandTeal} strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* The Book of Knowledge (Center) */}
      <g transform="translate(30, 40)">
        <path d="M0 0H20V30H2C0.89543 30 0 29.1046 0 28V0Z" fill={brandTeal} />
        <path d="M21 0H41V28C41 29.1046 40.1046 30 39 30H21V0Z" fill={brandTeal} />
        
        {/* Pages */}
        <rect x="3" y="3" width="14" height="24" rx="1" fill={light ? "#0F172A" : "white"} />
        <rect x="24" y="3" width="14" height="24" rx="1" fill={light ? "#0F172A" : "white"} />
        
        {/* Multilingual Letters */}
        <text x="6" y="14" fill={brandTeal} fontFamily="serif" fontWeight="900" fontSize="10">A</text>
        <text x="27" y="14" fill={brandTeal} fontFamily="serif" fontWeight="900" fontSize="8">友</text>
        <text x="6" y="24" fill={brandTeal} fontFamily="serif" fontWeight="900" fontSize="9">文</text>
        <text x="27" y="24" fill={brandTeal} fontFamily="serif" fontWeight="900" fontSize="9">ن</text>
      </g>
    </svg>
  );

  if (horizontal) {
    return (
      <div className="flex items-center gap-4">
        <Icon size={52} />
        <div className="flex flex-col">
          <span className={`text-2xl font-black tracking-tight ${brandNavy} leading-none`}>PolyGo</span>
          <span className={`text-[11px] font-bold ${taglineColor} mt-1.5 uppercase tracking-wider`}>Academic Language Excellence</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <Icon size={140} />
      <div className="flex flex-col items-center mt-6">
        <span className={`text-7xl font-black tracking-tighter ${brandNavy} leading-none`}>PolyGo</span>
        <span className={`text-xl font-semibold ${taglineColor} mt-5 tracking-[0.1em]`}>Academic Language Excellence</span>
      </div>
    </div>
  );
}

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
    xp: 240, 
    streak: 3,
    level: 2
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
      }

      return {
        ...prev,
        xp: newXP,
        level: newLevel,
        streak: missionComplete ? prev.streak + 1 : prev.streak
      };
    });
  };
  
  // Mock user usage state (would be from DB in real app)
  const [userState, setUserState] = useState({
    tokens: 50, // Welcome tokens 2x registration
    freeTrialsRemaining: 2,
    subscription: null,
    enrolledLanguages: ['English']
  });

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
        console.warn("Auth session error (ignoring refresh failure):", err.message);
        setIsAuthChecking(false);
      });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setSession(null);
        // Clear potential stale refresh tokens from local storage manually if needed
        localStorage.removeItem('supabase.auth.token');
      } else if (event === 'TOKEN_REFRESHED') {
        console.log("Token refreshed successfully");
        setSession(session);
      } else {
        setSession(session);
      }
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  const navigate = async (newView: View) => {
    setView(newView);
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const handleBook = async (tutor?: Tutor) => {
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
        alert("Error booking lesson: " + error.message);
      } else {
        alert(`Successfully booked a trial with ${tutor.name}! Check your dashboard.`);
        navigate('dashboard');
      }
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('home');
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold animate-pulse">Checking authentication...</p>
        </div>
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

function HomeView({ navigate, onBook, userState }: { navigate: (v: View) => void, onBook: (t?: Tutor) => void, userState: any }) {
  const [activeCategory, setActiveCategory] = useState('All Categories');
  const [languageTab, setLanguageTab] = useState<'direct' | 'job'>('direct');

  const filteredCourses = activeCategory === 'All Categories' 
    ? COURSES 
    : COURSES.filter(c => c.category === activeCategory);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-24 pb-24"
    >
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 lg:pt-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 fade-up">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-primary px-4 py-2 rounded-full text-sm font-bold">
                <TrendingUp size={16} />
                <span>#1 Career-Driven Language Platform</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-full text-sm font-bold animate-bounce">
                <Zap size={16} />
                <span>2 Free Lessons Trial</span>
              </div>
            </div>
            <h1 className="text-[64px] font-[800] text-primary leading-[1.1] tracking-[-2px]">
              Learn Any Language, For Any <span className="text-accent tracking-tighter">Career.</span>
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
              The only demand-driven language marketplace focused on rapid career growth and high-impact learning.
            </p>
            
            <div className="bg-white p-3 rounded-md shadow-theme border border-slate-100 flex flex-col md:flex-row gap-2">
              <div className="flex-grow flex flex-col px-4 py-2 border-b md:border-b-0 md:border-r border-slate-100">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">I want to learn</span>
                <div className="flex items-center gap-2">
                  <Search className="text-slate-400" size={16} />
                  <input type="text" placeholder="German" className="w-full outline-none text-slate-900 font-semibold placeholder:text-slate-400 text-sm" />
                </div>
              </div>
              <div className="flex-grow flex flex-col px-4 py-2 border-b md:border-b-0 md:border-r border-slate-100">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">For my career in</span>
                <div className="flex items-center gap-2">
                  <Briefcase className="text-slate-400" size={16} />
                  <select className="w-full outline-none text-slate-900 font-semibold bg-transparent text-sm">
                    <option>Software Engineering</option>
                    <option>Business</option>
                    <option>Medical</option>
                  </select>
                </div>
              </div>
              <div className="flex-grow flex flex-col px-4 py-2">
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Level</span>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  Intermediate (B1)
                </div>
              </div>
              <button onClick={() => navigate('browse')} className="bg-accent text-white px-8 py-3 rounded-md font-bold hover:opacity-90 transition-all">
                Search
              </button>
            </div>

            <div className="flex items-center gap-8 pt-4">
              <div className="flex flex-col cursor-default">
                <span className="text-2xl font-bold text-slate-900">12k+</span>
                <span className="text-sm text-slate-500 font-medium">Certified Tutors</span>
              </div>
              <div className="w-px h-10 bg-slate-200"></div>
              <div className="flex flex-col cursor-default">
                <span className="text-2xl font-bold text-slate-900">4.9/5</span>
                <span className="text-sm text-slate-500 font-medium">Student Rating</span>
              </div>
              <div className="w-px h-10 bg-slate-200"></div>
              <div className="flex flex-col cursor-default">
                <span className="text-2xl font-bold text-slate-900">150+</span>
                <span className="text-sm text-slate-500 font-medium">Career Paths</span>
              </div>
            </div>
          </div>

          <div className="relative fade-up" style={{ animationDelay: '0.2s' }}>
            <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl shadow-blue-200/50 border-8 border-white">
              <img src="https://picsum.photos/seed/learning/800/1000" alt="Learning" className="w-full h-auto" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent"></div>
              
              {/* Floating Live Session Card */}
              <div className="absolute bottom-6 left-6 right-6 glass p-6 rounded-lg shadow-2xl">
                <div className="absolute top-5 right-6 bg-red-100 text-red-500 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Live Now</div>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-14 h-14 bg-slate-300 rounded-md shrink-0"></div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Dr. Elena Schneider</h3>
                    <p className="text-[13px] text-slate-500 font-medium">Medical German Specialist</p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-slate-900 mb-2">Upcoming: Cardiovascular Vocabulary</p>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '75%' }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-success"
                  ></motion.div>
                </div>
                <div className="flex justify-between text-[11px] font-bold text-slate-900">
                  <span>75% Completed</span>
                  <span>12m remaining</span>
                </div>
              </div>
            </div>

            {/* Achievement Chips */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-6 -right-6 glass p-4 rounded-2xl shadow-lg z-20 flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center">
                <Star size={20} fill="currentColor" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">New Achievement!</p>
                <p className="text-[10px] text-slate-500">Business Master Level 1</p>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute top-1/2 -left-12 glass p-4 rounded-2xl shadow-lg z-20 flex items-center gap-3"
            >
              <div className="w-10 h-10 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Verified Tutor</p>
                <p className="text-[10px] text-slate-500">Industry Certified</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Gamified AI Practice Promo - PURPLE GAME THEME */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-game-purple rounded-[48px] p-8 lg:p-16 border-[6px] border-black shadow-game relative overflow-hidden group">
          {/* Pixelated Background Accents */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-game-pink opacity-20 blur-[100px]"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-game-yellow opacity-10 blur-[100px]"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
            <div className="space-y-10">
              <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border-2 border-white/20 shadow-xl">
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-10 h-10 bg-game-yellow text-black rounded-full flex items-center justify-center shadow-[2px_2px_0px_rgba(0,0,0,1)]"
                >
                  <Star fill="currentColor" size={20} />
                </motion.div>
                <span className="text-[12px] font-game text-white uppercase tracking-[0.2em] drop-shadow-md">NEW GAME MODE</span>
              </div>
              
              <div className="space-y-6">
                <h2 className="text-5xl lg:text-7xl font-game text-white leading-[1.1] tracking-tight drop-shadow-[4px_4px_0px_rgba(0,0,0,0.5)]">
                  LEVEL UP <br />
                  <span className="text-game-yellow">WRITING</span>
                </h2>
                
                <p className="text-xl text-white/80 font-pixel leading-relaxed max-w-lg">
                  CHOOSE YOUR CAREER PATH.
                  COLLECT XP. UNLOCK SCENARIOS.
                  MASTER FLUENCY LIKE A PRO.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-8 items-start sm:items-center pt-4">
                <button 
                  onClick={() => navigate('practice-tests')} 
                  className="bg-game-pink text-white px-12 py-6 rounded-none border-4 border-black font-game shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all text-xl flex items-center gap-4 group"
                >
                  <Zap size={24} className="fill-game-yellow text-game-yellow" />
                  START GAME
                </button>
                
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-48 h-4 bg-black/40 rounded-none border-2 border-white/20 overflow-hidden">
                      <motion.div 
                        initial={{ width: '0%' }}
                        animate={{ width: '88%' }}
                        transition={{ duration: 2 }}
                        className="h-full bg-game-yellow"
                      ></motion.div>
                    </div>
                    <span className="text-[10px] font-game text-white">88% DAILY GOAL</span>
                  </div>
                  <p className="text-white/40 text-[10px] font-pixel tracking-widest uppercase">+2.4k PLAYERS ACTIVE NOW</p>
                </div>
              </div>
            </div>
            
            <div className="relative">
              {/* Game Character & Dialogue UI */}
              <div className="bg-black/20 backdrop-blur-sm rounded-none border-4 border-black p-10 shadow-game relative group-hover:-translate-y-2 transition-transform duration-500">
                <div className="space-y-10">
                  {/* Boss / NPC Avatar */}
                  <div className="flex items-end gap-6">
                    <div className="w-24 h-24 bg-game-pink border-4 border-black shadow-game shrink-0 overflow-hidden">
                      <img src="https://api.dicebear.com/7.x/pixel-art/svg?seed=Felix" alt="avatar" className="w-full h-full p-2" />
                    </div>
                    <div className="bg-white p-6 rounded-none border-4 border-black shadow-game relative flex-grow">
                      <p className="text-sm font-game text-black leading-relaxed">
                        CAN YOU <span className="bg-game-purple/20 text-game-purple px-2 py-1">_____</span> THE DOCS?
                      </p>
                      {/* Pixel Arrow */}
                      <div className="absolute -left-4 bottom-4 w-4 h-4 bg-white border-l-4 border-b-4 border-black"></div>
                    </div>
                  </div>
                  
                  {/* Player Stats HUD */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-game-purple text-white p-4 border-4 border-black shadow-game flex items-center justify-between">
                      <span className="text-[10px] font-game">XP</span>
                      <span className="text-sm font-game text-game-yellow">840</span>
                    </div>
                    <div className="bg-game-pink text-white p-4 border-4 border-black shadow-game flex items-center justify-between">
                      <span className="text-[10px] font-game">LVL</span>
                      <span className="text-sm font-game text-game-yellow">05</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating Pixel Elements */}
              <motion.div 
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-10 -right-4 w-24 h-24 bg-game-yellow border-4 border-black shadow-game flex items-center justify-center -rotate-12"
              >
                <Award size={48} className="text-black" />
              </motion.div>
              
              <div className="absolute -bottom-10 right-10 bg-white px-6 py-3 border-4 border-black shadow-game rotate-3 italic font-game text-black text-xs">
                PERFECT! +20XP
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F1F5F9] py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900 cursor-default">
              <Cpu size={16} className="text-primary" />
              AI-Recommended Tutors 
              <span className="bg-gradient-to-r from-[#818CF8] to-[#C084FC] text-white text-[10px] px-2 py-0.5 rounded">Suggested for You</span>
            </div>
            <button onClick={() => navigate('browse')} className="text-sm font-bold text-primary hover:underline">View All Tutors</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TUTORS.slice(0, 8).map((tutor) => (
              <TutorCard key={tutor.id} tutor={tutor} onBook={() => onBook(tutor)} />
            ))}
          </div>
        </div>
      </section>

      <SecuritySection />

      {/* Language Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-4">
            <div className="text-primary font-bold text-xs tracking-widest uppercase">Explore by Language</div>
            <h2 className="text-4xl font-[800] text-slate-900 tracking-tight">Direct Language Learning</h2>
            <p className="text-slate-500 max-w-xl">Learn any of our 42 languages from native-speaking tutors. Beginner to advanced.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 p-1 rounded-full cursor-default">
              <button 
                onClick={() => setLanguageTab('direct')}
                className={`${languageTab === 'direct' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'} px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all`}
              >
                <Globe size={14} /> Direct Languages
              </button>
              <button 
                onClick={() => setLanguageTab('job')}
                className={`${languageTab === 'job' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'} px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all`}
              >
                <Briefcase size={14} /> Job-Specific
              </button>
            </div>
            <button onClick={() => navigate('browse')} className="text-primary font-bold text-sm hover:underline flex items-center gap-1">
              View All Languages <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {languageTab === 'direct' ? (
            LANGUAGES.map((lang) => (
              <button key={lang.name} className="bg-white p-6 rounded-xl border border-slate-100 hover:border-primary hover:shadow-xl hover:shadow-blue-50 transition-all group text-center relative overflow-hidden">
                <div className="w-16 h-12 mx-auto mb-4 rounded-md overflow-hidden shadow-sm border border-slate-100">
                  <img src={lang.flag} alt={lang.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <h4 className="font-bold text-slate-900 mb-1">{lang.name}</h4>
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">{lang.tutors} tutors</p>
                {lang.badge && (
                  <div className={`absolute top-2 right-2 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider ${lang.badge === 'Most Popular' ? 'bg-blue-50 text-primary' : 'bg-green-50 text-success'}`}>
                    {lang.badge}
                  </div>
                )}
              </button>
            ))
          ) : (
            COURSES.slice(0, 14).map((course) => {
              // Map categories to colors and icons for better vibe
              const getCategoryStyle = (cat: string) => {
                switch(cat) {
                  case 'Business & Trade': return { 
                    bg: 'bg-blue-50/80', 
                    icon: <Briefcase size={22} className="text-blue-600" />, 
                    border: 'hover:border-blue-400',
                    badge: 'bg-blue-100 text-blue-700',
                    accent: 'group-hover:bg-blue-100'
                  };
                  case 'Engineering': return { 
                    bg: 'bg-indigo-50/80', 
                    icon: <Settings size={22} className="text-indigo-600" />, 
                    border: 'hover:border-indigo-400',
                    badge: 'bg-indigo-100 text-indigo-700',
                    accent: 'group-hover:bg-indigo-100'
                  };
                  case 'Tech & IT': return { 
                    bg: 'bg-violet-50/80', 
                    icon: <Cpu size={22} className="text-violet-600" />, 
                    border: 'hover:border-violet-400',
                    badge: 'bg-violet-100 text-violet-700',
                    accent: 'group-hover:bg-violet-100'
                  };
                  case 'Tourism & Hospitality': return { 
                    bg: 'bg-orange-50/80', 
                    icon: <Plane size={22} className="text-orange-600" />, 
                    border: 'hover:border-orange-400',
                    badge: 'bg-orange-100 text-orange-700',
                    accent: 'group-hover:bg-orange-100'
                  };
                  case 'Healthcare & Medical': return { 
                    bg: 'bg-emerald-50/80', 
                    icon: <Stethoscope size={22} className="text-emerald-600" />, 
                    border: 'hover:border-emerald-400',
                    badge: 'bg-emerald-100 text-emerald-700',
                    accent: 'group-hover:bg-emerald-100'
                  };
                  case 'Legal & Finance': return { 
                    bg: 'bg-slate-50/80', 
                    icon: <Coins size={22} className="text-slate-700" />, 
                    border: 'hover:border-slate-400',
                    badge: 'bg-slate-200 text-slate-700',
                    accent: 'group-hover:bg-slate-200'
                  };
                  case 'Academic & Exam Prep': return { 
                    bg: 'bg-pink-50/80', 
                    icon: <GraduationCap size={22} className="text-pink-600" />, 
                    border: 'hover:border-pink-400',
                    badge: 'bg-pink-100 text-pink-700',
                    accent: 'group-hover:bg-pink-100'
                  };
                  case 'Creative & Media': return { 
                    bg: 'bg-rose-50/80', 
                    icon: <Shirt size={22} className="text-rose-600" />, 
                    border: 'hover:border-rose-400',
                    badge: 'bg-rose-100 text-rose-700',
                    accent: 'group-hover:bg-rose-100'
                  };
                  default: return { 
                    bg: 'bg-slate-50/80', 
                    icon: <BookOpen size={22} className="text-slate-600" />, 
                    border: 'hover:border-primary',
                    badge: 'bg-slate-100 text-slate-600',
                    accent: 'group-hover:bg-slate-100'
                  };
                }
              };

              const style = getCategoryStyle(course.category);

              return (
                <button key={course.id} className={`bg-white p-6 rounded-xl border border-slate-100 ${style.border} hover:shadow-xl hover:shadow-blue-50/50 transition-all group text-center relative overflow-hidden flex flex-col items-center`}>
                  <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl overflow-hidden shadow-inner ${style.bg} ${style.accent} flex items-center justify-center group-hover:scale-110 transition-all duration-300`}>
                    {style.icon}
                  </div>
                  <h4 className="font-bold text-slate-900 mb-1 text-[13px] leading-tight group-hover:text-primary transition-colors">{course.title}</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{course.tutorsAvailable} options</p>
                  <div className={`absolute top-2 right-2 text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm ${style.badge}`}>
                    {course.category.split(' ')[0]}
                  </div>
                </button>
              );
            })
          )}
          <button className="bg-slate-50 p-6 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center hover:bg-slate-100 transition-all">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mb-3">
              <Globe size={20} className="text-slate-400" />
            </div>
            <span className="text-sm font-bold text-slate-900">+{languageTab === 'direct' ? '27 more' : 'Many More'}</span>
          </button>
        </div>
      </section>

      {/* Smart Learning Tools Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="text-primary font-bold text-xs tracking-widest uppercase">Proprietary Technology</div>
            <h2 className="text-5xl font-black text-slate-900 tracking-tight leading-tight">Master your target language with <span className="text-primary">AI-Powered tools.</span></h2>
            <p className="text-slate-500 text-lg font-medium leading-relaxed">
              Beyond tutoring, PolyGo provides integrated tools to accelerate your path to fluency. Our AI adapts to your progress, generating content that matters to you.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group" onClick={() => navigate('vocabulary')}>
                <div className="w-12 h-12 bg-blue-50 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BookOpen size={24} />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">AI Vocabulary</h4>
                <p className="text-sm text-slate-500">Add words and let AI generate custom reading texts at your level (A1-C2).</p>
              </div>
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group" onClick={() => navigate('practice-tests')}>
                <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <FileText size={24} />
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">Practice Test & Conversation</h4>
                <p className="text-sm text-slate-500">Direct language and job-specific assessments to validate your professional skills.</p>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="bg-gradient-to-br from-primary to-blue-400 rounded-[40px] p-1 aspect-square overflow-hidden shadow-2xl">
              <div className="bg-white h-full w-full rounded-[38px] p-8 space-y-6">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-6">
                  <div className="w-10 h-10 bg-blue-50 text-primary rounded-xl flex items-center justify-center">
                    <Cpu size={20} />
                  </div>
                  <div className="text-sm font-black text-slate-900 uppercase tracking-widest">AI Content Generator</div>
                </div>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-full text-[10px] font-bold text-slate-600 uppercase">Input: Business English</span>
                    <span className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-full text-[10px] font-bold text-slate-600 uppercase">Level: B2</span>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl text-xs text-slate-600 leading-relaxed font-mono">
                    "The strategic merger between the two firms required extensive due diligence. Stakeholders were concerned about the leverage ratio..."
                  </div>
                  <div className="flex items-center gap-4 text-[10px] font-bold text-primary">
                    <span className="flex items-center gap-1"><CheckCircle2 size={12} /> Grammar Checked</span>
                    <span className="flex items-center gap-1"><CheckCircle2 size={12} /> Context Optimized</span>
                  </div>
                </div>
                <div className="pt-4">
                  <button className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-lg shadow-slate-200">Generate Custom Reading</button>
                </div>
              </div>
            </div>
            {/* Decoration */}
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-yellow-400/20 rounded-full blur-3xl"></div>
            <div className="absolute -top-6 -left-6 w-32 h-32 bg-blue-400/20 rounded-full blur-3xl"></div>
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-slate-50 py-24 rounded-[64px] border border-white">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-1 space-y-6">
            <div className="text-accent font-bold text-xs tracking-widest uppercase">Pricing Models</div>
            <h2 className="text-4xl font-black text-slate-900 leading-tight">Flexible membership to fit your pulse.</h2>
            <p className="text-slate-500 font-medium">Choose between monthly subscriptions for consistent growth or fixed packages for intensive bursts.</p>
            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                  <CheckCircle2 size={14} />
                </div>
                <span className="text-sm font-bold text-slate-700">First 2 lessons free</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                  <CheckCircle2 size={14} />
                </div>
                <span className="text-sm font-bold text-slate-700">Cancel anytime</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                  <CheckCircle2 size={14} />
                </div>
                <span className="text-sm font-bold text-slate-700">Earn tokens for discounts</span>
              </div>
            </div>
            <button onClick={() => navigate('pricing')} className="bg-primary text-white px-10 py-5 rounded-2xl font-black shadow-xl shadow-blue-100 block w-fit">View All Plans</button>
          </div>
          
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group hover:border-primary transition-all">
              <div className="absolute top-4 right-4 bg-blue-50 text-primary text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Subscription</div>
              <h3 className="text-2xl font-black text-slate-900 mb-4">Standard Membership</h3>
              <ul className="space-y-3 mb-8">
                <li className="text-sm text-slate-500 font-medium flex items-center gap-2"><ArrowRight size={12} /> 3 Private Lessons /mo</li>
                <li className="text-sm text-slate-500 font-medium flex items-center gap-2"><ArrowRight size={12} /> Full Library Access</li>
                <li className="text-sm text-slate-500 font-medium flex items-center gap-2"><ArrowRight size={12} /> Priority Booking</li>
              </ul>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-3xl font-black text-slate-900">$45</span>
                <span className="text-xs text-slate-400 font-bold">/month</span>
              </div>
              <button onClick={() => navigate('pricing')} className="w-full py-4 bg-slate-100 text-slate-900 rounded-xl font-bold group-hover:bg-primary group-hover:text-white transition-all">Learn More</button>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group hover:border-accent transition-all">
              <div className="absolute top-4 right-4 bg-rose-50 text-accent text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Package</div>
              <h3 className="text-2xl font-black text-slate-900 mb-4">Intensive Pack (10)</h3>
              <ul className="space-y-3 mb-8">
                <li className="text-sm text-slate-500 font-medium flex items-center gap-2"><ArrowRight size={12} /> 10 Private Lessons</li>
                <li className="text-sm text-slate-500 font-medium flex items-center gap-2"><ArrowRight size={12} /> 12% Cost Savings</li>
                <li className="text-sm text-slate-500 font-medium flex items-center gap-2"><ArrowRight size={12} /> Lifetime Access</li>
              </ul>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-3xl font-black text-slate-900">$175</span>
                <span className="text-xs text-slate-400 font-bold">fixed price</span>
              </div>
              <button onClick={() => navigate('packages')} className="w-full py-4 bg-slate-100 text-slate-900 rounded-xl font-bold group-hover:bg-accent group-hover:text-white transition-all">View Packages</button>
            </div>
          </div>
        </div>
      </section>

      {/* Token & Viral Growth Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="bg-slate-900 rounded-[64px] overflow-hidden p-12 lg:p-24 relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full blur-[120px]"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-full text-sm font-bold border border-white/10">
                <Coins size={16} className="text-yellow-400" />
                <span>Earn While You Learn</span>
              </div>
              <h2 className="text-5xl lg:text-6xl font-black text-white tracking-tight leading-none">The <span className="text-yellow-400">Token</span> Economy.</h2>
              <p className="text-slate-400 text-xl font-medium max-w-lg">Don't just pay for lessons, earn them. Our unique token system rewards you for registration, sharing, and referring friends.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
                  <div className="text-3xl font-black text-white mb-1">50 <span className="text-yellow-400">Tokens</span></div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">Sign Up Reward</div>
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
                  <div className="text-3xl font-black text-white mb-1">100 <span className="text-yellow-400">Tokens</span></div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">Successful Referral</div>
                </div>
              </div>
              
              <button onClick={() => navigate('auth')} className="bg-yellow-400 text-slate-900 px-10 py-5 rounded-2xl font-black shadow-xl shadow-yellow-400/20 active:scale-95 transition-all">Join & Get 50 Tokens</button>
            </div>
            
            <div className="relative">
              <div className="bg-white/5 border border-white/10 rounded-[40px] p-8 space-y-8 backdrop-blur-xl">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-yellow-400/20 flex items-center justify-center text-yellow-400">
                      <TrendingUp size={24} />
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-lg">10 Tokens = $1</h4>
                      <p className="text-slate-500 text-sm font-medium italic">Use tokens for instant package discounts.</p>
                    </div>
                 </div>
                 
                 <div className="space-y-4">
                    {[
                      { label: 'Register Account', tokens: '+50' },
                      { label: 'Invite a Colleague', tokens: '+100' },
                      { label: 'Share on Platform', tokens: '+30' }
                    ].map((step, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 transition-all cursor-default">
                        <span className="text-white font-semibold">{step.label}</span>
                        <span className="text-yellow-400 font-black">{step.tokens} Tokens</span>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why PolyGo Section */}
      <section className="bg-slate-900 py-24 text-white overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-12">
              <div className="space-y-4">
                <div className="text-primary font-bold text-xs tracking-widest uppercase">Why Choose Us</div>
                <h2 className="text-5xl font-[800] tracking-tight">Why PolyGo?</h2>
                <p className="text-slate-400 text-lg max-w-md">We built PolyGo with a single belief: learning a language should be purposeful. Every feature is designed to get you results faster.</p>
              </div>

              <div className="space-y-6">
                {[
                  { icon: <Star className="text-pink-500" />, title: 'Goal-Oriented Learning Paths', desc: 'Whether career advancement, travel, or academic, your tutor builds a curriculum around your exact goal — not a generic syllabus.' },
                  { icon: <Cpu className="text-orange-500" />, title: 'AI-Powered Tutor Matching', desc: 'Our AI analyzes your learning style, goals, schedule, and language history to suggest the perfect tutors — not just popular ones.' },
                  { icon: <ShieldCheck className="text-blue-500" />, title: 'Certified & Vetted Tutors', desc: 'Every tutor passes a rigorous 6-step certification, background check, and trial teaching assessment before joining PolyGo.' },
                  { icon: <Clock className="text-purple-500" />, title: 'Flexible & Instant Booking', desc: 'Book trial lessons for as low as $5. Reschedule anytime. Cancel with 24h notice. Zero commitment until you find your perfect tutor.' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6 p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                      {item.icon}
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-bold">{item.title}</h4>
                      <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white/5 border border-white/10 p-8 rounded-2xl space-y-6">
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 font-bold">Student Satisfaction</span>
                  <span className="text-3xl font-black">98.4%</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-success w-[98.4%]"></div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 p-8 rounded-2xl space-y-6">
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 font-bold">Goal Achievement Rate</span>
                  <span className="text-3xl font-black">94.1%</span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[94.1%]"></div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 p-8 rounded-2xl space-y-6">
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 font-bold">Tutor Response Time</span>
                  <span className="text-3xl font-black">&lt;30 min</span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/5 p-4 rounded-xl text-center">
                    <div className="text-blue-400 font-bold">1hr</div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Avg</div>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl text-center border border-success/30">
                    <div className="text-success font-bold">30min</div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Fast</div>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl text-center">
                    <div className="text-orange-400 font-bold">5min</div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Express</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white/5 border border-white/10 p-8 rounded-2xl text-center">
                  <div className="text-4xl font-black mb-1">$5</div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Trial lesson price</div>
                </div>
                <div className="bg-white/5 border border-white/10 p-8 rounded-2xl text-center">
                  <div className="text-4xl font-black mb-1">4.9★</div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Avg tutor rating</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center space-y-4 mb-16">
          <div className="text-primary font-bold text-xs tracking-widest uppercase">Simple Process</div>
          <h2 className="text-5xl font-[800] text-slate-900 tracking-tight">How PolyGo Works</h2>
          <p className="text-slate-500 text-lg">From signup to your first lesson in under 5 minutes.</p>
        </div>

        <div className="relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 hidden lg:block"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {[
              { step: 1, title: 'Choose Your Goal', desc: 'Select whether you want Direct Language learning or a Job-Specific program. Tell us your current level and target.', icon: <Star className="text-pink-500" /> },
              { step: 2, title: 'Get AI-Matched', desc: 'Our AI recommends the top tutors tailored to your goals, learning style, schedule, and budget — instantly.', icon: <Cpu className="text-orange-500" /> },
              { step: 3, title: 'Book a $5 Trial', desc: 'Try any tutor risk-free for just $5. Browse their profile, watch their intro video, and schedule directly.', icon: <Clock className="text-blue-500" /> },
              { step: 4, title: 'Learn & Achieve', desc: 'Enjoy personalized lessons, track your progress, complete homework, and earn certified language achievements.', icon: <TrendingUp className="text-purple-500" /> }
            ].map((item) => (
              <div key={item.step} className="bg-white p-8 rounded-2xl border border-slate-100 text-center space-y-6 hover:shadow-xl transition-all">
                <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto text-xl font-black shadow-lg shadow-blue-200">
                  {item.step}
                </div>
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mx-auto">
                  {item.icon}
                </div>
                <h4 className="text-xl font-bold text-slate-900">{item.title}</h4>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GAMIFIED RETRIEVAL CTA SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-game-purple border-8 border-black p-1 lg:p-2 shadow-game rounded-none relative overflow-hidden">
          <div className="bg-game-purple p-8 lg:p-16 border-4 border-black relative">
            {/* Game Grid Overlay */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            
            <div className="relative z-10 flex flex-col lg:flex-row items-center gap-16">
              <div className="flex-1 space-y-8 text-center lg:text-left">
                <div className="inline-flex items-center gap-3 bg-black text-white px-4 py-2 border-2 border-black font-game text-[10px] shadow-game uppercase tracking-widest">
                  <Zap fill="#FDE047" size={14} className="text-yellow-400" /> NEW FEATURE
                </div>
                <h2 className="text-4xl lg:text-7xl font-game text-white drop-shadow-[4px_4px_0_rgba(0,0,0,1)] uppercase leading-tight">
                  GAMIFIED AI <br/> RETRIEVAL PRACTICE
                </h2>
                <p className="text-lg lg:text-xl font-pixel text-purple-100 max-w-xl uppercase leading-relaxed">
                  Stop passive learning. Enter the arena and speak your way to fluency with our new pixel-style dialogue simulator.
                </p>
                <div className="flex flex-col sm:flex-row gap-6 pt-4 justify-center lg:justify-start">
                  <button 
                    onClick={() => navigate('practice-tests')}
                    className="bg-game-yellow text-black px-12 py-6 border-4 border-black shadow-game font-game text-sm hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all uppercase"
                  >
                    PLAY NOW
                  </button>
                  <div className="flex -space-x-3 items-center justify-center">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="w-12 h-12 rounded-none border-4 border-black bg-white flex items-center justify-center font-game text-xs overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${i + 10}`} alt="Player" className="w-full h-full object-cover" />
                      </div>
                    ))}
                    <span className="pl-6 text-[10px] font-game text-white uppercase">+12k PLAYERS TODAY</span>
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-[450px] aspect-square bg-black/20 border-4 border-black/30 relative flex items-center justify-center group overflow-hidden">
                {/* Mock Game UI Preview */}
                <div className="w-full h-full bg-[#2d1b4d] p-6 space-y-4 relative">
                    <div className="flex items-center justify-between border-b-2 border-white/10 pb-4">
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 border-2 border-white bg-game-pink" />
                          <div className="space-y-1">
                            <div className="h-2 w-16 bg-white/20" />
                            <div className="h-1.5 w-10 bg-white/10" />
                          </div>
                      </div>
                      <div className="flex gap-1">
                          {[1,2,3].map(i => <div key={i} className="w-4 h-4 bg-red-500 border border-black" />)}
                      </div>
                    </div>
                    <div className="space-y-3 pt-4">
                      <div className="bg-white/5 p-4 border-2 border-white/10 text-[10px] font-pixel text-white uppercase italic">"HOW DO YOU SAY 'I WOULD LIKE TO ORDER A COFFEE' IN BUSINESS SPANISH?"</div>
                      <div className="bg-game-purple/50 p-4 border-2 border-black/50 text-[10px] font-game text-white animate-pulse">______ UN CAFÉ, POR FAVOR.</div>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-game-purple to-transparent pointer-events-none" />
                </div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:scale-110 transition-transform cursor-pointer" onClick={() => navigate('practice-tests')}>
                    <div className="w-20 h-20 bg-game-yellow border-4 border-black shadow-game flex items-center justify-center">
                      <Play fill="black" size={32} />
                    </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <div className="text-primary font-bold text-xs tracking-widest uppercase">Student Stories</div>
            <h2 className="text-5xl font-[800] text-slate-900 tracking-tight">What Our Students Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'James Alton', role: 'Business Arabic', loc: 'us United States', text: 'I needed Business Arabic for a new role managing MENA partnerships. Within 3 months with my PolyGo tutor, I was conducting meetings in Arabic. My manager was shocked. Truly career-changing.', initials: 'JA', color: 'bg-blue-50', textCol: 'text-blue-600' },
              { name: 'Priya Krishnan', role: 'German for Engineers', loc: 'IN India → DE Germany', text: 'As a software engineer moving to Berlin, I used German for Engineers course. The technical vocabulary and work culture preparation was incredibly specific and practical. Got the job!', initials: 'PK', color: 'bg-teal-50', textCol: 'text-teal-600' },
              { name: 'Marco Ricci', role: 'DELF B2 French', loc: 'IT Italy', text: 'I passed DELF B2 on my first attempt after 4 months of preparation with Sophie on PolyGo. The AI matched me perfectly — she knew exactly how to address my weak points in oral expression.', initials: 'MR', color: 'bg-orange-50', textCol: 'text-orange-600' }
            ].map((t, i) => (
              <div key={i} className="bg-white p-10 rounded-3xl border border-slate-100 space-y-8 hover:shadow-xl transition-all">
                <div className="flex text-orange-400 gap-1">
                  {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="currentColor" />)}
                </div>
                <p className="text-slate-600 italic leading-relaxed text-lg">"{t.text}"</p>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full ${t.color} ${t.textCol} flex items-center justify-center font-bold text-lg`}>
                    {t.initials}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{t.name}</h4>
                    <p className="text-xs text-slate-400 font-medium">{t.role} • {t.loc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary rounded-[2.5rem] p-12 lg:p-20 relative overflow-hidden text-center space-y-8">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-10 left-10 w-64 h-64 border-4 border-white rounded-full"></div>
            <div className="absolute bottom-10 right-10 w-96 h-96 border-4 border-white rounded-full"></div>
          </div>
          
          <h2 className="text-4xl lg:text-6xl font-extrabold text-white tracking-tight relative z-10">
            Ready to accelerate your <br /> global career?
          </h2>
          <p className="text-blue-100 text-xl max-w-2xl mx-auto relative z-10">
            Join 50,000+ professionals who are already learning with PolyGo. Book your first trial lesson today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <button onClick={() => navigate('auth')} className="bg-white text-primary px-10 py-4 rounded-2xl font-black text-lg hover:bg-blue-50 transition-all shadow-xl shadow-blue-900/20">
              Get Started Now
            </button>
            <button className="bg-blue-600/30 text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-blue-600/50 transition-all backdrop-blur-sm border border-white/10">
              View All Programs
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}

function BrowseView({ onBook }: { onBook: (t?: Tutor) => void }) {
  const [filters, setFilters] = useState({
    language: 'All',
    price: 120,
    proficiency: [] as string[],
    programType: [] as string[],
    availability: [] as string[],
    tutorType: [] as string[]
  });

  const toggleFilter = (key: keyof typeof filters, value: string) => {
    if (key === 'price' || key === 'language') return;
    const current = filters[key] as string[];
    if (current.includes(value)) {
      setFilters({ ...filters, [key]: current.filter(v => v !== value) });
    } else {
      setFilters({ ...filters, [key]: [...current, value] });
    }
  };

  const filteredTutors = TUTORS.filter(tutor => {
    // Language Filter
    if (filters.language !== 'All' && !tutor.languages.includes(filters.language)) return false;

    // Price Filter
    if (tutor.price > filters.price) return false;

    // Tutor Type Filter
    if (filters.tutorType.length > 0) {
      const matchesType = filters.tutorType.some(type => {
        if (type === 'Native Speaker' && tutor.isNative) return true;
        if (type === 'Industry Expert' && tutor.isIndustryExpert) return true;
        if (type === 'Community Tutor' && !tutor.isIndustryExpert) return true;
        return false;
      });
      if (!matchesType) return false;
    }

    // Program Type Filter
    if (filters.programType.length > 0) {
      const matchesProgram = filters.programType.some(type => {
        const keyword = type.split(' ')[0].toLowerCase();
        return tutor.specialties.some(s => s.toLowerCase().includes(keyword)) ||
               tutor.bio.toLowerCase().includes(keyword);
      });
      if (!matchesProgram) return false;
    }

    // Proficiency Filter (Keyword matching)
    if (filters.proficiency.length > 0) {
      const matchesProficiency = filters.proficiency.some(p => {
        const level = p.split(' ')[0].toLowerCase();
        return tutor.bio.toLowerCase().includes(level) || 
               tutor.specialties.some(s => s.toLowerCase().includes(level)) ||
               tutor.experience.toLowerCase().includes(level);
      });
      // If no explicit keyword match, we still show them if they are highly rated/experienced
      // but for strict filtering we'll require a match if any proficiency is selected
      if (!matchesProficiency && tutor.lessons < 500) return false;
    }

    return true;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-80 shrink-0 space-y-8">
          <div className="glass p-8 rounded-3xl border border-slate-100 space-y-8 sticky top-24">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">Filters</h3>
              <button 
                onClick={() => setFilters({
                  language: 'All',
                  proficiency: [],
                  programType: [],
                  price: 120,
                  availability: [],
                  tutorType: []
                })}
                className="text-xs font-bold text-primary hover:underline"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Language</label>
              <select 
                value={filters.language}
                onChange={(e) => setFilters({...filters, language: e.target.value})}
                className="w-full p-3 rounded-xl border-2 border-slate-100 focus:border-primary outline-none font-bold text-sm text-slate-700 bg-white"
              >
                <option value="All">All Languages</option>
                {Array.from(new Set(TUTORS.flatMap(t => t.languages))).sort().map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Proficiency Level</label>
              <div className="space-y-3">
                {['Beginner (A1-A2)', 'Intermediate (B1-B2)', 'Advanced (C1-C2)'].map((lvl) => (
                  <label key={lvl} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${filters.proficiency.includes(lvl) ? 'bg-primary border-primary' : 'border-slate-200 group-hover:border-primary'}`}>
                      {filters.proficiency.includes(lvl) && <X size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={filters.proficiency.includes(lvl)} onChange={() => toggleFilter('proficiency', lvl)} />
                    <span className={`text-sm font-bold ${filters.proficiency.includes(lvl) ? 'text-slate-900' : 'text-slate-500'}`}>{lvl}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Program Type</label>
              <div className="space-y-3">
                {['Direct Language', 'Business & Trade', 'Tech & IT', 'Tourism & Hospitality', 'Healthcare & Medical', 'Legal & Finance', 'Engineering', 'Academic / Exam Prep'].map((type) => (
                  <label key={type} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${filters.programType.includes(type) ? 'bg-primary border-primary' : 'border-slate-200 group-hover:border-primary'}`}>
                      {filters.programType.includes(type) && <X size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={filters.programType.includes(type)} onChange={() => toggleFilter('programType', type)} />
                    <span className={`text-sm font-bold ${filters.programType.includes(type) ? 'text-slate-900' : 'text-slate-500'}`}>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Price per hour (Max ${filters.price})</label>
              <div className="px-2">
                <input 
                  type="range" 
                  min="5" 
                  max="120" 
                  value={filters.price}
                  onChange={(e) => setFilters({...filters, price: parseInt(e.target.value)})}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary" 
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-2">
                  <span>$5</span>
                  <span>$120</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Availability</label>
              <div className="space-y-3">
                {['Available Today', 'This Week', 'Weekends Only', 'Evenings Only'].map((item) => (
                  <label key={item} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${filters.availability.includes(item) ? 'bg-primary border-primary' : 'border-slate-200 group-hover:border-primary'}`}>
                      {filters.availability.includes(item) && <X size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={filters.availability.includes(item)} onChange={() => toggleFilter('availability', item)} />
                    <span className={`text-sm font-bold ${filters.availability.includes(item) ? 'text-slate-900' : 'text-slate-500'}`}>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Tutor Level</label>
              <div className="space-y-3">
                {['General Language Teacher', 'Academic / Business (Premium)'].map((item) => (
                  <label key={item} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${filters.tutorType.includes(item) ? 'bg-primary border-primary' : 'border-slate-200 group-hover:border-primary'}`}>
                      {filters.tutorType.includes(item) && <X size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={filters.tutorType.includes(item)} onChange={() => toggleFilter('tutorType', item)} />
                    <span className={`text-sm font-bold ${filters.tutorType.includes(item) ? 'text-slate-900' : 'text-slate-500'}`}>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 grid grid-cols-2 gap-3">
              <button className="bg-primary text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95">
                Save
              </button>
              <button 
                onClick={() => setFilters({
                  language: 'All',
                  proficiency: [],
                  programType: [],
                  price: 120,
                  availability: [],
                  tutorType: []
                })}
                className="bg-slate-100 text-slate-600 py-3 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all active:scale-95"
              >
                Clear
              </button>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-grow space-y-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-bold text-slate-400">
              Showing <span className="text-slate-900">{filteredTutors.length}</span> professional tutors
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {filteredTutors.length === 0 ? (
              <div className="bg-white p-20 rounded-[40px] border-2 border-dashed border-slate-100 text-center space-y-4">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                  <Search size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-900">No tutors match your filters</h3>
                  <p className="text-sm text-slate-400 font-medium">Try adjusting your price range or selecting different categories.</p>
                </div>
                <button 
                  onClick={() => setFilters({
                    language: 'All',
                    proficiency: [],
                    programType: [],
                    price: 120,
                    availability: [],
                    tutorType: []
                  })}
                  className="px-8 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              filteredTutors.map((tutor) => (
                <div key={tutor.id}>
                  <TutorResultCard tutor={tutor} onBook={onBook} />
                </div>
              ))
            )}
          </div>

          <div className="flex justify-center pt-8">
            <button className="px-8 py-4 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-white hover:border-primary hover:text-primary transition-all">
              Load More Tutors
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AuthView({ navigate }: { navigate: (v: View) => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleAuthMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'SUPABASE_AUTH_SUCCESS') {
        // The popup has signaled success.
        // Supabase client should automatically pick up the session from local storage shared across same-origin windows.
        // We'll give it a moment to sync and then navigate.
        setTimeout(() => {
          navigate('home');
        }, 1000);
      }
    };

    window.addEventListener('message', handleAuthMessage);
    return () => window.removeEventListener('message', handleAuthMessage);
  }, [navigate]);

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      await signInWithGoogle();
      // The popup handles the login flow.
      // We listen for the postMessage signal in the useEffect above.
    } catch (err: any) {
      setError(err.message || "Failed to initiate Google login");
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      // 1. Rate Limiting Check (Client Side Guard)
      const rateLimitResult = mode === 'signup' 
        ? await guards.signup('client-ip') // In reality, server detects IP
        : await guards.login('client-ip');
      
      if (!rateLimitResult.success) {
        throw new Error(`Too many attempts. Please try again later.`);
      }

      // 2. Input Validation
      if (!validateEmail(email)) {
        throw new Error("Please enter a valid email address.");
      }

      const passwordValidation = validatePassword(password);
      if (!passwordValidation.isValid) {
        throw new Error(passwordValidation.errors[0]);
      }

      // 3. Supabase Auth
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });
        if (signUpError) throw signUpError;
        
        // If a session was created (auto-login), sign out to respect "Do NOT auto-login" requirement
        if (data.session) {
          await supabase.auth.signOut();
        }
        
        setMode('signin');
        setPassword('');
        setFullName('');
        setSuccessMessage("Your account has been created. Please check your email and verify your address before logging in.");
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        
        if (data.session) {
          navigate('home');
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
      className="min-h-[calc(100vh-80px)] flex"
    >
      {/* Left Panel: Visual/Branding */}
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

      {/* Form Panel */}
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
              <img src="https://www.google.com/favicon.ico" className="w-5 h-5" />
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

function TutorCard({ tutor, onBook }: { tutor: Tutor, onBook: () => void }) {
  return (
    <div role="button" tabIndex={0} className="min-w-[340px] bg-white rounded-3xl border border-slate-100 p-8 space-y-6 hover:shadow-2xl hover:shadow-blue-100/50 transition-all group relative overflow-hidden" onClick={onBook}>
      <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-bl-[60px] -mr-12 -mt-12 group-hover:bg-blue-50 transition-colors"></div>
      
      <div className="flex items-start justify-between relative z-10">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-slate-50 border-2 border-white shadow-lg overflow-hidden rotate-2 group-hover:rotate-0 transition-transform duration-500">
            <img src={tutor.avatar} alt={tutor.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          {tutor.isLive && (
            <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded-lg uppercase tracking-wider border-2 border-white animate-pulse">
              Live
            </div>
          )}
        </div>
        <div className="flex flex-col items-end">
          <div className="flex items-center gap-1 text-orange-500 font-black">
            <Star size={18} fill="currentColor" />
            <span className="text-lg">{tutor.rating}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{tutor.reviews} Reviews</span>
        </div>
      </div>

      <div className="space-y-3 relative z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">{tutor.name}</h3>
          <ShieldCheck size={14} className="text-primary" />
          {tutor.isAiRecommended && (
            <div className="bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md shadow-blue-100">
              <Cpu size={8} />
              AI
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {tutor.languages.slice(0, 2).map(l => (
            <span key={l} className="text-[10px] font-bold text-primary bg-blue-50 px-2 py-1 rounded-lg border border-blue-100/50">{l}</span>
          ))}
          {tutor.isNative && (
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100/50">Native</span>
          )}
        </div>
      </div>

      <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed italic relative z-10">
        "{tutor.bio}"
      </p>

      <div className="space-y-2 relative z-10">
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <GraduationCap size={12} className="text-primary" />
          {tutor.education?.split(',')[0]}
        </div>
        <div className="flex flex-wrap gap-1">
          {tutor.certifications?.slice(0, 1).map(c => (
            <span key={c} className="text-[9px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">{c}</span>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t border-slate-50 flex items-center justify-between relative z-10">
        <div>
          <span className="text-2xl font-black text-slate-900">${tutor.price}</span>
          <span className="text-xs text-slate-400 font-bold">/hr</span>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onBook(); }} className="bg-slate-900 text-white px-6 py-3 rounded-2xl text-sm font-black hover:bg-primary transition-all shadow-lg shadow-slate-100 active:scale-95">
          Book Trial
        </button>
      </div>
    </div>
  );
}

function TutorResultCard({ tutor, onBook }: { tutor: Tutor, onBook: (t?: Tutor) => void }) {
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 p-6 flex flex-col lg:flex-row gap-8 hover:shadow-2xl hover:shadow-blue-100/50 transition-all group relative overflow-hidden">
      {/* Compact Avatar Section */}
      <div className="flex flex-row lg:flex-col items-center lg:items-center gap-6 lg:w-48 shrink-0">
        <div className="relative">
          <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-3xl overflow-hidden shadow-xl group-hover:scale-105 transition-transform duration-500">
            <img src={tutor.avatar} alt={tutor.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          {tutor.isLive && (
            <div className="absolute -top-2 -right-2 bg-rose-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse border-2 border-white">
              Live
            </div>
          )}
        </div>
        <div className="flex flex-col items-start lg:items-center text-center lg:text-center space-y-1">
          <div className="flex items-center gap-1.5 text-slate-900 font-bold text-xs">
            <Globe size={12} className="text-slate-400" />
            {tutor.location}
          </div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{tutor.experience}</div>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-grow space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">{tutor.name}</h3>
              <div className="flex items-center gap-1 bg-blue-50 text-primary text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border border-blue-100">
                <ShieldCheck size={8} />
                Verified
              </div>
              {tutor.isAiRecommended && (
                <div className="bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Cpu size={8} />
                  AI Recommended
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tutor.languages.map(l => (
                <span key={l} className="text-[10px] font-bold text-primary bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100/50">{l}</span>
              ))}
              {tutor.specialties.slice(0, 3).map(s => (
                <span key={s} className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${s.includes('Certified') ? 'bg-teal-50 text-teal-600 border-teal-100' : 'bg-slate-50 text-slate-600 border-slate-100'}`}>{s}</span>
              ))}
            </div>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-right min-w-[120px]">
            <div className="text-2xl font-black text-slate-900 leading-none mb-0.5">${tutor.price} <span className="text-[10px] text-slate-400 font-bold uppercase">/hr</span></div>
            <div className="flex items-center justify-end gap-1 text-orange-500 font-black text-sm">
              <Star size={14} fill="currentColor" />
              <span>{tutor.rating}</span>
              <span className="text-slate-300 font-bold text-[10px]">({tutor.reviews})</span>
            </div>
          </div>
        </div>

        <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 italic">
          "{tutor.bio}"
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-slate-50">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
            <GraduationCap size={14} className="text-primary" />
            {tutor.education?.split(',')[0]}
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
            <BookOpen size={14} className="text-emerald-500" />
            {tutor.lessons.toLocaleString()} Lessons
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
            <Clock size={14} className="text-amber-500" />
            {tutor.responseTime} Response
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button onClick={() => onBook(tutor)} className="flex-grow sm:flex-grow-0 bg-primary text-white px-8 py-3 rounded-xl font-black text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95">
            Book Trial Lesson
          </button>
          <button className="px-6 py-3 rounded-xl border border-slate-100 font-bold text-slate-600 hover:bg-slate-50 transition-all text-xs">
            Message
          </button>
          <button className="p-3 rounded-xl border border-slate-100 text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all">
            <Heart size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

function PricingView({ navigate, userState }: { navigate: (v: View) => void, userState: any }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16"
    >
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Flexible Membership Plans</h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium">Subscribe to save more and gain exclusive access to premium learning materials.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PLANS.map((plan) => (
          <div key={plan.name} className={`bg-white p-10 rounded-[32px] border ${plan.name === 'Standard' ? 'border-primary ring-4 ring-blue-50' : 'border-slate-100'} flex flex-col`}>
            {plan.name === 'Standard' && <span className="bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest w-fit mb-6">Most Popular</span>}
            <h3 className="text-2xl font-black text-slate-900 mb-2">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-8">
              <span className="text-4xl font-black text-slate-900">${plan.price}</span>
              <span className="text-slate-400 font-bold">/month</span>
            </div>
            <ul className="space-y-4 mb-10 flex-grow">
              {plan.features.map(f => (
                <li key={f} className="flex items-center gap-3 text-slate-600 font-semibold">
                  <CheckCircle2 size={18} className="text-success shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <button className={`w-full py-4 rounded-2xl font-bold transition-all active:scale-[0.98] ${plan.name === 'Standard' ? 'bg-primary text-white shadow-lg shadow-blue-100' : 'bg-slate-50 text-slate-900 hover:bg-slate-100'}`}>
              Select {plan.name}
            </button>
          </div>
        ))}
      </div>
      
      <div className="bg-blue-50 p-12 rounded-[40px] flex flex-col md:flex-row items-center gap-12">
        <div className="flex-grow space-y-4">
          <h2 className="text-3xl font-black text-slate-900">Refer a Friend, Earn Tokens</h2>
          <p className="text-slate-600 font-medium">Get 100 free tokens for every friend who joins PolyGo. Tokens can be used for discounts on any package.</p>
        </div>
        <button onClick={() => navigate('dashboard')} className="bg-white text-primary px-10 py-5 rounded-2xl font-black shadow-xl shadow-blue-100 shrink-0">Get Invite Link</button>
      </div>
    </motion.div>
  );
}

function PackagesView({ navigate }: { navigate: (v: View) => void }) {
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  const applyPromo = () => {
    if (promoCode.toUpperCase() === 'FRIDAY20' || promoCode.toUpperCase() === 'INFLUENCER10') {
      setAppliedDiscount(promoCode.toUpperCase().includes('20') ? 20 : 10);
      alert(`${promoCode} applied!`);
    } else {
      alert('Invalid code');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24"
    >
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Lesson Packages</h1>
        <p className="text-xl text-slate-500 font-medium italic">Buy more, save more. Using our demand-driven system to provide you the best rates.</p>
        
        <div className="pt-6 max-w-sm mx-auto">
          <div className="flex p-2 bg-slate-100 rounded-2xl border border-slate-200">
            <input 
              type="text" 
              placeholder="Enter Promo Code" 
              className="bg-transparent px-4 focus:outline-none text-sm font-bold w-full uppercase"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
            <button 
              onClick={applyPromo}
              className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-primary transition-all whitespace-nowrap"
            >
              Apply
            </button>
          </div>
          {appliedDiscount > 0 && <p className="text-xs font-bold text-success mt-2 text-center">Discount Applied: {appliedDiscount}%</p>}
        </div>
      </div>

      <div className="space-y-12">
        <div className="flex items-center gap-4 px-2">
          <div className="w-12 h-12 bg-blue-100 text-primary rounded-xl flex items-center justify-center shrink-0">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">Private Lesson Packages</h2>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">1-on-1 Premium Intensive Learning</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PACKAGES.private.map((p) => (
            <div key={p.title} className="bg-white p-8 rounded-[32px] border border-slate-100 hover:border-primary transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-accent text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-widest">Save {p.save}</div>
              <h3 className="text-xl font-bold text-slate-900 mb-6">{p.title}</h3>
              <div className="text-5xl font-black text-slate-900 mb-2">{p.lessons} <span className="text-lg text-slate-400 font-bold uppercase tracking-widest">Lessons</span></div>
              <div className="text-2xl font-bold text-primary mb-8">${p.price}</div>
              <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold group-hover:bg-primary transition-colors">Choose Package</button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-12">
        <div className="flex items-center gap-4 px-2">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
            <Zap size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">Group Lesson Packages</h2>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Scalable Social Learning Path</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PACKAGES.group.map((p) => (
            <div key={p.title} className="bg-white p-8 rounded-[32px] border border-slate-100 hover:border-emerald-500 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-widest">Save {p.save}</div>
              <h3 className="text-xl font-bold text-slate-900 mb-6">{p.title}</h3>
              <div className="text-5xl font-black text-slate-900 mb-2">{p.lessons} <span className="text-lg text-slate-400 font-bold uppercase tracking-widest">Lessons</span></div>
              <div className="text-2xl font-bold text-emerald-600 mb-8">${p.price}</div>
              <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold group-hover:bg-emerald-600 transition-colors">Choose Package</button>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function GiftsView({ navigate }: { navigate: (v: View) => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
      className="max-w-4xl mx-auto px-4 py-16 space-y-16"
    >
      <div className="text-center space-y-6">
        <div className="w-20 h-20 bg-accent/10 text-accent mx-auto rounded-3xl flex items-center justify-center">
          <Heart size={40} fill="currentColor" />
        </div>
        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Gift the Global Language</h1>
        <p className="text-xl text-slate-500 font-medium">Buy a lesson package for your friends, family or team. Education is the best gift.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {GIFT_PACKS.map((pack) => (
          <div key={pack.lessons} className="bg-white p-8 rounded-[40px] border-2 border-slate-100 hover:border-accent group transition-all text-center">
            <h3 className="text-4xl font-black text-slate-900 mb-1">{pack.lessons}</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Lessons Gift</p>
            <div className="text-2xl font-black text-accent mb-8">${pack.price}</div>
            <button className="w-full py-4 rounded-2xl border-2 border-slate-900 text-slate-900 font-bold group-hover:bg-accent group-hover:border-accent group-hover:text-white transition-all">Buy Gift</button>
          </div>
        ))}
      </div>

      <div className="glass p-12 rounded-[40px] border border-white/40 space-y-8 bg-gradient-to-br from-blue-50 to-indigo-50">
        <h2 className="text-2xl font-black text-slate-900 text-center">Why Gift Lessons?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 border border-blue-100 shadow-sm">
              <Sparkles size={20} className="text-primary" />
            </div>
            <p className="text-slate-600 text-sm font-medium">Empower someone to reach their career goals with specialized academic coaching.</p>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 border border-blue-100 shadow-sm">
              <Zap size={20} className="text-orange-500" />
            </div>
            <p className="text-slate-600 text-sm font-medium">Instant digital delivery. Perfect for last-minute meaningful gifts.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function VocabularyView({ session, navigate, setIsAiProcessing }: { session: any, navigate: (v: View) => void, setIsAiProcessing: (v: boolean) => void }) {
  const user = session?.user;
  const [words, setWords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newWord, setNewWord] = useState({ word: '', language: 'English', meaning: '' });
  const [selectedWordIds, setSelectedWordIds] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [isGenerating, setIsGenerating] = useState(false);

  const setGenerating = (v: boolean) => {
    setIsGenerating(v);
    setIsAiProcessing(v);
  };
  const [readingText, setReadingText] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [savedReadings, setSavedReadings] = useState<any[]>([]);
  const [isLibraryLoading, setIsLibraryLoading] = useState(false);
  const readerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      fetchWords();
      fetchSavedReadings();
    }
  }, [user]);

  const openReader = (reading: any) => {
    setReadingText(JSON.stringify(reading));
    setTimeout(() => {
      readerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const fetchSavedReadings = async () => {
    setIsLibraryLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_readings')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      if (data) setSavedReadings(data);
    } catch (err) {
      console.error("Error fetching library:", err);
    } finally {
      setIsLibraryLoading(false);
    }
  };

  const saveReading = async (reading: any) => {
    if (!user) return;
    const lang = words.find(w => selectedWordIds.includes(w.id))?.language || 'English';
    try {
      const { error } = await supabase.from('saved_readings').insert([{
        user_id: user.id,
        title: reading.title,
        story: reading.story,
        translations: reading.translations,
        difficulty: difficulty,
        language: lang
      }]);
      if (error) throw error;
      alert("Reading saved successfully!");
      fetchSavedReadings();
    } catch (err: any) {
      alert("Failed to save: " + err.message);
    }
  };

  const fetchWords = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_vocabulary')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        throw error;
      }
      if (data) setWords(data);
    } catch (err: any) {
      console.error("Error fetching words:", err);
      if (err.message.includes('relation "user_vocabulary" does not exist')) {
        alert("Please make sure you have created the 'user_vocabulary' table in your Supabase database using the SQL I provided earlier.");
      } else {
        alert("Error loading vocabulary: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const addWord = async () => {
    if (!newWord.word) {
      alert("Please enter a word.");
      return;
    }
    setSaveStatus('saving');
    try {
      const { data, error } = await supabase
        .from('user_vocabulary')
        .insert([{ ...newWord, user_id: user.id }])
        .select();
      
      if (error) throw error;
      
      if (data && data[0]) {
        setWords(prev => [data[0], ...prev]);
        setNewWord(prev => ({ ...prev, word: '', meaning: '' })); // Reset word/meaning but keep language
        setSaveStatus('success');
        setTimeout(() => setSaveStatus(null), 3000);
      }
    } catch (err: any) {
      console.error("Error adding word:", err);
      alert("Failed to save word: " + err.message);
      setSaveStatus(null);
    }
  };

  const deleteWord = async (id: string) => {
    const { error } = await supabase.from('user_vocabulary').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchWords();
  };

  const toggleSelect = (id: string) => {
    if (selectedWordIds.includes(id)) {
      setSelectedWordIds(selectedWordIds.filter(i => i !== id));
    } else {
      setSelectedWordIds([...selectedWordIds, id]);
    }
  };

  const selectAllVisible = () => {
    setSelectedWordIds(words.map(w => w.id));
  };

  const clearSelection = () => {
    setSelectedWordIds([]);
  };

  const generateReading = async () => {
    if (selectedWordIds.length === 0) {
      alert("Please select at least one word.");
      return;
    }

    setGenerating(true);
    setReadingText(null);

    const selectedWords = words.filter(w => selectedWordIds.includes(w.id)).map(w => w.word);
    const language = words.find(w => selectedWordIds.includes(w.id))?.language || 'English';

    try {
      const apiKey = (process.env as any).GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("Gemini API key is missing. Please check your environment variables.");
      }
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Generate a reading content in ${language} at ${difficulty} level. 
      The content MUST include these vocabulary words: ${selectedWords.join(', ')}.
      Format the output as a JSON object with:
      - title: A catchy title
      - story: The main reading text (around 150-200 words)
      - translations: A small list of the target words with their meanings in English.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              story: { type: Type.STRING },
              translations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    meaning: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });

      setReadingText(response.text);
    } catch (err) {
      console.error("AI Generation failed:", err);
      alert("Failed to generate reading text. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const parsedReading = readingText ? JSON.parse(readingText) : null;

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-3xl font-black text-slate-900 mb-4">Auth Required</h2>
        <p className="text-slate-500 mb-8">You need to be logged in to access your personal vocabulary.</p>
        <button onClick={() => navigate('auth')} className="bg-primary text-white px-8 py-3 rounded-2xl font-bold">Log In</button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <BookOpen className="text-primary" />
            My Vocabulary
          </h1>
          <p className="text-slate-500 font-medium">Build your personal word bank and learn with AI.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-200 active:scale-95 transition-all"
        >
          {isAdding ? <X size={20} /> : <Plus size={20} />}
          {isAdding ? 'Cancel' : 'Add New Word'}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white p-8 rounded-[32px] border border-blue-100 shadow-xl shadow-blue-50/50"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Word / Phrase</label>
                <input 
                  type="text" 
                  value={newWord.word}
                  onChange={e => setNewWord({...newWord, word: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl focus:ring-2 focus:ring-primary outline-none font-bold"
                  placeholder="e.g. Serendipity"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Language</label>
                <select 
                  value={newWord.language}
                  onChange={e => setNewWord({...newWord, language: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl focus:ring-2 focus:ring-primary outline-none font-bold appearance-none"
                >
                  {LANGUAGES.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Meaning (Optional)</label>
                <input 
                  type="text" 
                  value={newWord.meaning}
                  onChange={e => setNewWord({...newWord, meaning: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl focus:ring-2 focus:ring-primary outline-none font-bold"
                  placeholder="e.g. A lucky accident"
                />
              </div>
            </div>
            <div className="mt-8 flex items-center justify-end gap-4">
              {saveStatus === 'success' && (
                <motion.span 
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-emerald-600 font-bold text-sm flex items-center gap-2"
                >
                  <CheckCircle2 size={16} /> Word Added!
                </motion.span>
              )}
              <button 
                onClick={addWord}
                disabled={saveStatus === 'saving'}
                className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black hover:bg-primary transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saveStatus === 'saving' ? 'Saving...' : 'Save Word'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Word List */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-2xl font-black text-slate-900">Saved Words ({words.length})</h2>
            <div className="flex items-center gap-4">
              {words.length > 0 && (
                <>
                  <button 
                    onClick={selectAllVisible}
                    className="text-xs font-black text-primary uppercase tracking-widest hover:underline"
                  >
                    Select All the Words
                  </button>
                  <button 
                    onClick={clearSelection}
                    className="text-xs font-black text-slate-400 uppercase tracking-widest hover:underline"
                  >
                    Clear the Selected Words
                  </button>
                </>
              )}
              {selectedWordIds.length > 0 && (
                <span className="text-[10px] font-black bg-blue-50 text-primary px-3 py-1 rounded-full uppercase tracking-widest">
                  {selectedWordIds.length} Selected
                </span>
              )}
            </div>
          </div>
          
          {loading ? (
            <div className="py-20 flex justify-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : words.length === 0 ? (
            <div className="bg-white p-20 rounded-[40px] border-2 border-dashed border-slate-100 text-center space-y-4">
              <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto text-slate-300">
                <BookOpen size={32} />
              </div>
              <p className="text-slate-400 font-bold">Your word box is empty.</p>
              <button onClick={() => setIsAdding(true)} className="text-primary font-black uppercase text-xs tracking-widest hover:underline">Start building your list</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {words.map(word => (
                <div 
                  key={word.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleSelect(word.id)}
                  className={`p-6 rounded-3xl border transition-all group relative overflow-hidden ${selectedWordIds.includes(word.id) ? 'bg-blue-50 border-primary shadow-lg shadow-blue-100' : 'bg-white border-slate-100 hover:border-slate-300'}`}
                >
                  <div className="flex justify-between items-start mb-2 relative z-10">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{word.language}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteWord(word.id); }}
                      className="text-slate-300 hover:text-rose-500 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <h4 className="text-xl font-black text-slate-900 group-hover:text-primary transition-colors relative z-10">{word.word}</h4>
                  {word.meaning && <p className="text-sm text-slate-500 font-medium mt-1 italic relative z-10">"{word.meaning}"</p>}
                  
                  {selectedWordIds.includes(word.id) && (
                    <div className="absolute top-2 right-2 scale-150 opacity-10 pointer-events-none">
                      <CheckCircle2 className="text-primary" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Generator Panel */}
        <div className="space-y-8">
          <div className="bg-slate-900 rounded-[40px] p-8 text-white space-y-8 sticky top-24">
            <div className="space-y-2 text-center">
              <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="text-primary" />
              </div>
              <h3 className="text-2xl font-black">AI Reading Lab</h3>
              <p className="text-slate-400 text-sm">Select words from your list to generate an immersive reading experience.</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Difficulty Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Beginner', 'Intermediate', 'Advanced'].map(lv => (
                    <button 
                      key={lv}
                      onClick={() => setDifficulty(lv)}
                      className={`py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${difficulty === lv ? 'bg-primary border-primary text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                    >
                      {lv}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={generateReading}
                disabled={isGenerating || selectedWordIds.length === 0}
                className="w-full bg-primary text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-blue-900/50 hover:bg-blue-600 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                {isGenerating ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Generate Content
                  </>
                )}
              </button>
              
              <div className="text-center">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {selectedWordIds.length} words selected
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Output Modal/Section */}
      <AnimatePresence>
        {parsedReading && (
          <motion.div 
            ref={readerRef}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[48px] border border-blue-100 shadow-2xl p-8 md:p-16 space-y-12"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 bg-blue-50 text-primary px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">
                  <Sparkles size={12} />
                  {parsedReading.id ? 'Saved Reading' : 'AI Generated Masterpiece'}
                </div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">{parsedReading.title}</h2>
              </div>
              <button 
                onClick={() => setReadingText(null)}
                className="p-3 bg-slate-50 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
              <div className="lg:col-span-2 space-y-8">
                <div className="text-xl text-slate-700 leading-[1.8] font-medium whitespace-pre-wrap">
                  {(() => {
                    // Extract words to highlight from the translations list (works for both live and saved)
                    const highlightWords = parsedReading.translations.map((t: any) => t.word);
                    if (highlightWords.length === 0) return parsedReading.story;
                    
                    const regex = new RegExp(`(${highlightWords.join('|')})`, 'gi');
                    return parsedReading.story.split(regex).map((part: string, i: number) => {
                      const isMatch = highlightWords.some((hw: string) => hw.toLowerCase() === part.toLowerCase());
                      return isMatch ? (
                        <span key={i} className="text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-md font-bold shadow-sm">{part}</span>
                      ) : part;
                    });
                  })()}
                </div>
              </div>
              
              <div className="space-y-8">
                <div className="bg-slate-50 rounded-[32px] p-8 space-y-6">
                  <h4 className="text-lg font-black text-slate-900 border-b border-slate-200 pb-4">Key Vocabulary</h4>
                  <div className="space-y-6">
                    {parsedReading.translations.map((t: any, i: number) => (
                      <div key={i} className="space-y-1">
                        <div className="text-lg font-black text-primary">{t.word}</div>
                        <div className="text-sm text-slate-500 font-medium">{t.meaning}</div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {!parsedReading.id && (
                  <button 
                    onClick={() => saveReading(parsedReading)}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black hover:bg-primary transition-all flex items-center justify-center gap-2"
                  >
                    <BookMarked size={16} /> Save Reading to Library
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Saved Readings Library Section */}
      <section className="space-y-8 pt-12 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Saved Reading Library</h2>
            <p className="text-slate-500 font-medium">Access your previously generated learning content.</p>
          </div>
          <div className="bg-slate-100 px-4 py-2 rounded-full text-xs font-black text-slate-500 uppercase tracking-widest">
            {savedReadings.length} Stories Archived
          </div>
        </div>

        {isLibraryLoading ? (
          <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-4 border-slate-100 border-t-primary rounded-full animate-spin"></div>
          </div>
        ) : savedReadings.length === 0 ? (
          <div className="bg-slate-50 p-20 rounded-[40px] border-2 border-dashed border-slate-200 text-center space-y-4">
            <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center mx-auto text-slate-300">
              <BookMarked size={32} />
            </div>
            <p className="text-slate-400 font-bold">Your library is currently empty.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedReadings.map((reading) => (
              <div 
                key={reading.id}
                role="button"
                tabIndex={0}
                onClick={() => openReader(reading)}
                className="bg-white p-8 rounded-[32px] border border-slate-100 hover:border-primary hover:shadow-xl hover:shadow-blue-50 transition-all group flex flex-col justify-between h-full"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{reading.language}</span>
                    <span className="bg-blue-50 text-primary text-[10px] font-black px-2 py-1 rounded uppercase">{reading.difficulty}</span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-primary transition-colors leading-tight">{reading.title}</h3>
                  <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed">{reading.story}</p>
                </div>
                <div className="pt-6 mt-6 border-t border-slate-50 flex items-center justify-between text-xs font-black text-slate-400 uppercase tracking-widest">
                  <span>{new Date(reading.created_at).toLocaleDateString()}</span>
                  <div className="flex items-center gap-1 group-hover:text-primary transition-colors">
                    Read Now <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}


function PracticeTestsView({ 
  session, 
  navigate, 
  retrievalStats, 
  setRetrievalStats, 
  updateStatsWithXP, 
  setIsAiProcessing,
  setPolyStatus,
  view,
  isAiProcessing,
  polyStatus
}: { 
  session: any, 
  navigate: (v: View) => void, 
  retrievalStats: any, 
  setRetrievalStats: any, 
  updateStatsWithXP: any,
  setIsAiProcessing: (v: boolean) => void,
  setPolyStatus: (s: 'idle' | 'correct' | 'wrong' | 'levelUp') => void,
  view: string,
  isAiProcessing: boolean,
  polyStatus: 'idle' | 'correct' | 'wrong' | 'levelUp'
}) {
  const [step, setStep] = useState<'landing' | 'selection' | 'interface' | 'results' | 'retrieval-selection' | 'retrieval-scenarios' | 'retrieval-practice' | 'retrieval-feedback' | 'retrieval-path' | 'retrieval-role'>('landing');
  const [mode, setMode] = useState<'tests' | 'retrieval'>('tests');
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<any>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [dynamicQuestions, setDynamicQuestions] = useState<any[]>([]);
  const [isFeedbackScaled, setIsFeedbackScaled] = useState(false);

  const setGenerating = (v: boolean) => {
    setIsGenerating(v);
    setIsAiProcessing(v);
  };
  
  // Retrieval states
  const [retrievalConfig, setRetrievalConfig] = useState<{ 
    language: string, 
    level: string, 
    context: string,
    path: 'direct' | 'job' | null,
    role: string | null 
  }>({ 
    language: 'English', 
    level: 'Beginner', 
    context: 'Daily Conversation',
    path: null,
    role: null
  });
  const [availableScenarios, setAvailableScenarios] = useState<any[]>([]);
  const [activeScenario, setActiveScenario] = useState<any>(null);
  const [retrievalDialogue, setRetrievalDialogue] = useState<any[]>([]);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
  const [userRetrievalInput, setUserRetrievalInput] = useState('');
  const [retrievalFeedback, setRetrievalFeedback] = useState<any>(null);

  const xpPerLevel = 500;
  const progressPercent = ((retrievalStats.xp % xpPerLevel) / xpPerLevel) * 100;

  const submitRetrievalTurn = async () => {
    const currentTurn = retrievalDialogue[currentTurnIndex];
    
    if (currentTurn.type === 'practice') {
      if (!userRetrievalInput.trim()) return;
      
      setGenerating(true);
      try {
        const apiKey = (process.env as any).GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `Evaluate our language learning retrieval write.
        Context: "${activeScenario?.title}".
        Target Answer: "${currentTurn.gap}".
        User Answer: "${userRetrievalInput}".
        Check for semantic correctness and grammar. Allow small natural variations.
        Output JSON with: correct (boolean), perfect (boolean), suggestion (if not perfect), explanation (why this phrase works), alternatives (list of strings).`;
        
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: prompt,
          config: { responseMimeType: "application/json" }
        });
        
        const feedback = JSON.parse(response.text || '{}');
        setRetrievalFeedback(feedback);
        
        // Store user answer in turn object
        const updatedDialogue = [...retrievalDialogue];
        updatedDialogue[currentTurnIndex].userAnswer = userRetrievalInput;
        setRetrievalDialogue(updatedDialogue);
        
        setStep('retrieval-feedback');
        const xpEarned = feedback.perfect ? 100 : feedback.correct ? 50 : 0;
        
        // Trigger Poly Animation
        if (feedback.correct) {
          setPolyStatus('correct');
        } else {
          setPolyStatus('wrong');
        }
        setTimeout(() => setPolyStatus('idle'), 3000);
        
        // Removed XP awarding as per user request for practice tests
        
      } catch (err) {
        console.error("Feedback failed:", err);
      } finally {
        setGenerating(false);
      }
    } else {
      if (currentTurnIndex < retrievalDialogue.length - 1) {
        setCurrentTurnIndex(prev => prev + 1);
      } else {
        const finalRetrievalScore = retrievalStats.total > 0 
          ? Math.round((retrievalStats.correct / retrievalStats.total) * 100) 
          : 100;
        setScore(finalRetrievalScore);
        setStep('results');
      }
    }
  };

  const timerRef = useRef<any>(null);

  const tests = [
    { id: 'en-gen', name: 'English General', category: 'Direct Language', language: 'English', icon: <Globe className="text-blue-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'es-gen', name: 'Spanish General', category: 'Direct Language', language: 'Spanish', icon: <Globe className="text-amber-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'fr-gen', name: 'French General', category: 'Direct Language', language: 'French', icon: <Globe className="text-blue-400" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'de-gen', name: 'German General', category: 'Direct Language', language: 'German', icon: <Globe className="text-slate-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'it-gen', name: 'Italian General', category: 'Direct Language', language: 'Italian', icon: <Globe className="text-emerald-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'pt-gen', name: 'Portuguese General', category: 'Direct Language', language: 'Portuguese', icon: <Globe className="text-green-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'ru-gen', name: 'Russian General', category: 'Direct Language', language: 'Russian', icon: <Globe className="text-red-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'ja-gen', name: 'Japanese General', category: 'Direct Language', language: 'Japanese', icon: <Globe className="text-pink-500" />, desc: 'Grammar, Vocab & Reading' },
    
    { id: 'biz-en', name: 'Business English', category: 'Job-Specific', language: 'English', icon: <Briefcase className="text-indigo-500" />, desc: 'Professional Terminology' },
    { id: 'med-en', name: 'Medical English', category: 'Job-Specific', language: 'English', icon: <Stethoscope className="text-rose-500" />, desc: 'Healthcare Terminology' },
    { id: 'it-en', name: 'IT English', category: 'Job-Specific', language: 'English', icon: <Cpu className="text-cyan-500" />, desc: 'Tech & Development' },
    { id: 'eng-en', name: 'Engineering English', category: 'Job-Specific', language: 'English', icon: <Settings className="text-slate-500" />, desc: 'Technical Engineering' },
    { id: 'law-en', name: 'Legal English', category: 'Job-Specific', language: 'English', icon: <Scale className="text-amber-700" />, desc: 'Law & Contracts' },
    { id: 'fin-en', name: 'Financial English', category: 'Job-Specific', language: 'English', icon: <Coins className="text-yellow-600" />, desc: 'Finance & Banking' },
    { id: 'tour-es', name: 'Tourism Spanish', category: 'Job-Specific', language: 'Spanish', icon: <Plane className="text-orange-500" />, desc: 'Travel & Hospitality' },
    { id: 'tech-de', name: 'Technical German', category: 'Job-Specific', language: 'German', icon: <Cpu className="text-blue-900" />, desc: 'Industrial & Tech' },
  ];

  const difficulties = [
    { level: 'Beginner', questions: 10, time: 5, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { level: 'Intermediate', questions: 12, time: 8, color: 'text-blue-600', bg: 'bg-blue-50' },
    { level: 'Advanced', questions: 15, time: 10, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const startTest = async (test: any, difficulty: any) => {
    setIsGenerating(true);
    setSelectedTest(test);
    setSelectedDifficulty(difficulty);
    setAnswers({});
    setCurrentQuestionIndex(0);

    try {
      const apiKey = (process.env as any).GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("Gemini API key is missing.");
      }
      
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Generate a language proficiency test in ${test.language} for the category '${test.name}' and level '${difficulty.level}'. 
      The test must have exactly ${difficulty.questions} questions.
      Include a mix of 'multiple-choice' and 'fill-in-the-blank' questions.
      Output JSON with "questions" array. Each question should have: type (multiple-choice or fill-in-the-blank), question, options (array of strings if multiple choice), correct (index 0-3), correctAnswer (string if fill-in), hint.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      const text = response.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const data = JSON.parse(jsonMatch ? jsonMatch[0] : '{}');
      
      setDynamicQuestions(data.questions);
      setStep('interface');
      setTimeLeft(difficulty.time * 60);
      
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            submitTestAutomatically(data.questions);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: any) {
      console.error("Test generation error:", err);
      alert("Failed to generate test: " + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const submitTestAutomatically = (questions: any[]) => {
    let correctCount = 0;
    questions.forEach((q: any, i) => {
      if (q.type === 'multiple-choice') {
        if (answers[i] === q.correct) correctCount++;
      } else if (q.type === 'fill-in-the-blank') {
        if (answers[i]?.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()) correctCount++;
      }
    });
    const finalScore = Math.round((correctCount / questions.length) * 100);
    setScore(finalScore);
    setStep('results');
  };

  const submitTest = async () => {
    clearInterval(timerRef.current);
    
    let correctCount = 0;
    dynamicQuestions.forEach((q: any, i) => {
      if (q.type === 'multiple-choice') {
        if (answers[i] === q.correct) correctCount++;
      } else if (q.type === 'fill-in-the-blank') {
        if (answers[i]?.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()) correctCount++;
      }
    });
    
    const finalScore = Math.round((correctCount / dynamicQuestions.length) * 100);
    setScore(finalScore);
    setStep('results');

    if (session?.user) {
      await supabase.from('test_results').insert([{
        user_id: session.user.id,
        test_name: selectedTest.name,
        category: selectedTest.category,
        language: selectedTest.language,
        difficulty: selectedDifficulty.level,
        score: finalScore,
        total_questions: dynamicQuestions.length
      }]);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <AnimatePresence mode="wait">
        {step === 'landing' && (
          <motion.div 
            key="landing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-12"
          >
            <div className="text-center space-y-4">
              <h1 className="text-5xl font-black text-slate-900 tracking-tight">Practice Test & Conversation</h1>
              <p className="text-slate-500 text-lg max-w-2xl mx-auto">
                Validate your skills with our industry-standard tests and conversation practice. Choose a general language track or a job-specific professional assessment.
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="flex justify-center">
              <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center shadow-inner">
                <button 
                  onClick={() => setMode('tests')}
                  className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === 'tests' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Assessment Tests
                </button>
                <button 
                  onClick={() => setMode('retrieval')}
                  className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === 'retrieval' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Retrieval Writing
                </button>
              </div>
            </div>

            {mode === 'tests' ? (
              <div className="space-y-16">
                <div className="space-y-8">
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                    <Globe className="text-primary" />
                    Direct Language Tracks
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {tests.filter(t => t.category === 'Direct Language').map((test) => (
                      <div key={test.id} role="button" tabIndex={0} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group" onClick={() => { setSelectedTest(test); setStep('selection'); }}>
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                          {test.icon}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">{test.name}</h3>
                        <p className="text-sm text-slate-500 mb-6">{test.desc}</p>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedTest(test); setStep('selection'); }}
                          className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-primary transition-colors"
                        >
                          Start Test
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-8">
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                    <Briefcase className="text-primary" />
                    Job-Specific Professional Assessment
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {tests.filter(t => t.category === 'Job-Specific').map((test) => (
                      <div key={test.id} role="button" tabIndex={0} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group" onClick={() => { setSelectedTest(test); setStep('selection'); }}>
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                          {test.icon}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">{test.name}</h3>
                        <p className="text-sm text-slate-500 mb-6">{test.desc}</p>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedTest(test); setStep('selection'); }}
                          className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-primary transition-colors"
                        >
                          Start Test
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-6xl mx-auto space-y-12">
                {/* MISSION HUD OVERVIEW */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  <div className="bg-game-purple p-8 border-4 border-black shadow-game relative group overflow-hidden">
                    <div className="absolute top-0 right-0 p-2 opacity-20"><Target size={48} /></div>
                    <div className="space-y-2 relative z-10">
                      <div className="text-[10px] font-game text-white/60">AVG ACCURACY</div>
                      <div className="text-4xl font-game text-white">
                        {retrievalStats.total > 0 ? Math.round((retrievalStats.correct / retrievalStats.total) * 100) : 0}%
                      </div>
                      <div className="w-full h-3 bg-black/40 border-2 border-white/20">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${retrievalStats.total > 0 ? (retrievalStats.correct / retrievalStats.total) * 100 : 0}%` }}
                          className="h-full bg-game-yellow"
                        />
                      </div>
                      <div className="text-[8px] font-game text-white/40">{retrievalStats.correct} / {retrievalStats.total} CORRECT ANSWERS</div>
                    </div>
                  </div>

                  <div className="bg-game-pink p-8 border-4 border-black shadow-game flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="text-[10px] font-game text-white/60">TOTAL MISSIONS</div>
                      <div className="text-3xl font-game text-white">{Math.floor(retrievalStats.total / 5)}</div>
                    </div>
                    <CheckCircle2 className="text-white" size={32} />
                  </div>

                  <div className="bg-white p-8 border-4 border-black shadow-game flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="text-[10px] font-game text-slate-400">WIN STREAK</div>
                      <div className="text-3xl font-game text-black">{retrievalStats.streak}</div>
                    </div>
                    <Zap fill="#F97316" className="text-accent" size={32} />
                  </div>

                  <div className="bg-game-yellow p-8 border-4 border-black shadow-game flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="text-[10px] font-game text-black/40">SCENARIOS</div>
                      <div className="text-3xl font-game text-black">12/48</div>
                    </div>
                    <Globe className="text-black/20" size={32} />
                  </div>
                </div>

                {/* GAME HUB MAIN PANEL */}
                <div className="bg-white border-4 border-black shadow-game overflow-hidden">
                  <div className="p-12 lg:p-20 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div className="space-y-8">
                      <div className="space-y-4">
                        <h2 className="text-4xl font-game text-black leading-tight">THE PRACTICE HUB</h2>
                        <p className="text-slate-500 font-pixel leading-relaxed">
                          EMBARK ON MISSIONS. FILL THE GAPS. <br />
                          MASTER YOUR CAREER VOICEOVER.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-6 border-2 border-slate-100 flex items-center gap-4">
                          <CheckCircle2 className="text-success" />
                          <span className="text-xs font-game">AI-EVALUATED</span>
                        </div>
                        <div className="bg-slate-50 p-6 border-2 border-slate-100 flex items-center gap-4">
                          <Target className="text-accent" />
                          <span className="text-xs font-game">CAREER FOCUS</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => setStep('retrieval-path')}
                        className="w-full bg-game-purple text-white py-6 border-4 border-black shadow-game font-game text-xl hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group"
                      >
                        <Play size={24} fill="currentColor" />
                        START MISSION
                      </button>
                    </div>

                    <div className="relative flex justify-center">
                      {/* Character Preview */}
                      <div className="w-64 h-64 bg-game-purple/10 border-4 border-black border-dashed rounded-full flex items-center justify-center overflow-visible">
                        <PolyCompanion 
                          view={view} 
                          level={retrievalStats.level} 
                          xp={retrievalStats.xp} 
                          isGenerating={isAiProcessing} 
                          status={polyStatus}
                          scale={1.8}
                          position="relative"
                        />
                      </div>
                      <div className="absolute -bottom-4 bg-white border-4 border-black px-6 py-2 font-game text-xs shadow-game uppercase">
                        EGE KAYA
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {step === 'selection' && (
          <motion.div 
            key="selection"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-3xl mx-auto space-y-8"
          >
            <button onClick={() => setStep('landing')} className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-primary transition-colors">
              <ChevronLeft size={16} />
              Back to Center
            </button>
            
            <div className="bg-white p-12 rounded-[40px] border border-slate-100 shadow-sm text-center space-y-8">
              <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto text-primary">
                {selectedTest.icon}
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-slate-900">{selectedTest.name} Assessment</h2>
                <p className="text-slate-500">Select your proficiency level to begin the timed test.</p>
              </div>

            <div className="grid grid-cols-1 gap-4">
                {difficulties.map((diff) => (
                  <button 
                    key={diff.level}
                    disabled={isGenerating}
                    onClick={() => startTest(selectedTest, diff)}
                    className="flex items-center justify-between p-6 rounded-2xl border border-slate-100 hover:border-primary hover:bg-slate-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="flex items-center gap-4">
                      {isGenerating ? (
                        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-xl animate-spin" />
                      ) : (
                        <div className={`w-10 h-10 ${diff.bg} ${diff.color} rounded-xl flex items-center justify-center font-black text-xs`}>
                          {diff.level[0]}
                        </div>
                      )}
                      <div className="text-left">
                        <div className="font-bold text-slate-900">{isGenerating ? 'Generating Test...' : diff.level}</div>
                        <div className="text-xs text-slate-400 font-medium">{diff.questions} Questions • {diff.time} Minutes</div>
                      </div>
                    </div>
                    {isGenerating ? null : <ChevronRight className="text-slate-300 group-hover:text-primary transition-colors" />}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {step === 'interface' && (
          <motion.div 
            key="interface"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto space-y-8"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="text-sm font-black text-primary bg-blue-50 px-3 py-1 rounded-lg">
                  Question {currentQuestionIndex + 1}/{dynamicQuestions.length}
                </div>
                <div className="text-sm font-bold text-slate-400">
                  {selectedTest.name} • {selectedDifficulty.level}
                </div>
              </div>
              <div className="flex items-center gap-2 text-rose-500 font-black">
                <Timer size={18} />
                {formatTime(timeLeft)}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${((currentQuestionIndex + 1) / dynamicQuestions.length) * 100}%` }}
              />
            </div>

            {/* Question Card */}
            <div className="bg-white p-12 rounded-[40px] border border-slate-100 shadow-sm space-y-12">
              <h3 className="text-2xl font-bold text-slate-900 leading-tight">
                {dynamicQuestions[currentQuestionIndex].question}
              </h3>

              {dynamicQuestions[currentQuestionIndex].type === 'multiple-choice' ? (
                <div className="grid grid-cols-1 gap-4">
                  {dynamicQuestions[currentQuestionIndex].options.map((option: any, i: number) => (
                    <button 
                      key={i}
                      onClick={() => setAnswers({ ...answers, [currentQuestionIndex]: i })}
                      className={`p-6 rounded-2xl border-2 text-left transition-all flex items-center gap-4 ${
                        answers[currentQuestionIndex] === i 
                          ? 'border-primary bg-blue-50 text-primary' 
                          : 'border-slate-50 hover:border-slate-200 text-slate-600'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-sm ${
                        answers[currentQuestionIndex] === i ? 'border-primary bg-primary text-white' : 'border-slate-200'
                      }`}>
                        {String.fromCharCode(65 + i)}
                      </div>
                      <span className="font-bold">{option}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <input 
                    type="text"
                    placeholder="Type your answer here..."
                    value={answers[currentQuestionIndex] || ''}
                    onChange={(e) => setAnswers({ ...answers, [currentQuestionIndex]: e.target.value })}
                    className="w-full p-6 rounded-2xl border-2 border-slate-100 focus:border-primary focus:ring-4 focus:ring-blue-50 outline-none transition-all font-bold text-lg"
                  />
                  <p className="text-xs text-slate-400 font-medium italic">Hint: {dynamicQuestions[currentQuestionIndex].hint}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-8 border-t border-slate-50">
                <button 
                  disabled={currentQuestionIndex === 0}
                  onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                  className="px-8 py-3 rounded-xl font-bold text-slate-400 hover:text-slate-900 disabled:opacity-0 transition-all disabled:cursor-default"
                >
                  Previous
                </button>
                {currentQuestionIndex === dynamicQuestions.length - 1 ? (
                  <button 
                    onClick={submitTest}
                    className="px-12 py-4 bg-primary text-white rounded-2xl font-black shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
                  >
                    Submit Test
                  </button>
                ) : (
                  <button 
                    onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                    className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-primary transition-all active:scale-95"
                  >
                    Next Question
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {step === 'results' && (
          <motion.div 
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-4xl mx-auto space-y-12"
          >
            <div className="bg-white border-4 border-black shadow-game overflow-hidden">
               <div className="bg-game-purple p-8 text-center border-b-4 border-black">
                  <h2 className="text-4xl font-game text-white leading-tight drop-shadow-sm">MISSION ACCOMPLISHED</h2>
                  <p className="text-sm font-pixel text-white/70">SHARPENING YOUR FLUENCY ONE MISSION AT A TIME.</p>
               </div>
               
               <div className="p-12 space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                     <div className="bg-slate-50 border-4 border-black p-8 text-center space-y-4 shadow-game hover:translate-y-1 transition-transform">
                        <div className="text-[10px] font-game text-slate-400 uppercase">PRECISION</div>
                        <div className="text-4xl font-game text-black">{score}%</div>
                        <div className="w-full h-2 bg-black/5">
                           <div className="h-full bg-success" style={{ width: `${score}%` }} />
                        </div>
                     </div>
                     <div className="bg-white border-4 border-black p-8 text-center space-y-4 shadow-game">
                        <div className="text-[10px] font-game text-slate-400 uppercase">STATUS</div>
                        <div className="text-3xl font-game text-primary">COMPLETED</div>
                        <div className="text-[10px] font-pixel text-slate-500 italic">MISSION RATIFIED</div>
                     </div>
                     <div className="bg-slate-50 border-4 border-black p-8 text-center space-y-4 shadow-game">
                        <div className="text-[10px] font-game text-slate-400 uppercase">RANK</div>
                        <div className="text-2xl font-game text-game-pink">
                           {score >= 80 ? 'S-TIER' : score >= 50 ? 'A-TIER' : 'B-TIER'}
                        </div>
                     </div>
                  </div>

                  <div className="bg-black text-white p-8 border-4 border-black shadow-game flex items-center justify-between">
                     <div className="space-y-1">
                        <div className="text-[10px] font-game text-white/50 uppercase">MISSION FEEDBACK</div>
                        <p className="font-pixel text-lg">
                           {score >= 80 ? 'EXCEPTIONAL WORK. YOU ARE MASTERING THE RETRIEVAL MECHANIC.' : 
                            score >= 50 ? 'GOOD MISSION. KEEP PRACTICING TO UNLOCK LEGENDARY CONTENT.' : 
                            'MISSION COMPLETE. REVIEW YOUR GAPS TO IMPROVE PRECISION.'}
                        </p>
                     </div>
                     <Zap size={48} className="text-game-yellow animate-bounce" fill="currentColor" />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-6">
                    <button 
                      onClick={() => {
                        setStep('landing');
                        setRetrievalDialogue([]);
                        setCurrentTurnIndex(0);
                        setUserRetrievalInput('');
                      }}
                      className="flex-1 py-6 bg-white text-black border-4 border-black font-game text-sm shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                    >
                      RETURN TO HUB
                    </button>
                    <button 
                      onClick={() => navigate('dashboard')}
                      className="flex-1 py-6 bg-game-purple text-white border-4 border-black font-game text-sm shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3"
                    >
                      VIEW DASHBOARD <ArrowRight size={20} />
                    </button>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {step === 'retrieval-path' && (
          <motion.div 
            key="retrieval-path"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-4xl mx-auto space-y-12"
          >
            <button onClick={() => setStep('landing')} className="flex items-center gap-4 text-xs font-game text-slate-400 hover:text-black transition-colors">
              <ChevronLeft size={16} /> BACK TO HUB
            </button>

            <div className="text-center space-y-4">
              <h2 className="text-4xl font-game text-black leading-tight drop-shadow-sm">CHOOSE YOUR PATH</h2>
              <p className="text-sm font-pixel text-slate-500 max-w-xl mx-auto">EVERYDAY FLUENCY OR PROFESSIONAL CAREER DOMINANCE?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8">
              <button 
                onClick={() => {
                  setRetrievalConfig(prev => ({ ...prev, path: 'direct', role: null, context: 'Daily Conversation' }));
                  setStep('retrieval-selection');
                }}
                className="group relative bg-white p-12 border-4 border-black shadow-game hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all text-center flex flex-col items-center gap-10 duration-300"
              >
                <div className="w-24 h-24 bg-game-purple/10 text-game-purple border-4 border-black shadow-game flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Globe size={48} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-game text-black">DIRECT</h3>
                  <p className="text-xs font-pixel text-slate-500">DAILY CHATS, TRAVEL, AND SOCIAL LIFE MISSIONS.</p>
                </div>
                <div className="mt-4 px-10 py-4 bg-game-purple text-white border-2 border-black font-game text-[10px] tracking-[0.2em] uppercase">
                  ENTER PATH
                </div>
              </button>

              <button 
                onClick={() => {
                  setRetrievalConfig(prev => ({ ...prev, path: 'job' }));
                  setStep('retrieval-role');
                }}
                className="group relative bg-white p-12 border-4 border-black shadow-game hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all text-center flex flex-col items-center gap-10 duration-300"
              >
                <div className="w-24 h-24 bg-game-pink/10 text-game-pink border-4 border-black shadow-game flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Briefcase size={48} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-game text-black">JOB-MODE</h3>
                  <p className="text-xs font-pixel text-slate-500">PRO MEETINGS, INTERVIEWS, AND CAREER MISSIONS.</p>
                </div>
                <div className="mt-4 px-10 py-4 bg-game-pink text-white border-2 border-black font-game text-[10px] tracking-[0.2em] uppercase">
                  PICK CAREER
                </div>
              </button>
            </div>
          </motion.div>
        )}

        {step === 'retrieval-role' && (
          <motion.div 
            key="retrieval-role"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-5xl mx-auto space-y-12"
          >
            <button onClick={() => setStep('retrieval-path')} className="flex items-center gap-4 text-xs font-game text-slate-400 hover:text-black transition-colors">
              <ChevronLeft size={16} /> BACK TO PATH
            </button>

            <div className="text-center space-y-4">
              <h2 className="text-4xl font-game text-black leading-tight drop-shadow-sm">SELECT YOUR ROLE</h2>
              <p className="text-sm font-pixel text-slate-500 max-w-xl mx-auto uppercase">TAILOR YOUR MISSIONS TO YOUR PROFESSIONAL IDENTITY.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 pt-4">
              {CAREER_ROLES.map((role) => (
                <button 
                  key={role.id}
                  onClick={() => {
                    setRetrievalConfig(prev => ({ ...prev, role: role.name, context: 'Professional Introduction' }));
                    setStep('retrieval-selection');
                  }}
                  className="bg-white p-10 border-4 border-black shadow-game hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all text-left flex flex-col gap-8 group"
                >
                  <div className="w-16 h-16 bg-slate-100 text-slate-400 group-hover:bg-black group-hover:text-game-yellow border-4 border-black shadow-game flex items-center justify-center transition-all">
                    {role.icon}
                  </div>
                  <h3 className="text-lg font-game text-black leading-tight">{role.name}</h3>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-[8px] font-game text-game-pink uppercase tracking-widest bg-rose-50 px-3 py-1.5 border border-black italic">SELECT</span>
                    <ArrowRight size={20} className="text-black/20 group-hover:text-black transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 'retrieval-selection' && (
          <motion.div 
            key="retrieval-selection"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-5xl mx-auto space-y-12"
          >
            <button onClick={() => retrievalConfig.path === 'job' ? setStep('retrieval-role') : setStep('retrieval-path')} className="flex items-center gap-4 text-xs font-game text-slate-400 hover:text-black transition-colors">
              <ChevronLeft size={16} /> BACK TO {retrievalConfig.path === 'job' ? 'ROLES' : 'PATH'}
            </button>
            
            <div className="bg-white border-4 border-black shadow-game overflow-hidden">
              <div className="bg-black p-4 flex items-center justify-between">
                <div className="text-[10px] font-game text-white uppercase tracking-widest flex items-center gap-2">
                   MISSION CONFIGURATION
                </div>
                <div className="w-16 h-4 bg-game-purple/30 border border-white/10" />
              </div>
              
              <div className="p-12 space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-6">
                    <label className="text-[10px] font-game text-slate-400 uppercase tracking-widest flex items-center gap-2">
                       TARGET LANGUAGE
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      {['English', 'Spanish', 'French', 'German', 'Japanese', 'Turkish'].map(lang => (
                        <button 
                          key={lang}
                          onClick={() => setRetrievalConfig(prev => ({ ...prev, language: lang }))}
                          className={`py-4 px-6 border-4 font-game text-[10px] transition-all flex items-center justify-between ${retrievalConfig.language === lang ? 'bg-game-purple border-black text-white shadow-game transform -translate-x-1 -translate-y-1' : 'bg-white border-slate-100 text-slate-400 hover:border-black'}`}
                        >
                          {lang}
                          {retrievalConfig.language === lang && <Check size={12} />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <label className="text-[10px] font-game text-slate-400 uppercase tracking-widest flex items-center gap-2">
                       PRACTICE CONTEXT
                    </label>
                    <div className="grid grid-cols-1 gap-4 max-h-[350px] overflow-y-auto pr-4 custom-scrollbar">
                      {(retrievalConfig.path === 'job' ? [
                        `${retrievalConfig.role} Interview`,
                        'Client Presentation',
                        'Internal Team Sync',
                        'Industry Conference',
                        'Project Proposal',
                        'Crisis Management'
                      ] : [
                        'At the Restaurant',
                        'Directions & Travel',
                        'Meeting Friends',
                        'Hotel Check-in',
                        'Hobbies & Life',
                        'Market Shopping'
                      ]).map(ctx => (
                        <button 
                          key={ctx}
                          onClick={() => setRetrievalConfig(prev => ({ ...prev, context: ctx }))}
                          className={`py-6 px-8 border-4 font-game text-[10px] text-left transition-all flex items-center justify-between ${retrievalConfig.context === ctx ? 'bg-game-pink border-black text-white shadow-game transform -translate-x-1 -translate-y-1' : 'bg-white border-slate-100 text-slate-400 hover:border-black'}`}
                        >
                          {ctx}
                          {retrievalConfig.context === ctx && <Target size={12} />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-8 items-center pt-8 border-t-2 border-black/5">
                    <div className="flex-1 space-y-2">
                       <div className="text-[8px] font-game text-slate-400 italic font-bold uppercase">
                         CURRENT RANK: {retrievalStats.level < 5 ? 'NOVICE' : retrievalStats.level < 10 ? 'VETERAN' : 'ELITE'}
                       </div>
                       <div className="text-[10px] font-game text-black uppercase">
                         {retrievalStats.level >= 5 ? 'NEW LEVELS UNLOCKED! CHOOSE YOUR DIFFICULTY.' : `REACH LEVEL 5 TO UNLOCK INTERMEDIATE MISSIONS (CURRENT LVL: ${retrievalStats.level}).`}
                       </div>
                    </div>
                    {retrievalStats.level >= 5 && (
                      <div className="flex gap-4">
                        {['Beginner', 'Intermediate', 'Advanced'].map(lvl => {
                          const isLocked = lvl === 'Intermediate' ? retrievalStats.level < 5 : lvl === 'Advanced' ? retrievalStats.level < 10 : false;
                          if (isLocked) return (
                            <div key={lvl} className="px-4 py-2 border-2 border-slate-200 text-slate-300 font-game text-[8px] cursor-not-allowed flex items-center gap-2">
                              <ShieldCheck size={10} /> {lvl}
                            </div>
                          );
                          return (
                            <button 
                              key={lvl}
                              onClick={() => setRetrievalConfig(prev => ({ ...prev, level: lvl }))}
                              className={`px-4 py-2 border-2 border-black font-game text-[8px] transition-all ${retrievalConfig.level === lvl ? 'bg-black text-white shadow-game' : 'bg-white text-black hover:bg-slate-50'}`}
                            >
                              {lvl}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <button 
                     onClick={async () => {
                       setGenerating(true);
                       try {
                         const apiKey = (process.env as any).GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
                         const ai = new GoogleGenAI({ apiKey });
                         const roleContext = retrievalConfig.path === 'job' ? `professional career as a ${retrievalConfig.role}` : 'everyday life';
                         const prompt = `Generate 4 realistic dialogue scenarios for learning ${retrievalConfig.language} at ${retrievalConfig.level} level for a ${roleContext}, focusing on the context: "${retrievalConfig.context}". Output JSON with a "scenarios" array, each having: id, title, description.`;
                        
                        const response = await ai.models.generateContent({
                          model: "gemini-3-flash-preview",
                          contents: prompt,
                          config: { responseMimeType: "application/json" }
                        });
                        const text = response.text || '';
                        const jsonMatch = text.match(/\{[\s\S]*\}/);
                        const data = JSON.parse(jsonMatch ? jsonMatch[0] : '{}');
                        setAvailableScenarios(data.scenarios || []);
                        setStep('retrieval-scenarios');
                      } catch (err) {
                        console.error("Failed to generate scenarios:", err);
                      } finally {
                        setGenerating(false);
                      }
                    }}
                    disabled={isGenerating}
                    className="w-full md:w-auto px-16 py-6 bg-game-purple text-white border-4 border-black shadow-game font-game text-sm hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 disabled:opacity-50"
                  >
                    {isGenerating ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" /> : <Play size={18} fill="currentColor" />}
                    {isGenerating ? "INITIALIZING..." : "LAUNCH AI MISSION"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'retrieval-scenarios' && (
          <motion.div 
            key="retrieval-scenarios"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto space-y-12"
          >
            <div className="flex items-center justify-between">
              <button onClick={() => setStep('retrieval-selection')} className="flex items-center gap-4 text-xs font-game text-slate-400 hover:text-black transition-colors">
                <ChevronLeft size={16} /> CHANGE MISSION PARAMS
              </button>
              
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 bg-black text-white px-4 py-2 border-2 border-black shadow-game">
                  <Star fill="#FDE047" size={12} />
                  <span className="text-[10px] font-game">XP: {retrievalStats.xp}</span>
                </div>
                <div className="flex items-center gap-2 bg-game-pink text-white px-4 py-2 border-2 border-black shadow-game">
                  <Zap fill="white" size={12} />
                  <span className="text-[10px] font-game">S: {retrievalStats.streak}</span>
                </div>
              </div>
            </div>

            <div className="text-center space-y-4">
              <h2 className="text-4xl font-game text-black drop-shadow-sm">MISSION SELECT</h2>
              <p className="text-xs font-pixel text-slate-500 uppercase tracking-widest">UNLOCKED SCENARIOS FOR {retrievalConfig.language} - LVL {retrievalStats.level}</p>
            </div>

            {/* SCENARIO MAP / GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {availableScenarios.map((scenario, index) => (
                <button 
                  key={scenario.id}
                  onClick={async () => {
                    setGenerating(true);
                    setActiveScenario(scenario);
                    try {
                      const apiKey = (process.env as any).GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
                      const ai = new GoogleGenAI({ apiKey });
                      const prompt = `Create a dialogue-based retrieval writing exercise for the scenario "${scenario.title}" (${scenario.description}). 
                      Language: ${retrievalConfig.language}, Level: ${retrievalConfig.level}.
                      The dialogue should have 6 turns. At least 3 turns must be "User" turns where there is a gap (represented as "______") for the user to fill.
                      The turn object should have: speaker, text (with gap if practice turn), gap (the correct answer), hint, type (info or practice).
                      Output JSON with "dialogue" array.`;
                      
                      const response = await ai.models.generateContent({
                        model: "gemini-3-flash-preview",
                        contents: prompt,
                        config: { responseMimeType: "application/json" }
                      });
                      const text = response.text || '';
                      const jsonMatch = text.match(/\{[\s\S]*\}/);
                      const data = JSON.parse(jsonMatch ? jsonMatch[0] : '{}');
                      setRetrievalDialogue(data.dialogue || []);
                      setCurrentTurnIndex(0);
                      setStep('retrieval-practice');
                    } catch (err) {
                      console.error("Failed to generate dialogue:", err);
                    } finally {
                      setGenerating(false);
                    }
                  }}
                  className="bg-white border-4 border-black p-10 shadow-game hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all text-left flex items-start gap-8 relative group h-full"
                >
                  <div className="w-16 h-16 bg-game-purple text-white border-4 border-black shadow-game flex items-center justify-center shrink-0 font-game text-xl group-hover:scale-110 transition-transform">
                    {index + 1}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xl font-game text-black drop-shadow-sm">{scenario.title}</h3>
                    <p className="text-xs font-pixel text-slate-500 leading-relaxed uppercase">{scenario.description}</p>
                    <div className="flex items-center gap-4">
                      <div className="px-3 py-1.5 bg-success/10 text-success border border-success/20 text-[8px] font-game uppercase">UNLOCKED</div>
                      <div className="text-[8px] font-game text-slate-400">+100 XP REWARD</div>
                    </div>
                  </div>
                  <ArrowRight size={24} className="absolute bottom-10 right-10 text-black/10 group-hover:text-black transition-colors" />
                </button>
              ))}

              {/* MOCK LOCKED SCENARIOS */}
              {[1, 2].map((_, i) => (
                <div 
                  key={`locked-${i}`}
                  className="bg-slate-50 border-4 border-slate-200 p-10 text-left flex items-start gap-8 relative opacity-50 cursor-not-allowed grayscale"
                >
                  <div className="w-16 h-16 bg-slate-300 text-white border-4 border-slate-400 flex items-center justify-center shrink-0 font-game text-xl">
                    {availableScenarios.length + i + 1}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xl font-game text-slate-400 drop-shadow-sm">LOCKED MISSION</h3>
                    <p className="text-xs font-pixel text-slate-300 leading-relaxed uppercase">REACH LEVEL {retrievalStats.level + 1} TO UNLOCK THIS SCENARIO.</p>
                    <div className="flex items-center gap-4">
                      <div className="px-3 py-1.5 bg-slate-100 text-slate-400 border border-slate-200 text-[8px] font-game uppercase flex items-center gap-2">
                        <X size={10} /> LOCKED
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {step === 'retrieval-practice' && (
          <motion.div 
            key="retrieval-practice"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-5xl mx-auto space-y-10"
          >
             {/* GAME HUD HEADER */}
             <div className="bg-white border-4 border-black p-6 shadow-game flex items-center justify-between">
                <div className="flex items-center gap-8">
                  <div className="space-y-1">
                    <div className="text-[8px] font-game text-slate-400">MISSION</div>
                    <div className="text-[10px] font-game text-black uppercase">{activeScenario?.title}</div>
                  </div>
                  <div className="w-px h-8 bg-black/10" />
                  <div className="space-y-1">
                    <div className="text-[8px] font-game text-slate-400">PROGRESS</div>
                    <div className="text-[10px] font-game text-game-purple">{currentTurnIndex + 1} / {retrievalDialogue.length}</div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="bg-game-yellow text-black border-2 border-black px-4 py-2 font-game text-[10px] shadow-game">
                    XP: {retrievalStats.xp}
                  </div>
                  <button onClick={() => setStep('retrieval-scenarios')} className="text-black/20 hover:text-red-500 transition-colors">
                    <X size={24} strokeWidth={3} />
                  </button>
                </div>
             </div>

            {/* RETRIEVAL CONTENT: Game-style Dialogue */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
               {/* Left: Character Info */}
               <div className="space-y-8">
                  <div className="bg-white border-4 border-black p-6 shadow-game text-center space-y-4">
                    <div className="w-32 h-32 bg-slate-50 border-4 border-black mx-auto overflow-hidden flex items-center justify-center">
                      <PolyCompanion 
                        view={view} 
                        level={retrievalStats.level} 
                        xp={retrievalStats.xp} 
                        isGenerating={isAiProcessing} 
                        status={polyStatus}
                        scale={0.8}
                        position="relative"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] font-game text-black uppercase">EGE KAYA</div>
                      <div className="text-[8px] font-pixel text-slate-400">LVL {retrievalStats.level} BILINGUAL</div>
                    </div>
                  </div>

                  <div className="bg-game-purple/5 border-4 border-black border-dashed p-6 space-y-4">
                    <div className="text-[10px] font-game text-game-purple">MISSION TIPS</div>
                    <ul className="space-y-3">
                      <li className="text-[10px] font-pixel text-slate-600 flex items-start gap-2">
                        <Check size={12} className="shrink-0" /> ALWAYS USE POLITE FORMS
                      </li>
                      <li className="text-[10px] font-pixel text-slate-600 flex items-start gap-2">
                        <Check size={12} className="shrink-0" /> CHECK VERB TENSES
                      </li>
                    </ul>
                  </div>
               </div>

               {/* Middle/Right: Dialogue Feed */}
               <div className="lg:col-span-3 space-y-6">
                  <div className="bg-white border-4 border-black p-10 shadow-game min-h-[600px] flex flex-col">
                    <div className="flex-grow space-y-10 mb-10 overflow-y-auto max-h-[500px] pr-4 custom-scrollbar">
                      {retrievalDialogue.slice(0, currentTurnIndex + 1).map((turn: any, i: number) => {
                        const isUserContent = turn.speaker.toLowerCase() === 'user' || turn.speaker === 'You';
                        const isActiveTurn = i === currentTurnIndex;
                        const isPracticeType = turn.type === 'practice';

                        return (
                          <motion.div 
                            key={i}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className={`flex ${isUserContent ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-[85%] ${isUserContent ? 'bg-game-purple text-white shadow-game border-4 border-black p-6' : 'bg-slate-50 text-black border-4 border-black p-6'} relative`}>
                              <div className={`text-[8px] font-game text-white/50 mb-4 ${isUserContent ? 'text-right' : 'text-black/30'}`}>
                                {turn.speaker.toUpperCase()}
                              </div>

                              <div className="font-pixel text-lg leading-relaxed whitespace-pre-wrap">
                                {isActiveTurn && isPracticeType ? (
                                  <div className="space-y-6">
                                    <div className="flex flex-wrap items-center gap-3">
                                      {turn.text.split('______').map((part: string, idx: number, arr: string[]) => (
                                        <React.Fragment key={idx}>
                                          {part}
                                          {idx < arr.length - 1 && (
                                            <input 
                                              autoFocus
                                              value={userRetrievalInput}
                                              onChange={(e) => setUserRetrievalInput(e.target.value)}
                                              onKeyPress={(e) => e.key === 'Enter' && submitRetrievalTurn()}
                                              className={`font-pixel px-4 py-1 outline-none min-w-[200px] transition-all uppercase ${isUserContent ? 'bg-white/20 border-b-4 border-white text-white placeholder:text-white/40 focus:bg-white/30' : 'bg-black/5 border-b-4 border-black text-black placeholder:text-black/30 focus:bg-black/10'}`}
                                              placeholder="TYPE HERE..."
                                            />
                                          )}
                                        </React.Fragment>
                                      ))}
                                    </div>
                                    {turn.hint && (
                                      <div className="bg-black/10 p-4 border-2 border-dashed border-white/20 flex items-center gap-3">
                                        <Zap size={14} className="text-game-yellow" />
                                        <span className="text-[10px] uppercase font-pixel text-white/80">HINT: {turn.hint}</span>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <span>{turn.text.replace('______', turn.userAnswer || turn.gap || '______')}</span>
                                )}
                              </div>

                              {/* Pointer decoration for speech bubble */}
                              <div className={`absolute top-1/2 -mt-2 w-4 h-4 rotate-45 border-black border-b-4 border-r-4 ${isUserContent ? 'bg-game-purple left-full -ml-2 border-t-0 border-l-0' : 'bg-slate-50 right-full -mr-2 border-t-4 border-l-4'}`} />
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="border-t-4 border-black pt-8 flex items-center justify-between">
                       <p className="text-[8px] font-game text-slate-400 uppercase">
                          {retrievalDialogue[currentTurnIndex]?.type === 'practice' ? 'INPUT REQUIRED TO CONTINUE...' : 'PRESS ENTER OR NEXT MISSION STEP'}
                       </p>
                       <button 
                        onClick={submitRetrievalTurn}
                        disabled={(retrievalDialogue[currentTurnIndex]?.type === 'practice' && !userRetrievalInput.trim()) || isGenerating}
                        className="bg-game-yellow text-black border-4 border-black px-12 py-4 font-game text-xs shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50 flex items-center gap-4"
                       >
                          {isGenerating ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent" /> : (currentTurnIndex === retrievalDialogue.length - 1 ? 'FINISH MISSION' : 'SEND MESSAGE')}
                          {!isGenerating && <Play size={16} fill="currentColor" />}
                       </button>
                    </div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {step === 'retrieval-feedback' && (
          <motion.div 
            key="retrieval-feedback"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-hidden"
          >
            <div className={`bg-white w-full max-w-lg border-8 border-black shadow-game relative flex flex-col max-h-[90vh] transition-all duration-300 ${isFeedbackScaled ? 'scale-90 opacity-100' : 'scale-100 opacity-100'}`}>
              {/* SCALE CONTROL (THE ADJUST BUTTON) */}
              <div className="absolute top-2 left-6 z-20">
                <button 
                  onClick={() => setIsFeedbackScaled(!isFeedbackScaled)}
                  className="bg-black text-white px-2 py-1 border-2 border-white font-game text-[8px] hover:bg-game-purple transition-colors flex items-center gap-2"
                >
                  <TrendingUp size={10} /> {isFeedbackScaled ? "ZOOM IN" : "ADJUST SCALE"}
                </button>
              </div>

              {/* EVALUATION BADGE */}
              <div className={`absolute top-10 right-10 z-20 px-6 py-2 border-4 border-black font-game text-[10px] shadow-game rotate-12 ${retrievalFeedback.correct ? 'bg-success text-white' : 'bg-game-pink text-white'}`}>
                {retrievalFeedback.correct ? (retrievalFeedback.perfect ? 'S-PERFECT' : 'GOOD') : 'MISSED'}
              </div>

              {/* SCROLLABLE CONTENT AREA */}
              <div className="overflow-y-auto p-8 lg:p-12 space-y-10 custom-scrollbar">
                <div className="text-center space-y-6 pt-4">
                  <div className={`w-24 h-24 mx-auto border-4 border-black shadow-game flex items-center justify-center text-4xl ${retrievalFeedback.correct ? 'bg-success/10 text-success' : 'bg-game-pink/10 text-game-pink'}`}>
                    {retrievalFeedback.correct ? <Check size={44} strokeWidth={4} /> : <Zap size={44} strokeWidth={4} />}
                  </div>
                  <h2 className="text-2xl font-game text-black leading-tight">
                    {retrievalFeedback.correct ? "SPOT ON MISSION!" : "RETRY MISSION"}
                  </h2>
                </div>

                <div className="space-y-8">
                  <div className="bg-slate-50 border-4 border-black p-8 space-y-3 relative group">
                    <div className="text-[8px] font-game text-slate-400 uppercase">SEMANTIC PARSING</div>
                    <p className={`text-xl font-pixel ${retrievalFeedback.correct ? 'text-success' : 'text-game-pink'}`}>
                      {retrievalFeedback.correct ? userRetrievalInput : (retrievalFeedback.suggestion || (retrievalDialogue[currentTurnIndex]?.gap || ''))}
                    </p>
                    <div className="absolute top-2 right-2 opacity-10 group-hover:opacity-100 transition-opacity"><MessageSquare size={20} /></div>
                  </div>

                  <div className="bg-game-purple/5 border-4 border-dashed border-game-purple p-8 space-y-4">
                    <div className="text-[10px] font-game text-game-purple flex items-center gap-3">
                      <BookOpen size={16} /> LINGUISTIC INTEL
                    </div>
                    <p className="text-[13px] font-pixel text-slate-600 leading-relaxed italic">"{retrievalFeedback.explanation}"</p>
                  </div>

                  {retrievalFeedback.alternatives && retrievalFeedback.alternatives.length > 0 && (
                    <div className="space-y-4">
                      <div className="text-[10px] font-game text-slate-400 flex items-center gap-3">
                        <Target size={16} /> ALTERNATIVE PATHS
                      </div>
                      <div className="flex flex-wrap gap-4">
                        {retrievalFeedback.alternatives.map((alt: string, i: number) => (
                          <span key={i} className="text-[10px] font-pixel text-slate-500 bg-slate-100 px-4 py-2 border-2 border-black">
                            {alt}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ACTION FOOTER */}
              <div className="p-8 border-t-4 border-black bg-white">
                <button 
                  onClick={() => {
                    setUserRetrievalInput('');
                    setRetrievalFeedback(null);
                    if (currentTurnIndex < retrievalDialogue.length - 1) {
                      setCurrentTurnIndex(prev => prev + 1);
                      setStep('retrieval-practice');
                    } else {
                      const finalRetrievalScore = retrievalStats.total > 0 
                        ? Math.round((retrievalStats.correct / retrievalStats.total) * 100) 
                        : 100;
                      setScore(finalRetrievalScore);
                      setStep('results');
                      // Removed mission completion XP bonus as per user request
                    }
                  }}
                  className={`w-full py-6 bg-black text-white border-4 border-black font-game text-sm shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4`}
                >
                  COMMIT & CONTINUE <Play size={18} fill="currentColor" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
function DashboardView({ session, navigate, userState, setUserState }: { session: any, navigate: (v: View) => void, userState: any, setUserState: any }) {
  const user = session?.user;
  const fullName = user?.user_metadata?.full_name || 'Language Learner';
  const email = user?.email;

  const [goals, setGoals] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [testResults, setTestResults] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [goalsRes, lessonsRes, testRes, profileRes] = await Promise.all([
        supabase.from('learning_goals').select('*').order('created_at', { ascending: false }),
        supabase.from('lessons').select('*').order('scheduled_at', { ascending: true }),
        supabase.from('test_results').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('profiles').select('*').single()
      ]);

      if (goalsRes.data) setGoals(goalsRes.data);
      if (lessonsRes.data) setLessons(lessonsRes.data);
      if (testRes.data) setTestResults(testRes.data);
      if (profileRes.data) setProfile(profileRes.data);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const addGoal = async () => {
    const title = prompt("Enter goal title:");
    if (!title) return;
    
    const { error } = await supabase
      .from('learning_goals')
      .insert([{ 
        user_id: user.id, 
        title, 
        category: 'General', 
        target: 'New Milestone',
        progress: 0 
      }]);
    
    if (error) alert(error.message);
    else fetchDashboardData();
  };

  const updateGoalProgress = async (id: string, currentProgress: number) => {
    const newProgress = Math.min(100, currentProgress + 10);
    const { error } = await supabase
      .from('learning_goals')
      .update({ progress: newProgress })
      .eq('id', id);
    
    if (error) alert(error.message);
    else fetchDashboardData();
  };

  const deleteGoal = async (id: string) => {
    if (!confirm("Delete this goal?")) return;
    const { error } = await supabase.from('learning_goals').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchDashboardData();
  };

  const completedLessons = lessons.filter(l => l.status === 'completed');
  const upcomingLessons = lessons.filter(l => l.status === 'upcoming');
  const totalHours = completedLessons.reduce((acc, curr) => acc + Number(curr.duration_hours), 0);

  const stats = [
    { label: 'Lessons Completed', value: completedLessons.length.toString(), icon: <BookOpen className="text-blue-600" />, color: 'bg-blue-50' },
    { label: 'Tokens Balance', value: userState.tokens.toString(), icon: <Coins className="text-yellow-600" />, color: 'bg-yellow-50' },
    { label: 'Free Trials', value: userState.freeTrialsRemaining.toString(), icon: <Timer className="text-emerald-600" />, color: 'bg-emerald-50' },
    { label: 'Current Level', value: profile?.current_level || 'A1', icon: <Award className="text-amber-600" />, color: 'bg-amber-50' },
  ];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12"
    >
      {/* Profile Header */}
      <div className="bg-white rounded-[40px] border border-slate-100 p-8 md:p-12 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-[120px] -mr-32 -mt-32 pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="w-32 h-32 rounded-3xl bg-primary flex items-center justify-center text-white text-5xl font-black shadow-2xl shadow-blue-200">
            {fullName[0].toUpperCase()}
          </div>
          <div className="text-center md:text-left space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Welcome back, {fullName}!</h1>
            <p className="text-slate-500 font-medium flex items-center justify-center md:justify-start gap-2">
              <Globe size={16} />
              {email} • {userState.subscription ? `${userState.subscription} Plan` : 'Freemium Member'}
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-4">
              {!userState.subscription && (
                <button 
                  onClick={() => navigate('pricing')}
                  className="bg-accent text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 transition-all flex items-center gap-2"
                >
                  <Zap size={16} />
                  Upgrade to Membership
                </button>
              )}
              <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-primary transition-all flex items-center gap-2">
                <Settings size={16} />
                Edit Profile
              </button>
              <button onClick={() => navigate('practice-tests')} className="bg-white text-primary border border-primary px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-50 transition-all flex items-center gap-2">
                <FileText size={16} />
                Practice Center
              </button>
              <button onClick={() => navigate('vocabulary')} className="bg-white text-emerald-600 border border-emerald-600 px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-50 transition-all flex items-center gap-2">
                <BookOpen size={16} />
                Word Library
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
          >
            <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              {stat.icon}
            </div>
            <div className="text-3xl font-black text-slate-900 mb-1">{stat.value}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Learning Goals */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <Target className="text-primary" />
              My Learning Goals
            </h2>
            <button onClick={addGoal} className="text-sm font-bold text-primary hover:underline">+ Add New Goal</button>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {goals.length === 0 && (
              <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center text-slate-400 font-medium">
                No goals yet. Start by adding one!
              </div>
            )}
            {goals.map((goal, i) => (
              <div key={goal.id} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6 group relative">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-black text-primary bg-blue-50 px-2 py-1 rounded-md uppercase tracking-wider mb-2 inline-block">
                      {goal.category}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900">{goal.title}</h3>
                    <p className="text-sm text-slate-400 font-medium">Target: {goal.target}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-2xl font-black text-primary">{goal.progress}%</div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => updateGoalProgress(goal.id, goal.progress)} className="text-[10px] font-bold text-emerald-600 hover:underline">Update</button>
                      <button onClick={() => deleteGoal(goal.id)} className="text-[10px] font-bold text-rose-600 hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
                <div className="h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progress}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-primary rounded-full shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Progress & Upcoming */}
        <div className="space-y-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <Coins className="text-yellow-500" />
              Token Economy
            </h2>
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-3xl space-y-6 text-white border border-white/10 shadow-2xl shadow-slate-200">
              <div className="flex items-center justify-between">
                <div>
                   <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Available Tokens</div>
                   <div className="text-4xl font-black text-yellow-400">{userState.tokens}</div>
                </div>
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-yellow-400">
                  <Coins size={28} />
                </div>
              </div>
              
              <div className="space-y-3 pt-4">
                <div className="flex items-center justify-between text-sm p-4 bg-white/5 rounded-2xl border border-white/5">
                   <span className="text-slate-300 font-medium">Referrals</span>
                   <span className="text-white font-bold">0 / ∞</span>
                </div>
                <div className="flex items-center justify-between text-sm p-4 bg-white/5 rounded-2xl border border-white/5">
                   <span className="text-slate-300 font-medium">Reward for next referral</span>
                   <span className="text-yellow-400 font-bold">100 Tokens</span>
                </div>
              </div>

              <button className="w-full py-4 bg-yellow-400 text-slate-900 rounded-2xl font-black shadow-lg shadow-yellow-400/20 active:scale-95 transition-all text-sm">
                Copy Referral Link
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <TrendingUp className="text-emerald-500" />
              My Progress
            </h2>
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
              <div className="aspect-square bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-6">
                <TrendingUp size={48} className="text-slate-300 mb-4" />
                <p className="text-sm font-bold text-slate-400">Activity Chart Placeholder</p>
                <p className="text-xs text-slate-300 mt-2">Complete 3 more lessons to unlock detailed analytics.</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 font-medium">Weekly Goal</span>
                  <span className="text-slate-900 font-bold">4/5 Lessons</span>
                </div>
                <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[80%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <Calendar className="text-amber-500" />
              Upcoming Lessons
            </h2>
            <div className="space-y-4">
              {upcomingLessons.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm font-medium border-2 border-dashed border-slate-100 rounded-2xl">
                  No upcoming lessons.
                </div>
              )}
              {upcomingLessons.map((lesson, i) => (
                <div key={lesson.id} role="button" tabIndex={0} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-primary transition-colors group">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-hover:bg-blue-50">
                    <Clock size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{lesson.tutor_name}</div>
                    <div className="text-xs text-slate-500">{new Date(lesson.scheduled_at).toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' })}</div>
                    <div className="text-[10px] font-black text-primary uppercase mt-1">{lesson.lesson_type}</div>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate('browse')} className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 font-bold text-sm hover:border-primary hover:text-primary transition-all">
                Book Another Lesson
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <BarChart3 className="text-primary" />
              Recent Test Results
            </h2>
            <div className="space-y-4">
              {testResults.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm font-medium border-2 border-dashed border-slate-100 rounded-2xl">
                  No tests taken yet.
                </div>
              )}
              {testResults.map((result, i) => (
                <div key={result.id} role="button" tabIndex={0} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:border-primary transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary group-hover:bg-blue-50">
                      <FileText size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{result.test_name}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{result.difficulty} • {new Date(result.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-black ${result.score >= 80 ? 'text-emerald-500' : result.score >= 50 ? 'text-amber-500' : 'text-rose-500'}`}>
                      {result.score}%
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate('practice-tests')} className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 font-bold text-sm hover:border-primary hover:text-primary transition-all">
                Take a New Test
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
