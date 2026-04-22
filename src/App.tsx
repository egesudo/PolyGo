import { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import { supabase } from './supabaseClient';
import { TUTORS, COURSES, LANGUAGES, Tutor, Course } from './data';

type View = 'home' | 'browse' | 'auth' | 'dashboard' | 'practice-tests';

// --- CONFIGURATION ---
const SITE_LOGO_URL = "/Logo.png"; // Paste your logo image URL here (e.g., https://example.com/logo.png)

export default function App() {
  const [view, setView] = useState<View>('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsAuthChecking(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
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
      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass py-3 shadow-sm' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('home')}>
            {SITE_LOGO_URL ? (
              <img 
                src={SITE_LOGO_URL} 
                alt="PolyGo Logo" 
                className="h-12 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-12 h-12 bg-[#2563EB] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100 relative overflow-hidden group">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2),transparent)]"></div>
                <Globe size={24} className="text-white relative z-10" />
                <div className="absolute top-1 right-1">
                  <div className="w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-[8px] font-black">^</span>
                  </div>
                </div>
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-[#1E3A8A] leading-none">PolyGo</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">Academic Language Excellence</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => navigate('home')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'home' ? 'text-primary' : 'text-slate-600'}`}>Home</button>
            <button onClick={() => navigate('browse')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'browse' ? 'text-primary' : 'text-slate-600'}`}>Browse Tutors</button>
            <button onClick={() => navigate('practice-tests')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'practice-tests' ? 'text-primary' : 'text-slate-600'}`}>Practice Tests</button>
            <button className="text-sm font-semibold text-slate-600 hover:text-primary transition-colors">Career Programs</button>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {session ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => navigate('dashboard')}>
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-[10px] font-bold">
                    {session.user.email?.[0].toUpperCase()}
                  </div>
                  <span className="text-xs font-bold text-slate-600 truncate max-w-[100px]">{session.user.email}</span>
                </div>
                <button onClick={() => navigate('dashboard')} className={`text-sm font-semibold hover:text-primary transition-colors ${view === 'dashboard' ? 'text-primary' : 'text-slate-600'}`}>Dashboard</button>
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
                <button onClick={() => navigate('practice-tests')} className="text-left text-lg font-semibold text-slate-900">Practice Tests</button>
                {session && <button onClick={() => navigate('dashboard')} className="text-left text-lg font-semibold text-slate-900">My Dashboard</button>}
                <button className="text-left text-lg font-semibold text-slate-900">Career Programs</button>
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
          {view === 'home' && <HomeView navigate={navigate} onBook={handleBook} />}
          {view === 'browse' && <BrowseView onBook={handleBook} />}
          {view === 'auth' && <AuthView navigate={navigate} />}
          {view === 'dashboard' && <DashboardView session={session} navigate={navigate} />}
          {view === 'practice-tests' && <PracticeTestsView session={session} navigate={navigate} />}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              {SITE_LOGO_URL ? (
                <img 
                  src={SITE_LOGO_URL} 
                  alt="PolyGo Logo" 
                  className="h-10 w-auto object-contain brightness-0 invert"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center text-white shadow-lg relative overflow-hidden group">
                  <Globe size={20} className="text-white relative z-10" />
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight text-white leading-none">PolyGo</span>
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">Academic Language Excellence</span>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Empowering professionals to break language barriers and excel in their global careers through industry-specific learning.
            </p>
            <div className="flex gap-4">
              {/* Social icons placeholder */}
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer"><Globe size={16} /></div>
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary transition-colors cursor-pointer"><Users size={16} /></div>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold mb-6">Platform</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><button className="hover:text-white transition-colors">Browse Tutors</button></li>
              <li><button className="hover:text-white transition-colors">Career Courses</button></li>
              <li><button className="hover:text-white transition-colors">AI Matching</button></li>
              <li><button className="hover:text-white transition-colors">Group Classes</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Company</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><button className="hover:text-white transition-colors">About Us</button></li>
              <li><button className="hover:text-white transition-colors">Careers</button></li>
              <li><button className="hover:text-white transition-colors">Press</button></li>
              <li><button className="hover:text-white transition-colors">Contact</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Support</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><button className="hover:text-white transition-colors">Help Center</button></li>
              <li><button className="hover:text-white transition-colors">Terms of Service</button></li>
              <li><button className="hover:text-white transition-colors">Privacy Policy</button></li>
              <li><button className="hover:text-white transition-colors">Cookie Settings</button></li>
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

function HomeView({ navigate, onBook }: { navigate: (v: View) => void, onBook: () => void }) {
  const [activeCategory, setActiveCategory] = useState('All Categories');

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
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 lg:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 fade-up">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-primary px-4 py-2 rounded-full text-sm font-bold">
              <TrendingUp size={16} />
              <span>#1 Career-Driven Language Platform</span>
            </div>
            <h1 className="text-[64px] font-[800] text-primary leading-[1.1] tracking-[-2px]">
              Learn Any Language, For Any <span className="text-accent">Career.</span>
            </h1>
            <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
              Master industry-specific vocabulary and cultural nuances with certified tutors who understand your professional world.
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
                  <select className="w-full outline-none text-slate-900 font-semibold bg-transparent cursor-pointer text-sm">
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
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-slate-900">12k+</span>
                <span className="text-sm text-slate-500 font-medium">Certified Tutors</span>
              </div>
              <div className="w-px h-10 bg-slate-200"></div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-slate-900">4.9/5</span>
                <span className="text-sm text-slate-500 font-medium">Student Rating</span>
              </div>
              <div className="w-px h-10 bg-slate-200"></div>
              <div className="flex flex-col">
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

      <section className="bg-[#F1F5F9] py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
              <Cpu size={16} className="text-primary" />
              AI-Recommended Tutors 
              <span className="bg-gradient-to-r from-[#818CF8] to-[#C084FC] text-white text-[10px] px-2 py-0.5 rounded">Suggested for You</span>
            </div>
            <button onClick={() => navigate('browse')} className="text-sm font-bold text-primary hover:underline">View All Tutors</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TUTORS.slice(0, 8).map((tutor) => (
              <TutorCard key={tutor.id} tutor={tutor} onBook={onBook} />
            ))}
          </div>
        </div>
      </section>

      {/* Language Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-4">
            <div className="text-primary font-bold text-xs tracking-widest uppercase">Explore by Language</div>
            <h2 className="text-4xl font-[800] text-slate-900 tracking-tight">Direct Language Learning</h2>
            <p className="text-slate-500 max-w-xl">Learn any of our 42 languages from native-speaking tutors. Beginner to advanced.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-100 p-1 rounded-full">
              <button className="bg-white text-primary px-4 py-2 rounded-full text-sm font-bold shadow-sm flex items-center gap-2">
                <Globe size={14} /> Direct Languages
              </button>
              <button className="text-slate-500 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2">
                <Briefcase size={14} /> Job-Specific
              </button>
            </div>
            <button onClick={() => navigate('browse')} className="text-primary font-bold text-sm hover:underline flex items-center gap-1">
              View All Languages <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {LANGUAGES.map((lang) => (
            <div key={lang.name} className="bg-white p-6 rounded-xl border border-slate-100 hover:border-primary hover:shadow-xl hover:shadow-blue-50 transition-all cursor-pointer group text-center relative overflow-hidden">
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
            </div>
          ))}
          <div className="bg-slate-50 p-6 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-100 transition-all">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mb-3">
              <Globe size={20} className="text-slate-400" />
            </div>
            <span className="text-sm font-bold text-slate-900">+27 more</span>
          </div>
        </div>
      </section>

      {/* Career Learning Section */}
      <section className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-4">
              <h2 className="text-4xl font-[800] text-slate-900 tracking-tight">Job-Specific Language Courses</h2>
              <p className="text-slate-500 max-w-xl">Specialized programs designed for your industry. Learn the vocabulary, culture, and communication skills your career demands.</p>
            </div>
            <button onClick={() => navigate('browse')} className="bg-white border-2 border-primary text-primary px-6 py-2 rounded-full font-bold text-sm hover:bg-primary hover:text-white transition-all flex items-center gap-2">
              Browse All Programs <ArrowRight size={16} />
            </button>
          </div>

          <div className="flex flex-wrap gap-3 mb-12">
            {['All Categories', 'Business & Trade', 'Tech & IT', 'Tourism & Hospitality', 'Healthcare & Medical', 'Legal & Finance', 'Engineering', 'Academic & Exam Prep', 'Creative & Media'].map((cat, i) => (
              <button 
                key={cat} 
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-full font-bold text-[13px] transition-all flex items-center gap-2 ${activeCategory === cat ? 'bg-primary text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-primary hover:text-primary'}`}
              >
                {cat === 'Business & Trade' && <Briefcase size={14} />}
                {cat === 'Tech & IT' && <Cpu size={14} />}
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredCourses.map((course) => {
              const getIcon = (category: string) => {
                switch (category) {
                  case 'Business & Trade': return <Briefcase size={20} />;
                  case 'Tech & IT': return <Cpu size={20} />;
                  case 'Tourism & Hospitality': return <Plane size={20} />;
                  case 'Healthcare & Medical': return <Stethoscope size={20} />;
                  case 'Legal & Finance': return <Scale size={20} />;
                  case 'Engineering': return <Cpu size={20} />;
                  case 'Academic & Exam Prep': return <GraduationCap size={20} />;
                  case 'Creative & Media': return <Shirt size={20} />;
                  default: return <Briefcase size={20} />;
                }
              };

              return (
                <div key={course.id} className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-2xl transition-all group flex flex-col">
                  <div className={`relative h-44 ${course.color} p-8 flex flex-col justify-between overflow-hidden`}>
                    {/* Decorative Background Element */}
                    <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 scale-150">
                      {getIcon(course.category)}
                    </div>
                    
                    <div className="flex justify-end relative z-10">
                      <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white">
                        {getIcon(course.category)}
                      </div>
                    </div>
                    <div className="relative z-10">
                      <h3 className="text-xl font-bold text-white leading-tight mb-1">{course.title}</h3>
                      <p className="text-white/80 text-xs font-medium">{course.description}</p>
                    </div>
                  </div>
                  <div className="p-6 space-y-6 flex-grow flex flex-col justify-between">
                    <div className="flex flex-wrap gap-2">
                      {course.tags.map(tag => (
                        <span key={tag} className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1.5 rounded-lg">{tag}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        {course.tutorsAvailable} tutors available
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">from</div>
                        <div className="text-sm font-black text-primary">${course.startingPrice}/hr</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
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

function BrowseView({ onBook }: { onBook: () => void }) {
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
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Tutor Type</label>
              <div className="space-y-3">
                {['Native Speaker', 'Industry Expert', 'Community Tutor'].map((item) => (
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

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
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
            <button className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 transition-all">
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
    <div className="min-w-[340px] bg-white rounded-3xl border border-slate-100 p-8 space-y-6 hover:shadow-2xl hover:shadow-blue-100/50 transition-all group relative overflow-hidden">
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
        <button onClick={onBook} className="bg-slate-900 text-white px-6 py-3 rounded-2xl text-sm font-black hover:bg-primary transition-all shadow-lg shadow-slate-100 active:scale-95">
          Book Trial
        </button>
      </div>
    </div>
  );
}

function TutorResultCard({ tutor, onBook }: { tutor: Tutor, onBook: () => void }) {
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
          <button onClick={onBook} className="flex-grow sm:flex-grow-0 bg-primary text-white px-8 py-3 rounded-xl font-black text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95">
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

function PracticeTestsView({ session, navigate }: { session: any, navigate: (v: View) => void }) {
  const [step, setStep] = useState<'landing' | 'selection' | 'interface' | 'results'>('landing');
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<any>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<any>(null);

  const tests = [
    { id: 'en-gen', name: 'English General', category: 'Direct Language', language: 'English', icon: <Globe className="text-blue-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'es-gen', name: 'Spanish General', category: 'Direct Language', language: 'Spanish', icon: <Globe className="text-amber-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'de-gen', name: 'German General', category: 'Direct Language', language: 'German', icon: <Globe className="text-slate-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'it-gen', name: 'Italian General', category: 'Direct Language', language: 'Italian', icon: <Globe className="text-emerald-500" />, desc: 'Grammar, Vocab & Reading' },
    { id: 'biz-en', name: 'Business English', category: 'Job-Specific', language: 'English', icon: <Briefcase className="text-indigo-500" />, desc: 'Professional Terminology' },
    { id: 'med-en', name: 'Medical English', category: 'Job-Specific', language: 'English', icon: <Stethoscope className="text-rose-500" />, desc: 'Healthcare Terminology' },
    { id: 'it-en', name: 'IT English', category: 'Job-Specific', language: 'English', icon: <Cpu className="text-cyan-500" />, desc: 'Tech & Development' },
    { id: 'eng-en', name: 'Engineering English', category: 'Job-Specific', language: 'English', icon: <Settings className="text-slate-500" />, desc: 'Technical Engineering' },
  ];

  const difficulties = [
    { level: 'Beginner', questions: 10, time: 5, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { level: 'Intermediate', questions: 12, time: 8, color: 'text-blue-600', bg: 'bg-blue-50' },
    { level: 'Advanced', questions: 15, time: 10, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const TEST_DATA: Record<string, any[]> = {
    'en-gen': [
      { type: 'multiple-choice', question: "Which of these is a synonym for 'happy'?", options: ["Sad", "Joyful", "Angry", "Tired"], correct: 1 },
      { type: 'fill-in-the-blank', question: "Complete the sentence: 'I ____ (to be) a student.'", correctAnswer: "am", hint: "First person singular" },
      { type: 'multiple-choice', question: "Choose the correct spelling.", options: ["Recieve", "Receive", "Recive", "Receve"], correct: 1 },
      { type: 'multiple-choice', question: "What is the past tense of 'go'?", options: ["Gone", "Went", "Goes", "Going"], correct: 1 },
      { type: 'fill-in-the-blank', question: "The opposite of 'hot' is ____.", correctAnswer: "cold", hint: "Starts with 'c'" }
    ],
    'es-gen': [
      { type: 'multiple-choice', question: "How do you say 'Good morning' in Spanish?", options: ["Buenas noches", "Buenos días", "Hola", "Adiós"], correct: 1 },
      { type: 'fill-in-the-blank', question: "Yo ____ (hablar) español.", correctAnswer: "hablo", hint: "First person singular" },
      { type: 'multiple-choice', question: "What does 'La mesa' mean?", options: ["The chair", "The table", "The door", "The window"], correct: 1 },
      { type: 'multiple-choice', question: "How do you say 'Thank you'?", options: ["Por favor", "De nada", "Gracias", "Lo siento"], correct: 2 },
      { type: 'fill-in-the-blank', question: "The color 'Red' in Spanish is ____.", correctAnswer: "rojo", hint: "Starts with 'r'" }
    ],
    'de-gen': [
      { type: 'multiple-choice', question: "How do you say 'Thank you' in German?", options: ["Bitte", "Danke", "Hallo", "Tschüss"], correct: 1 },
      { type: 'fill-in-the-blank', question: "Ich ____ (kommen) aus Deutschland.", correctAnswer: "komme", hint: "First person singular" },
      { type: 'multiple-choice', question: "What is 'Der Hund'?", options: ["The cat", "The dog", "The bird", "The horse"], correct: 1 },
      { type: 'multiple-choice', question: "How do you say 'Yes'?", options: ["Nein", "Vielleicht", "Ja", "Und"], correct: 2 },
      { type: 'fill-in-the-blank', question: "The German word for 'Water' is ____.", correctAnswer: "wasser", hint: "Starts with 'w'" }
    ],
    'it-gen': [
      { type: 'multiple-choice', question: "How do you say 'Please' in Italian?", options: ["Grazie", "Per favore", "Prego", "Scusa"], correct: 1 },
      { type: 'fill-in-the-blank', question: "Io ____ (mangiare) la pizza.", correctAnswer: "mangio", hint: "First person singular" },
      { type: 'multiple-choice', question: "What does 'Il libro' mean?", options: ["The pen", "The book", "The paper", "The desk"], correct: 1 },
      { type: 'multiple-choice', question: "How do you say 'Hello'?", options: ["Ciao", "Arrivederci", "Grazie", "Prego"], correct: 0 },
      { type: 'fill-in-the-blank', question: "The Italian word for 'Wine' is ____.", correctAnswer: "vino", hint: "Starts with 'v'" }
    ],
    'biz-en': [
      { type: 'multiple-choice', question: "What does 'ROI' stand for?", options: ["Return on Investment", "Rate of Interest", "Risk of Income", "Return on Inventory"], correct: 0 },
      { type: 'fill-in-the-blank', question: "We need to ____ the contract by Friday.", correctAnswer: "sign", hint: "To write your name formally" },
      { type: 'multiple-choice', question: "Which term refers to the total amount of money a company receives?", options: ["Profit", "Revenue", "Loss", "Debt"], correct: 1 },
      { type: 'multiple-choice', question: "What is a 'deadline'?", options: ["A finish line", "A time limit", "A meeting", "A phone line"], correct: 1 },
      { type: 'fill-in-the-blank', question: "A person who starts a business is an ____.", correctAnswer: "entrepreneur", hint: "Starts with 'e'" }
    ],
    'med-en': [
      { type: 'multiple-choice', question: "What is another word for 'fracture'?", options: ["Bruise", "Break", "Cut", "Burn"], correct: 1 },
      { type: 'fill-in-the-blank', question: "The patient is suffering from ____ (high blood pressure).", correctAnswer: "hypertension", hint: "Medical term" },
      { type: 'multiple-choice', question: "Where would you find a 'pediatrician'?", options: ["In a garage", "In a hospital", "In a school", "In a court"], correct: 1 },
      { type: 'multiple-choice', question: "What does 'OTC' stand for in medication?", options: ["Over the Counter", "On the Clock", "Only to Clinic", "Open to Care"], correct: 0 },
      { type: 'fill-in-the-blank', question: "A ____ is used to listen to the heart.", correctAnswer: "stethoscope", hint: "Starts with 's'" }
    ],
    'it-en': [
      { type: 'multiple-choice', question: "What does 'API' stand for?", options: ["Application Programming Interface", "Apple Pie Integration", "Advanced Program Info", "Automated Process Index"], correct: 0 },
      { type: 'fill-in-the-blank', question: "The server is ____ (not working).", correctAnswer: "down", hint: "Opposite of 'up'" },
      { type: 'multiple-choice', question: "Which of these is a frontend framework?", options: ["Node.js", "React", "MongoDB", "Docker"], correct: 1 },
      { type: 'multiple-choice', question: "What is 'debugging'?", options: ["Adding bugs", "Finding and fixing errors", "Cleaning a computer", "Writing code"], correct: 1 },
      { type: 'fill-in-the-blank', question: "A ____ is a collection of data.", correctAnswer: "database", hint: "Starts with 'd'" }
    ],
    'eng-en': [
      { type: 'multiple-choice', question: "What is the unit of electrical resistance?", options: ["Volt", "Ampere", "Ohm", "Watt"], correct: 2 },
      { type: 'fill-in-the-blank', question: "The bridge was built with reinforced ____.", correctAnswer: "concrete", hint: "Common building material" },
      { type: 'multiple-choice', question: "What does 'CAD' stand for?", options: ["Computer Aided Design", "Central Auto Device", "Circuit Analog Diagram", "Civil Area Division"], correct: 0 },
      { type: 'multiple-choice', question: "Which property describes a material's ability to be stretched?", options: ["Hardness", "Ductility", "Brittleness", "Density"], correct: 1 },
      { type: 'fill-in-the-blank', question: "The force that opposes motion is ____.", correctAnswer: "friction", hint: "Starts with 'f'" }
    ]
  };

  const currentQuestions = selectedTest ? (TEST_DATA[selectedTest.id] || []) : [];

  const startTest = (test: any, difficulty: any) => {
    setSelectedTest(test);
    setSelectedDifficulty(difficulty);
    setStep('interface');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setTimeLeft(difficulty.time * 60);
    
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          submitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const submitTest = async () => {
    clearInterval(timerRef.current);
    
    let correctCount = 0;
    currentQuestions.forEach((q: any, i) => {
      if (q.type === 'multiple-choice') {
        if (answers[i] === q.correct) correctCount++;
      } else if (q.type === 'fill-in-the-blank') {
        if (answers[i]?.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()) correctCount++;
      }
    });
    
    const finalScore = Math.round((correctCount / currentQuestions.length) * 100);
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
        total_questions: currentQuestions.length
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
              <h1 className="text-5xl font-black text-slate-900 tracking-tight">Language Assessment Center</h1>
              <p className="text-slate-500 text-lg max-w-2xl mx-auto">
                Validate your skills with our industry-standard practice tests. Choose a general language track or a job-specific professional assessment.
              </p>
            </div>

            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                <Globe className="text-primary" />
                Direct Language Tests
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {tests.filter(t => t.category === 'Direct Language').map((test) => (
                  <div key={test.id} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      {test.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{test.name}</h3>
                    <p className="text-sm text-slate-500 mb-6">{test.desc}</p>
                    <button 
                      onClick={() => { setSelectedTest(test); setStep('selection'); }}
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
                Job-Specific Language Tests
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {tests.filter(t => t.category === 'Job-Specific').map((test) => (
                  <div key={test.id} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      {test.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{test.name}</h3>
                    <p className="text-sm text-slate-500 mb-6">{test.desc}</p>
                    <button 
                      onClick={() => { setSelectedTest(test); setStep('selection'); }}
                      className="w-full py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-primary transition-colors"
                    >
                      Start Test
                    </button>
                  </div>
                ))}
              </div>
            </div>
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
                    onClick={() => startTest(selectedTest, diff)}
                    className="flex items-center justify-between p-6 rounded-2xl border border-slate-100 hover:border-primary hover:bg-slate-50 transition-all group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 ${diff.bg} ${diff.color} rounded-xl flex items-center justify-center font-black text-xs`}>
                        {diff.level[0]}
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-slate-900">{diff.level}</div>
                        <div className="text-xs text-slate-400 font-medium">{diff.questions} Questions • {diff.time} Minutes</div>
                      </div>
                    </div>
                    <ChevronRight className="text-slate-300 group-hover:text-primary transition-colors" />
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
                  Question {currentQuestionIndex + 1}/{currentQuestions.length}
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
                animate={{ width: `${((currentQuestionIndex + 1) / currentQuestions.length) * 100}%` }}
              />
            </div>

            {/* Question Card */}
            <div className="bg-white p-12 rounded-[40px] border border-slate-100 shadow-sm space-y-12">
              <h3 className="text-2xl font-bold text-slate-900 leading-tight">
                {currentQuestions[currentQuestionIndex].question}
              </h3>

              {currentQuestions[currentQuestionIndex].type === 'multiple-choice' ? (
                <div className="grid grid-cols-1 gap-4">
                  {currentQuestions[currentQuestionIndex].options.map((option: any, i: number) => (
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
                  <p className="text-xs text-slate-400 font-medium italic">Hint: {currentQuestions[currentQuestionIndex].hint}</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-8 border-t border-slate-50">
                <button 
                  disabled={currentQuestionIndex === 0}
                  onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                  className="px-8 py-3 rounded-xl font-bold text-slate-400 hover:text-slate-900 disabled:opacity-0 transition-all"
                >
                  Previous
                </button>
                {currentQuestionIndex === currentQuestions.length - 1 ? (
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
            className="max-w-2xl mx-auto text-center space-y-8"
          >
            <div className="bg-white p-12 rounded-[40px] border border-slate-100 shadow-sm space-y-8">
              <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 size={48} />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-4xl font-black text-slate-900">Test Completed!</h2>
                <p className="text-slate-500 font-medium">You've successfully finished the {selectedTest.name} assessment.</p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-50 p-8 rounded-3xl">
                  <div className="text-5xl font-black text-slate-900 mb-1">{score}%</div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Final Score</div>
                </div>
                <div className="bg-slate-50 p-8 rounded-3xl">
                  <div className="text-5xl font-black text-primary mb-1">
                    {score >= 80 ? 'Adv' : score >= 50 ? 'Int' : 'Beg'}
                  </div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Skill Level</div>
                </div>
              </div>

              <div className="p-6 bg-blue-50 rounded-2xl text-primary font-bold">
                {score >= 80 ? 'Great job! You have a strong command of this material.' : 
                 score >= 50 ? 'Good progress! Keep practicing to reach the next level.' : 
                 'You need more practice. Try reviewing the core concepts.'}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => setStep('landing')}
                  className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black hover:bg-primary transition-all"
                >
                  Retake Test
                </button>
                <button 
                  onClick={() => navigate('browse')}
                  className="flex-1 py-4 bg-white text-slate-900 border-2 border-slate-100 rounded-2xl font-black hover:bg-slate-50 transition-all"
                >
                  Explore Courses
                </button>
              </div>
            </div>

            <button onClick={() => navigate('dashboard')} className="text-sm font-bold text-slate-400 hover:text-primary transition-colors">
              View all results in Dashboard
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
function DashboardView({ session, navigate }: { session: any, navigate: (v: View) => void }) {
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
    { label: 'Hours Learned', value: totalHours.toString(), icon: <Clock className="text-emerald-600" />, color: 'bg-emerald-50' },
    { label: 'Current Level', value: profile?.current_level || 'A1', icon: <Award className="text-amber-600" />, color: 'bg-amber-50' },
    { label: 'Streak Days', value: profile?.streak_days?.toString() || '0', icon: <Zap className="text-rose-600" />, color: 'bg-rose-50' },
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
              {email} • Premium Member
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-4">
              <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-primary transition-all flex items-center gap-2">
                <Settings size={16} />
                Edit Profile
              </button>
              <button className="bg-white text-slate-600 border border-slate-200 px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all">
                Account Settings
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
                <div key={lesson.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-primary transition-colors cursor-pointer group">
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
                <div key={result.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:border-primary transition-colors cursor-pointer group">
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
