import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  Globe, 
  TrendingUp, 
  Briefcase, 
  Zap, 
  Star, 
  ShieldCheck, 
  Award, 
  Cpu, 
  ArrowRight,
  Settings,
  Stethoscope,
  Coins,
  GraduationCap,
  Shirt,
  BookOpen,
  Clock,
  Play,
  Plane,
  FileText,
  CheckCircle2
} from 'lucide-react';
import { TUTORS, COURSES, LANGUAGES, Tutor } from '../data';
import { View, UserState } from '../types';
import { TutorCard } from '../components/TutorCards';
import { SecuritySection } from '../components/LegalViews';

interface HomeViewProps {
  navigate: (v: View) => void;
  onBook: (t?: Tutor) => void;
  userState: UserState;
}

export function HomeView({ navigate, onBook, userState }: HomeViewProps) {
  const [activeCategory, setActiveCategory] = useState('All Categories');
  const [languageTab, setLanguageTab] = useState<'direct' | 'job'>('direct');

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
