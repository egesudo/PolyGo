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
      {/* PROFESSIONAL ENTERPRISE HERO */}
      <section className="relative pt-32 pb-24 overflow-hidden -mt-20">
        <div className="absolute top-0 left-0 w-full h-full bg-[#F8FAFC]"></div>
        <div className="absolute top-20 right-[5%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] animate-pulse" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10">
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-100"
              >
                <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">Enterprise-Grade Learning</span>
              </motion.div>
              
              <div className="space-y-6">
                <motion.h1 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-6xl lg:text-8xl font-black text-slate-900 leading-[0.95] tracking-tight"
                >
                  Master any <br />
                  <span className="text-primary">language.</span> <br />
                  Lead any <span className="text-slate-400">career.</span>
                </motion.h1>
                
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-xl text-slate-500 font-medium leading-relaxed max-w-xl"
                >
                  Connect with native-speaking experts. Accelerate your professional fluency with AI-powered tools designed for results.
                </motion.p>
              </div>
              
              <div className="flex flex-wrap gap-6 pt-4">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('auth')} 
                  className="bg-primary text-white px-12 py-5 rounded-2xl font-black text-lg shadow-2xl shadow-blue-200 hover:bg-blue-700 transition-all"
                >
                  Get Started Free
                </motion.button>
                <div className="flex -space-x-3 items-center">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-slate-200 overflow-hidden ring-1 ring-slate-100">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 15}`} alt="User" />
                    </div>
                  ))}
                  <div className="pl-6 text-sm font-bold text-slate-400">
                    <span className="text-slate-900">50k+</span> active learners
                  </div>
                </div>
              </div>

              {/* MISSION HUB PROMINENT CTA */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                onClick={() => navigate('practice-tests')}
                className="bg-slate-900 p-8 border-4 border-black shadow-game flex flex-col sm:flex-row items-center gap-8 cursor-pointer hover:translate-x-1 hover:translate-y-1 hover:shadow-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] group transition-all"
              >
                 <div className="w-20 h-20 bg-game-purple border-4 border-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Zap className="text-white" size={40} fill="currentColor" />
                 </div>
                 <div className="text-center sm:text-left flex-grow">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-2">
                       <span className="bg-game-pink text-white text-[10px] font-game px-2 py-1 border-2 border-white uppercase italic">NEW SYSTEM</span>
                       <span className="bg-game-yellow text-black text-[10px] font-game px-2 py-1 border-2 border-black">LIVE</span>
                    </div>
                    <h4 className="text-2xl font-game text-white uppercase italic tracking-tighter mb-1">AI WRITING MISSIONS</h4>
                    <p className="text-[10px] font-pixel text-slate-400 uppercase tracking-[0.2em] leading-relaxed">
                       42 Languages • 12+ Professional Roles • Dynamic Difficulty
                    </p>
                 </div>
                 <div className="flex flex-col items-center gap-2">
                    <div className="px-6 py-3 bg-white text-black font-game text-xs uppercase border-2 border-black">ENTER HUB</div>
                    <span className="text-[8px] font-pixel text-game-yellow uppercase animate-pulse">Scanning Grid...</span>
                 </div>
              </motion.div>

              {/* WORLD EXPLORER PROMINENT CTA */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                onClick={() => navigate('explorer')}
                className="bg-primary p-8 border-4 border-black shadow-game flex flex-col sm:flex-row items-center gap-8 cursor-pointer hover:translate-x-1 hover:translate-y-1 hover:shadow-none group mt-6 transition-all"
              >
                 <div className="w-20 h-20 bg-white border-4 border-primary flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
                    <Globe className="text-primary" size={40} />
                 </div>
                 <div className="text-center sm:text-left flex-grow">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mb-2">
                       <span className="bg-white text-primary text-[10px] font-game px-2 py-1 border-2 border-primary uppercase italic tracking-tighter">NEW FEATURE</span>
                       <span className="bg-game-yellow text-black text-[10px] font-game px-2 py-1 border-2 border-black">EXPLORE</span>
                    </div>
                    <h4 className="text-2xl font-game text-white uppercase italic tracking-tighter mb-1">WORLD EXPLORER</h4>
                    <p className="text-[10px] font-pixel text-blue-100 uppercase tracking-[0.2em] leading-relaxed">
                       Interactive Culture Study • PolyQuiz • Earn XP 🌍
                    </p>
                 </div>
                 <div className="flex flex-col items-center gap-2">
                    <div className="px-6 py-3 bg-white text-primary font-game text-xs uppercase border-2 border-primary">LAUNCH MAP</div>
                 </div>
              </motion.div>
            </div>
            
            <div className="relative">
               <div className="bg-white rounded-[64px] border border-slate-200 p-4 shadow-2xl relative z-10 overflow-hidden group">
                  <img 
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop" 
                    alt="Professional Learning" 
                    className="rounded-[50px] w-full h-[600px] object-cover group-hover:scale-105 transition-transform duration-1000"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  <div className="absolute bottom-12 left-12 right-12 text-white">
                     <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                           <Globe size={24} />
                        </div>
                        <h3 className="text-2xl font-black">42+ Languages</h3>
                     </div>
                     <p className="text-slate-200 font-medium max-w-sm">Industry-specific certificates and career-ready fluency programs.</p>
                  </div>
               </div>
               
               {/* Decoration */}
               <div className="absolute -top-12 -right-12 w-64 h-64 bg-blue-100 rounded-full mix-blend-multiply blur-3xl opacity-70 animate-blob" />
               <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-purple-100 rounded-full mix-blend-multiply blur-3xl opacity-70 animate-blob animation-delay-2000" />
            </div>
          </div>
        </div>
      </section>

      {/* AI-Recommended Tutors Section */}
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

      {/* GAMIFIED RETRIEVAL CTA SECTION */}
      <section className="max-w-7xl mx-auto px-4 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border-8 border-black overflow-hidden shadow-game">
          <div className="lg:col-span-4 bg-black p-12 flex flex-col justify-between border-r-8 border-black">
             <div className="space-y-6">
                <div className="w-16 h-16 bg-game-purple border-4 border-white flex items-center justify-center">
                   <Zap className="text-white" size={32} />
                </div>
                <h3 className="text-4xl font-game text-white uppercase italic leading-none tracking-tighter">
                  GAMIFIED <br /> <span className="text-game-pink">RETRIEVAL</span>
                </h3>
             </div>
             <div className="pt-10">
                <div className="text-game-yellow font-pixel text-[10px] uppercase tracking-widest animate-bounce">
                   ENROLLING NOW {'>>'}
                </div>
             </div>
          </div>

          <div className="lg:col-span-8 bg-white p-12 lg:p-20 relative">
             <div className="absolute top-0 right-0 p-8">
                <div className="text-[10px] font-game text-slate-300 uppercase tracking-widest">v2.0 STABLE</div>
             </div>
             
             <div className="space-y-8 max-w-2xl">
                <p className="text-2xl font-game text-slate-800 leading-tight uppercase">
                  Don't just pay for lessons, <br />
                  <span className="text-game-purple">EARN THEM.</span>
                </p>
                <div className="h-2 w-32 bg-game-yellow border-2 border-black"></div>
                <p className="text-lg font-pixel text-slate-500 uppercase leading-relaxed tracking-widest">
                  Our unique token system rewards you for registration, sharing, and referring friends. Join the economy.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                   <div className="bg-slate-50 border-4 border-black p-6 hover:translate-x-1 hover:translate-y-1 transition-all">
                      <div className="text-3xl font-game text-slate-900 mb-1">50 <span className="text-game-yellow">TOKENS</span></div>
                      <div className="text-[8px] font-game text-slate-400 uppercase tracking-widest">SIGN UP REWARD</div>
                   </div>
                   <div className="bg-slate-50 border-4 border-black p-6 hover:translate-x-1 hover:translate-y-1 transition-all">
                      <div className="text-3xl font-game text-slate-900 mb-1">100 <span className="text-game-pink">TOKENS</span></div>
                      <div className="text-[8px] font-game text-slate-400 uppercase tracking-widest">REFERRAL BONUS</div>
                   </div>
                </div>

                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('auth')}
                  className="bg-game-purple text-white px-12 py-6 border-8 border-black shadow-game font-game uppercase tracking-widest text-lg hover:shadow-none hover:translate-x-2 hover:translate-y-2 transition-all"
                >
                  JOIN & GET 50 TOKENS
                </motion.button>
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
