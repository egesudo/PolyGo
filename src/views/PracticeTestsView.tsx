import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Target, 
  Check, 
  ArrowRight, 
  Play, 
  MessageSquare, 
  TrendingUp,
  Brain,
  Rocket,
  Star,
  Search,
  X,
  Globe,
  Briefcase,
  Stethoscope,
  Settings,
  Plane,
  GraduationCap,
  FileText,
  Shield,
  Trophy,
  Activity,
  Cpu,
  Award
} from 'lucide-react';
import { callAi, AiError } from '../lib/aiClient';
import { ensureSession } from '../lib/session';
import { awardXp, type XpResult } from '../lib/xp';
import { toCefr } from '../lib/levels';
import AiErrorNotice from '../components/AiErrorNotice';
import { View } from '../types';
import PolyCompanion from '../components/PolyCompanion';

import { supabase } from '../supabaseClient';

interface PracticeTestsViewProps {
  session: any;
  navigate: (v: View) => void;
  retrievalStats: any;
  setRetrievalStats: any;
  onXp: (result: XpResult | null) => void;
  setIsAiProcessing: (v: boolean) => void;
  setPolyStatus: (s: 'idle' | 'correct' | 'wrong' | 'levelUp') => void;
  view: string;
  isAiProcessing: boolean;
  polyStatus: 'idle' | 'correct' | 'wrong' | 'levelUp';
}

export default function PracticeTestsView({ 
  session, 
  navigate, 
  retrievalStats, 
  setRetrievalStats, 
  onXp, 
  setIsAiProcessing,
  setPolyStatus,
  view,
  isAiProcessing,
  polyStatus
}: PracticeTestsViewProps) {
  const [step, setStep] = useState<'landing' | 'selection' | 'assessment-interface' | 'results' | 'retrieval-difficulty' | 'retrieval-selection' | 'retrieval-role' | 'retrieval-scenarios' | 'mission-interface' | 'writing-selection' | 'writing-interface'>('landing');
  const [mode, setMode] = useState<'tests' | 'retrieval' | 'writing'>('tests');
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [dynamicQuestions, setDynamicQuestions] = useState<any[]>([]);
  const [hints, setHints] = useState<string[]>([]);
  const [remainingTurns, setRemainingTurns] = useState(7);
  const [missionXP, setMissionXP] = useState(0);

  const setGenerating = (v: boolean) => {
    setIsGenerating(v);
    setIsAiProcessing(v);
  };
  
  const [testError, setTestError] = useState<AiError | null>(null);
  const [testAttempt, setTestAttempt] = useState(0);

  // Practice Test Generation Effect
  React.useEffect(() => {
    let cancelled = false;
    async function generateQuestions() {
      if (step === 'assessment-interface' && selectedTest && dynamicQuestions.length === 0) {
        setGenerating(true);
        setTestError(null);
        try {
          const questions = await callAi<{ question: string; options: string[]; correct: number }[]>('practice-test', {
            testName: selectedTest.name,
            level: toCefr(selectedDifficulty),
            kind: selectedTest.type === 'language' ? 'language' : 'job',
          });
          if (!cancelled) setDynamicQuestions(questions.map((q, i) => ({ id: i, ...q })));
        } catch (err) {
          console.error("Failed to generate questions:", err);
          if (!cancelled) setTestError(err instanceof AiError ? err : new AiError('upstream', 'The AI tutor is busy, please try again.'));
        } finally {
          if (!cancelled) setGenerating(false);
        }
      }
    }

    if (step === 'assessment-interface') {
      generateQuestions();
    } else if (step !== 'results') {
      setDynamicQuestions([]);
      setCurrentQuestionIndex(0);
      setTestError(null);
    }
    return () => { cancelled = true; };
  }, [step, selectedTest, selectedDifficulty, testAttempt]);

  const [dbScenarios, setDbScenarios] = useState<any[]>([]);
  const [aiScenarios, setAiScenarios] = useState<any[]>([]);
  const [isGeneratingMissions, setIsGeneratingMissions] = useState(false);
  
  const [missionsError, setMissionsError] = useState<AiError | null>(null);

  const generateMissions = async (isRegeneration = false) => {
    setIsGeneratingMissions(true);
    setGenerating(true);
    setMissionsError(null);
    if (isRegeneration) setAiScenarios([]);
    
    try {
      const isJob = retrievalConfig.path === 'job';
      const generated = await callAi<{ title: string; description: string }[]>('mission-scenarios', {
        language: retrievalConfig.language,
        level: toCefr(retrievalConfig.level),
        track: isJob ? 'job' : 'direct',
        ...(isJob && selectedRole?.name ? { role: selectedRole.name } : {}),
      });
      const stamp = Date.now();
      const missions = generated.map((m, i) => ({
        ...m,
        id: `ai-gen-${stamp}-${i}`,
        path: isJob ? 'Job' : 'Direct',
        role: selectedRole?.name || '',
        difficulty: toCefr(retrievalConfig.level),
        xp_reward: 50,
      }));
      setAiScenarios(prev => isRegeneration ? missions : [...prev, ...missions]);
    } catch (err) {
      console.error("Failed to generate AI missions:", err);
      setMissionsError(err instanceof AiError ? err : new AiError('upstream', 'The AI tutor is busy, please try again.'));
    } finally {
      setIsGeneratingMissions(false);
      setGenerating(false);
    }
  };

  // Fetch scenarios from DB
  React.useEffect(() => {
    async function fetchScenarios() {
      const { data, error } = await supabase
        .from('retrieval_scenarios')
        .select('*');
      if (data) setDbScenarios(data);
      if (error) console.error("Error fetching scenarios:", error.message);
    }
    fetchScenarios();
  }, []);

  const [retrievalConfig, setRetrievalConfig] = useState<{ 
    language: string, 
    languageFlag: string,
    level: string, 
    context: string,
    path: 'direct' | 'job' | null,
    role: string | null,
    scenario_id?: string
  }>({
    language: 'English',
    languageFlag: '🇬🇧',
    level: 'B1',
    context: 'Business',
    path: null,
    role: null
  });

  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const startMission = async (scenario: any) => {
    setRetrievalConfig({
      ...retrievalConfig,
      context: scenario.title,
      scenario_id: scenario.id
    });
    
    // Reset dialogue and session states
    setRetrievalDialogue([]);
    setMissionXP(0);
    setRemainingTurns(7);
    
    setMissionError(null);
    setHints([]);
    setCurrentSessionId(null);

    // Create the session in the DB (a guest session is opened if needed).
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(scenario.id));
    try {
      await ensureSession();
      const { data, error } = await supabase
        .from('retrieval_sessions')
        .insert([{
          ...(isUuid ? { scenario_id: scenario.id } : {}),
          scenario_title: scenario.title,
          turns_remaining: 7
        }])
        .select()
        .single();
      if (data) setCurrentSessionId(data.id);
      if (error) console.error("Error creating session:", error.message);
    } catch (err) {
      console.error("Could not start a session:", (err as Error).message);
    }
    
    setStep('mission-interface');
  };

  const [retrievalDialogue, setRetrievalDialogue] = useState<any[]>([]);
  const [userRetrievalInput, setUserRetrievalInput] = useState('');

  const [missionError, setMissionError] = useState<AiError | null>(null);
  const [pendingTurn, setPendingTurn] = useState<string | null>(null);

  const finishMission = async () => {
    if (currentSessionId) {
      const { error } = await supabase
        .from('retrieval_sessions')
        .update({ status: 'completed', turns_remaining: 0, accumulated_xp: missionXP })
        .eq('id', currentSessionId);
      if (error) {
        console.error("Error completing session:", error.message);
      } else {
        onXp(await awardXp('mission', currentSessionId));
      }
    }
    setPolyStatus('correct');
    setTimeout(() => setStep('results'), 3000);
  };

  const submitRetrievalTurn = async (retryMessage?: string) => {
    const message = (retryMessage ?? userRetrievalInput).trim();
    if (!message) return;
    
    setGenerating(true);
    setMissionError(null);
    const history = retrievalDialogue.slice(-20).map(d => ({ role: d.role === 'ai' ? 'ai' : 'user', content: String(d.content).slice(0, 1000) }));
    if (!retryMessage) {
      setRetrievalDialogue(prev => [...prev, { role: 'user', content: message }]);
      setUserRetrievalInput('');
      if (currentSessionId) {
        supabase.from('retrieval_logs').insert([{ session_id: currentSessionId, role: 'user', content: message }])
          .then(({ error }) => { if (error) console.error("Error saving user log:", error.message); });
      }
    }

    const isFinalTurn = remainingTurns <= 1;
    try {
      const turn = await callAi<{ reply: string; feedback: string; xp: number; hints: string[] }>('mission-turn', {
        scenario: String(retrievalConfig.context).slice(0, 120),
        level: toCefr(retrievalConfig.level),
        language: retrievalConfig.language || 'English',
        history,
        message: message.slice(0, 1000),
        finalTurn: isFinalTurn,
      });
      setPendingTurn(null);
      setRetrievalDialogue(prev => [...prev, { role: 'ai', content: turn.reply, feedback: turn.feedback }]);
      setHints(isFinalTurn ? [] : turn.hints ?? []);
      // Per-turn XP is shown on screen only; the server awards the mission XP on completion.
      setMissionXP(prev => prev + Math.max(0, Math.min(30, Math.round(turn.xp || 0))));
      setRemainingTurns(prev => Math.max(0, prev - 1));

      if (currentSessionId) {
        supabase.from('retrieval_logs').insert([{ session_id: currentSessionId, role: 'ai', content: turn.reply }])
          .then(({ error }) => { if (error) console.error("Error saving AI log:", error.message); });
        if (!isFinalTurn) {
          supabase.from('retrieval_sessions').update({ turns_remaining: Math.max(0, remainingTurns - 1) }).eq('id', currentSessionId)
            .then(({ error }) => { if (error) console.error("Error updating session:", error.message); });
        }
      }

      if (isFinalTurn) {
        await finishMission();
      } else {
        setPolyStatus('correct');
        setTimeout(() => setPolyStatus('idle'), 3000);
      }
    } catch (err) {
      console.error("AI Retrieval Error:", err);
      setPendingTurn(message);
      setMissionError(err instanceof AiError ? err : new AiError('upstream', 'The AI tutor is busy, please try again.'));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-primary selection:text-white pb-20 pt-24">
      <div className="max-w-7xl mx-auto px-4">
        <AnimatePresence mode="wait">
          {step === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-6xl mx-auto space-y-12"
            >
              <div className="text-center space-y-4">
                 <h1 className="text-6xl font-black text-slate-900 tracking-tight uppercase italic">PRACTICE <span className="text-primary italic">HUB</span></h1>
                 <p className="text-slate-500 font-medium text-lg">Choose your training methodology to master your target language.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <div className="bg-white rounded-[48px] p-10 border-4 border-slate-100 shadow-xl flex flex-col justify-between group hover:translate-y-[-4px] transition-all">
                    <div className="space-y-6">
                       <div className="w-16 h-16 bg-blue-50 text-primary rounded-3xl flex items-center justify-center border-4 border-white shadow-sm">
                          <Check size={32} />
                       </div>
                       <h2 className="text-4xl font-black text-slate-900 uppercase leading-none">PRACTICE <br/> TESTS</h2>
                       <p className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                          Friendly assessments for 18+ tracks. <br/>
                          Designed for clarity and results.
                       </p>
                    </div>
                    <button 
                      onClick={() => { setMode('tests'); setStep('selection'); }}
                      className="mt-12 w-full py-6 bg-slate-900 text-white rounded-[24px] font-black text-sm uppercase shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all"
                    >
                      ENTER TESTING CENTER
                    </button>
                 </div>

                 <div className="bg-game-purple border-8 border-black p-10 shadow-game flex flex-col justify-between group hover:translate-y-[-4px] transition-all">
                    <div className="space-y-6">
                       <div className="w-16 h-16 bg-game-yellow text-black border-4 border-black flex items-center justify-center">
                          <Zap size={32} fill="currentColor" />
                       </div>
                       <h2 className="text-4xl font-game text-white uppercase leading-none">AI WRITING <span className="text-game-pink italic">MISSIONS</span></h2>
                       <p className="text-sm font-pixel text-purple-100 uppercase tracking-widest leading-relaxed">
                          SCENARIO-BASED ROLEPLAY. <br/>
                          DYNAMIC LEVEL-UP CHALLENGES.
                       </p>
                    </div>
                    <button 
                      onClick={() => { setMode('retrieval'); setStep('retrieval-difficulty'); }}
                      className="mt-12 w-full py-6 bg-game-yellow text-black font-game text-sm uppercase border-4 border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
                    >
                      START MISSION
                    </button>
                 </div>
              </div>

              <div className="flex justify-center pt-8">
                 <div className="inline-flex items-center gap-8 bg-white px-8 py-4 border-4 border-black shadow-game">
                    <div className="flex flex-col">
                       <span className="text-[8px] font-game text-slate-400 uppercase tracking-widest">Global Progress</span>
                       <span className="text-sm font-game text-slate-900">LEVEL 02</span>
                    </div>
                    <div className="w-[200px] h-4 bg-slate-100 border-2 border-black overflow-hidden relative">
                       <motion.div 
                         initial={{ width: 0 }}
                         animate={{ width: '45%' }}
                         className="absolute inset-0 bg-game-pink"
                       />
                    </div>
                    <div className="flex flex-col text-right">
                       <span className="text-[8px] font-game text-slate-400 uppercase tracking-widest text-right">TOTAL XP</span>
                       <span className="text-sm font-game text-game-purple">1,240 XP</span>
                    </div>
                 </div>
              </div>
            </motion.div>
          )}

          {step === 'selection' && (
             <motion.div 
               key="test-selection"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0 }}
               className="space-y-12"
             >
                <div className="text-center space-y-4 max-w-3xl mx-auto">
                   <h1 className="text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-none uppercase">CHOOSE YOUR <span className="text-primary italic">PATH</span></h1>
                   <p className="text-lg text-slate-500 font-medium leading-relaxed">
                      Select a track and difficulty to begin your 10-12 question assessment.
                   </p>
                </div>

                <div className="flex flex-col items-center gap-8">
                   <div className="inline-flex bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
                      <button 
                        onClick={() => setMode('tests')}
                        className={`px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'tests' ? 'bg-white text-primary shadow-lg shadow-blue-100' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                         Standard Tests
                      </button>
                      <button 
                        onClick={() => { setMode('retrieval'); setRetrievalConfig({...retrievalConfig, level: selectedDifficulty || 'Beginner'}); setStep('retrieval-difficulty'); }}
                        className={`px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'retrieval' ? 'bg-white text-indigo-600 shadow-lg shadow-indigo-100' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                         AI Writing Missions
                      </button>
                   </div>

                   <div className="flex gap-3 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm">
                      {['Beginner', 'Intermediate', 'Advanced'].map(diff => (
                         <button
                           key={diff}
                           onClick={() => setSelectedDifficulty(diff)}
                           className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedDifficulty === diff ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'}`}
                         >
                            {diff}
                         </button>
                      ))}
                   </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                   <div className="space-y-8">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3 text-slate-900 font-black uppercase tracking-[0.2em] text-[10px]">
                            <Globe size={18} className="text-blue-500" />
                            <span>Direct Language Tracks</span>
                         </div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         {[
                           { name: 'English', sub: 'IELTS/TOEFL Prep', flag: '🇬🇧' },
                           { name: 'Spanish', sub: 'DELE/SIELE Expert', flag: '🇪🇸' },
                           { name: 'French', sub: 'DELF/DALF Master', flag: '🇫🇷' },
                           { name: 'German', sub: 'TestDaF Specialized', flag: '🇩🇪' },
                           { name: 'Italian', sub: 'CELI Proficiency', flag: '🇮🇹' },
                           { name: 'Portuguese', sub: 'Business Fluency', flag: '🇵🇹' },
                           { name: 'Russian', sub: 'TORFL Grammar', flag: '🇷🇺' },
                           { name: 'Japanese', sub: 'JLPT N1/N2 Focus', flag: '🇯🇵' },
                           { name: 'Swedish', sub: 'Expert Comms', flag: '🇸🇪' },
                           { name: 'Turkish', sub: 'Professional Use', flag: '🇹🇷' }
                         ].map((item, i) => (
                           <button 
                             key={i} 
                             disabled={!selectedDifficulty}
                             onClick={() => {
                                setSelectedTest({ ...item, type: 'language' });
                                setStep('assessment-interface');
                             }}
                             className={`group text-left p-6 bg-white rounded-[40px] border-4 transition-all ${!selectedDifficulty ? 'opacity-50 cursor-not-allowed border-slate-100' : 'border-slate-100 hover:border-primary hover:shadow-2xl hover:translate-y-[-4px]'}`}
                           >
                             <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 group-hover:bg-blue-50 transition-colors">
                                   <span className="text-2xl">{item.flag}</span>
                                </div>
                                <div className="overflow-hidden">
                                   <h4 className="text-lg font-black text-slate-900 leading-none">{item.name}</h4>
                                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1.5 truncate">{item.sub}</p>
                                </div>
                             </div>
                             <div className="flex items-center justify-between pt-2">
                                <span className="text-[8px] font-black uppercase text-slate-300">
                                   {selectedDifficulty === 'Beginner' ? '10 QUESTIONS' : '12 QUESTIONS'}
                                </span>
                                {selectedDifficulty && <ArrowRight size={16} className="text-primary opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />}
                             </div>
                           </button>
                         ))}
                      </div>
                   </div>

                   <div className="space-y-8">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3 text-slate-900 font-black uppercase tracking-[0.2em] text-[10px]">
                            <Briefcase size={18} className="text-indigo-500" />
                            <span>Professional Missions</span>
                         </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         {[
                           { name: 'Business', sub: 'Meetings & Negotiating', icon: <Briefcase className="text-blue-600" /> },
                           { name: 'Medical', sub: 'Patient Care & Terminology', icon: <Stethoscope className="text-rose-500" /> },
                           { name: 'IT & Dev', sub: 'Technical Documentation', icon: <Zap className="text-sky-500" fill="currentColor" /> },
                           { name: 'Engineering', sub: 'Precision Vocabulary', icon: <Settings className="text-slate-400" /> },
                           { name: 'Aviation', sub: 'Radio & Protocol', icon: <Plane className="text-indigo-400" /> },
                           { name: 'Tourism', sub: 'Hospitality Management', icon: <Globe className="text-emerald-400" /> },
                           { name: 'Academic', sub: 'Research & Lecturing', icon: <GraduationCap className="text-purple-400" /> },
                           { name: 'Legal', sub: 'Contract Law & Formal', icon: <FileText className="text-slate-800" /> },
                           { name: 'Marketing', sub: 'Copywriting & Sales', icon: <Target size={20} className="text-orange-500" /> },
                           { name: 'Architecture', sub: 'Design & Presentation', icon: <Star size={20} className="text-teal-500" /> }
                         ].map((item, i) => (
                           <button 
                             key={i} 
                             disabled={!selectedDifficulty}
                             onClick={() => {
                                setSelectedTest({ ...item, type: 'professional' });
                                setStep('assessment-interface');
                             }}
                             className={`group text-left p-6 bg-white rounded-[40px] border-4 transition-all ${!selectedDifficulty ? 'opacity-50 cursor-not-allowed border-slate-100' : 'border-slate-100 hover:border-indigo-600 hover:shadow-2xl hover:translate-y-[-4px]'}`}
                           >
                             <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 group-hover:bg-indigo-50 transition-colors">
                                   {item.icon}
                                </div>
                                <div className="overflow-hidden">
                                   <h4 className="text-lg font-black text-slate-900 leading-none truncate">{item.name}</h4>
                                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1.5 truncate">{item.sub}</p>
                                </div>
                             </div>
                             <div className="flex items-center justify-between pt-2">
                                <span className="text-[8px] font-black uppercase text-slate-300">
                                   {selectedDifficulty === 'Beginner' ? '10 QUESTIONS' : '12 QUESTIONS'}
                                </span>
                                {selectedDifficulty && <ArrowRight size={16} className="text-indigo-600 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />}
                             </div>
                           </button>
                         ))}
                      </div>
                   </div>
                </div>

                <div className="flex justify-center pt-10">
                   <button onClick={() => setStep('landing')} className="text-[12px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-2">
                      <X size={20} /> Close Sector Hub
                   </button>
                </div>
             </motion.div>
          )}

          {step === 'writing-selection' && (
             <motion.div 
               key="writing-selection"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="max-w-5xl mx-auto space-y-8"
             >
                 {(() => {
                    const allScenarios = [...dbScenarios, ...aiScenarios];
                    const filtered = allScenarios.filter(s => s.path?.toLowerCase().includes('direct'));
                    
                    return (
                        <div className="bg-white border-8 border-black p-10 shadow-game space-y-10">
                            <div className="flex items-center justify-between border-b-4 border-slate-50 pb-6">
                               <button onClick={() => setStep('selection')} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">← Back to Paths</button>
                               <div className="flex items-center gap-4">
                                  {filtered.length > 0 && (
                                     <button 
                                       onClick={() => generateMissions(true)}
                                       disabled={isGeneratingMissions}
                                       className="text-[10px] font-game text-primary hover:text-primary-dark transition-all flex items-center gap-2 border-2 border-primary px-3 py-1 uppercase active:scale-95"
                                     >
                                        <Cpu size={14} className={isGeneratingMissions ? 'animate-spin' : ''} />
                                        Regenerate with AI
                                     </button>
                                  )}
                                  <div className="text-right">
                                     <span className="text-[10px] font-game text-slate-400 uppercase tracking-widest block">WRITING MISSIONS</span>
                                     <span className="text-[10px] font-pixel text-game-pink uppercase">OBJECTIVE ACQUISITION</span>
                                  </div>
                               </div>
                            </div>

                            {missionsError && !isGeneratingMissions && (
                               <AiErrorNotice error={missionsError} onRetry={() => generateMissions()} onCreateAccount={() => navigate('auth')} />
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
                               {filtered.length === 0 && !isGeneratingMissions ? (
                                  <div className="col-span-full p-20 text-center bg-slate-50 border-4 border-dashed border-slate-200 space-y-6">
                                     <div className="w-20 h-20 bg-white border-4 border-black flex items-center justify-center mx-auto">
                                        <Zap size={32} className="text-slate-200" />
                                     </div>
                                     <div className="space-y-4">
                                        <span className="font-game text-slate-900 uppercase block">No Direct Missions Found</span>
                                        <button 
                                          onClick={() => generateMissions()}
                                          className="px-8 py-4 bg-primary text-white font-game text-xs uppercase border-4 border-black shadow-game"
                                        >
                                           Generate Missions
                                        </button>
                                     </div>
                                  </div>
                               ) : (
                                  filtered.map((scenario, i) => (
                                     <button 
                                       key={scenario.id || i}
                                       onClick={() => startMission(scenario)}
                                       className="bg-slate-50 border-4 border-black p-6 shadow-game text-left hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all group relative overflow-hidden"
                                     >
                                        <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-5 transition-opacity"></div>
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-4">
                                               <span className="text-[10px] font-game text-game-pink bg-white border border-black px-2 py-1">XP +{scenario.xp_reward || 30}</span>
                                               <span className="text-[8px] font-black uppercase text-slate-400">{scenario.difficulty}</span>
                                            </div>
                                            <h4 className="text-lg font-game uppercase tracking-tighter mb-3 leading-none text-slate-900">{scenario.title}</h4>
                                            <p className="text-[8px] font-pixel text-slate-400 uppercase tracking-widest leading-relaxed line-clamp-2">{scenario.description}</p>
                                            <div className="mt-6 flex items-center gap-2 text-game-pink font-game text-[10px] uppercase">
                                               <span>Initiate Mission</span>
                                               <ArrowRight size={14} />
                                            </div>
                                        </div>
                                     </button>
                                  ))
                               )}
                            </div>
                        </div>
                    );
                 })()}
             </motion.div>
          )}

          {step === 'writing-interface' && (
             <motion.div 
               key="writing-interface"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="max-w-4xl mx-auto space-y-6"
             >
                <div className="bg-white border-4 border-black p-6 flex justify-between items-center shadow-game">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-game-pink text-white border-2 border-black flex items-center justify-center font-black">
                          <FileText size={24} />
                       </div>
                       <div>
                          <h3 className="text-[10px] font-game text-slate-400 uppercase tracking-widest leading-none mb-1">WRITING MISSION</h3>
                          <span className="text-xl font-game text-slate-900 uppercase tracking-tighter">{retrievalConfig.context}</span>
                       </div>
                    </div>
                    <button onClick={() => setStep('writing-selection')} className="text-slate-400 hover:text-slate-900">
                       <X size={24} />
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   <div className="bg-slate-900 border-4 border-black p-8 text-white space-y-6 shadow-game">
                      <div className="space-y-2">
                         <span className="text-[8px] font-game text-game-pink uppercase tracking-[0.3em]">THE TASK</span>
                         <h4 className="text-lg font-game uppercase tracking-tighter">Draft your response</h4>
                      </div>
                      <p className="text-xs font-pixel text-slate-300 uppercase leading-loose tracking-widest">
                         {[...dbScenarios, ...aiScenarios].find(s => s.id === retrievalConfig.scenario_id)?.description}
                      </p>
                      <div className="pt-6 border-t border-white/10 space-y-4">
                         <div className="flex items-center gap-2">
                            <Check size={14} className="text-emerald-400" />
                            <span className="text-[8px] font-game text-slate-400 uppercase">CEFR LEVEL: {retrievalConfig.level}</span>
                         </div>
                         <div className="flex items-center gap-2">
                            <Check size={14} className="text-emerald-400" />
                            <span className="text-[8px] font-game text-slate-400 uppercase">ESTIMATED REWARD: 30 XP</span>
                         </div>
                      </div>
                   </div>

                   <div className="bg-white border-4 border-black p-8 shadow-game space-y-6">
                      <textarea 
                        className="w-full h-[300px] p-6 bg-slate-50 border-2 border-black font-game text-sm uppercase outline-none focus:border-game-pink resize-none placeholder:text-slate-200"
                        placeholder="Write your response here..."
                        value={userRetrievalInput}
                        onChange={(e) => setUserRetrievalInput(e.target.value)}
                      />
                      {missionError && (
                        <AiErrorNotice error={missionError} onRetry={() => setMissionError(null)} />
                      )}
                      <button 
                        onClick={async () => {
                           if (!userRetrievalInput.trim()) return;
                           setMissionError(null);
                           setGenerating(true);
                           
                           try {
                              await ensureSession();
                              const { data, error } = await supabase.from('mission_logs').insert([{
                                 mission_title: retrievalConfig.context,
                                 xp_earned: 30
                              }]).select().single();
                              if (error) throw new Error(error.message);
                              onXp(await awardXp('writing', data.id));
                              setUserRetrievalInput('');
                              setStep('results');
                           } catch (err) {
                              console.error("Error saving writing mission:", (err as Error).message);
                              setMissionError(new AiError('network', "Couldn't save your mission. Check your connection and try again."));
                           }
                           setGenerating(false);
                        }}
                        className="w-full py-4 bg-game-pink text-white font-game text-sm uppercase border-4 border-black shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                      >
                         Submit Mission
                      </button>
                   </div>
                </div>
             </motion.div>
          )}

          {step === 'results' && (
             <motion.div 
               key="results"
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="max-w-2xl mx-auto text-center space-y-8 py-20"
             >
                <div className="w-32 h-32 bg-game-yellow border-8 border-black mx-auto flex items-center justify-center shadow-game rotate-3 mb-10">
                   <Trophy size={64} />
                </div>
                <div className="space-y-4">
                   <h2 className="text-5xl font-game uppercase tracking-tighter text-slate-900 leading-none">
                      {mode === 'tests' ? 'ASSESSMENT FINISHED' : 'MISSION COMPLETE'}
                   </h2>
                   <p className="text-sm font-pixel text-slate-400 uppercase tracking-widest leading-relaxed">
                      {mode === 'tests' 
                        ? `You have completed the ${selectedTest?.name} assessment.`
                        : `You have successfully completed the ${retrievalConfig.context} mission.`
                      }
                   </p>
                </div>

                {mode === 'tests' ? (
                  <div className="bg-white border-8 border-black p-8 shadow-game inline-block rotate-[-2deg]">
                    <span className="text-[10px] font-game text-slate-400 uppercase block mb-4">PERFORMANCE EVALUATION</span>
                    <div className="flex flex-col gap-6">
                      <div className="flex gap-8 items-center justify-center">
                         <div className="flex flex-col items-center">
                            <span className="text-[8px] font-pixel text-emerald-500 uppercase mb-1">CORRECT</span>
                            <span className="text-3xl font-game text-emerald-600">{score}</span>
                         </div>
                         <div className="h-12 w-[4px] bg-slate-100" />
                         <div className="flex flex-col items-center">
                            <span className="text-[8px] font-pixel text-rose-500 uppercase mb-1">WRONG</span>
                            <span className="text-3xl font-game text-rose-600">{dynamicQuestions.length - score}</span>
                         </div>
                      </div>
                      <div className="border-t-2 border-slate-100 pt-4">
                        <span className="text-[8px] font-pixel text-slate-400 uppercase mb-1">SUCCESS RATE</span>
                        <div className="text-4xl font-game text-slate-900">
                          {((score / (dynamicQuestions.length || 1)) * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div className="bg-slate-50 p-3 border border-slate-200">
                        <span className="text-[6px] font-game text-slate-400 uppercase block mb-1">RECENT TEST DATA</span>
                        <span className="text-[10px] font-game text-slate-900 uppercase">{selectedTest?.name} TRACK</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border-8 border-black p-8 shadow-game inline-block rotate-[-2deg]">
                    <span className="text-[10px] font-game text-slate-400 uppercase block mb-4">REWARDS UNLOCKED</span>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-2 text-game-purple font-game">
                           <Star size={20} fill="currentColor" />
                           <span>+{missionXP} XP</span>
                        </div>
                        <div className="h-6 w-[2px] bg-slate-100" />
                        <div className="flex items-center gap-2 text-game-pink font-game">
                           <Award size={20} />
                           <span>CERTIFICATE</span>
                        </div>
                    </div>
                  </div>
                )}

                <button 
                  onClick={() => {
                    setStep('landing');
                    setScore(0);
                    setMissionXP(0);
                    setRemainingTurns(7);
                  }}
                  className="block w-full py-6 bg-slate-900 text-white font-game text-sm uppercase border-4 border-black shadow-game hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
                >
                   BACK TO HUB
                </button>
             </motion.div>
          )}

          {step === 'retrieval-difficulty' && (
             <motion.div 
               key="difficulty"
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="max-w-4xl mx-auto space-y-8"
             >
                <div className="text-center space-y-4">
                   <h2 className="text-4xl font-game uppercase tracking-tighter text-slate-900">1. TARGET <span className="text-primary italic">LANGUAGE</span></h2>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                   {[
                      { name: 'English', flag: '🇬🇧' },
                      { name: 'Spanish', flag: '🇪🇸' },
                      { name: 'French', flag: '🇫🇷' },
                      { name: 'German', flag: '🇩🇪' },
                      { name: 'Italian', flag: '🇮🇹' },
                      { name: 'Portuguese', flag: '🇵🇹' },
                      { name: 'Russian', flag: '🇷🇺' },
                      { name: 'Japanese', flag: '🇯🇵' },
                      { name: 'Korean', flag: '🇰🇷' },
                      { name: 'Turkish', flag: '🇹🇷' }
                   ].map((lang) => (
                      <button 
                        key={lang.name}
                        onClick={() => setRetrievalConfig({...retrievalConfig, language: lang.name, languageFlag: lang.flag})}
                        className={`p-4 border-4 border-black transition-all flex flex-col items-center gap-2 ${retrievalConfig.language === lang.name ? 'bg-slate-900 text-white shadow-xl translate-y-[-4px]' : 'bg-white hover:bg-slate-50'}`}
                      >
                         <span className="text-2xl">{lang.flag}</span>
                         <span className="text-[10px] font-game uppercase">{lang.name}</span>
                      </button>
                   ))}
                </div>

                <div className="text-center space-y-4 pt-8">
                   <h2 className="text-4xl font-game uppercase tracking-tighter text-slate-900">2. MISSION <span className="text-game-pink italic">LEVEL</span></h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {[
                      { id: 'Beginner', label: 'BEGINNER', color: 'bg-emerald-50 border-emerald-200 text-emerald-600', desc: 'Survival basics.' },
                      { id: 'Intermediate', label: 'INTERMEDIATE', color: 'bg-blue-50 border-blue-200 text-blue-600', desc: 'Complex discussion.' },
                      { id: 'Advanced', label: 'ADVANCED', color: 'bg-rose-50 border-rose-200 text-rose-600', desc: 'Nuanced debate.' }
                   ].map((lvl) => (
                      <button 
                        key={lvl.id}
                        onClick={() => {
                           setRetrievalConfig({...retrievalConfig, level: lvl.id});
                           setStep('retrieval-selection');
                        }}
                        className={`p-8 border-4 border-black shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all group ${lvl.color}`}
                      >
                         <h4 className="text-xl font-game mb-2 uppercase">{lvl.label}</h4>
                         <p className="text-[10px] font-pixel uppercase opacity-70 leading-relaxed">{lvl.desc}</p>
                      </button>
                   ))}
                </div>
                
                <div className="flex justify-center pt-8">
                   <button onClick={() => setStep('landing')} className="text-slate-400 font-game text-[10px] uppercase tracking-widest hover:text-slate-900 transition-colors">← ABORT MISSION</button>
                </div>
             </motion.div>
          )}

          {step === 'retrieval-selection' && (
             <motion.div 
               key="selection"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="max-w-4xl mx-auto space-y-8"
             >
                <div className="flex items-center justify-between">
                  <button onClick={() => setStep('retrieval-difficulty')} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">← Back to Difficulty</button>
                  <div className="px-4 py-2 bg-slate-900 text-white font-game text-[10px] uppercase border-4 border-black">
                     LVL: {retrievalConfig.level}
                  </div>
                </div>

                <div className="bg-sky-100 border-8 border-black p-10 shadow-game space-y-10">
                   <div className="space-y-2">
                      <h2 className="text-4xl font-game uppercase tracking-tighter text-black">SELECT YOUR <span className="text-game-pink italic">ARENA</span></h2>
                      <p className="text-[10px] font-pixel text-slate-500 uppercase tracking-widest">Choose a specialized training environment</p>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        onClick={() => {
                           setRetrievalConfig({...retrievalConfig, path: 'direct'});
                           setStep('retrieval-scenarios');
                        }}
                        className="p-10 border-8 border-black bg-white hover:bg-yellow-50 hover:border-game-yellow shadow-game text-center group transition-all"
                      >
                         <div className="w-20 h-20 bg-slate-50 mx-auto mb-6 border-4 border-black flex items-center justify-center group-hover:bg-game-yellow/20 transition-colors">
                            <Globe size={40} className="text-game-yellow" />
                         </div>
                         <h4 className="text-xl font-game mb-2 uppercase tracking-tighter text-black leading-none">DIRECT TRACK</h4>
                         <p className="text-[10px] font-pixel opacity-70 uppercase tracking-widest leading-relaxed text-slate-500">Daily social interactions</p>
                      </motion.button>

                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        onClick={() => {
                           setRetrievalConfig({...retrievalConfig, path: 'job'});
                           setStep('retrieval-role');
                        }}
                        className="p-10 border-8 border-black bg-white hover:bg-pink-50 hover:border-game-pink shadow-game text-center group transition-all"
                      >
                         <div className="w-20 h-20 bg-slate-50 mx-auto mb-6 border-4 border-black flex items-center justify-center group-hover:bg-game-pink/20 transition-colors">
                            <Briefcase size={40} className="text-game-pink" />
                         </div>
                         <h4 className="text-xl font-game mb-2 uppercase tracking-tighter text-black leading-none">JOB TRACK</h4>
                         <p className="text-[10px] font-pixel opacity-70 uppercase tracking-widest leading-relaxed text-slate-500">Professional assessments</p>
                      </motion.button>
                   </div>
                </div>
             </motion.div>
          )}

          {step === 'retrieval-role' && (
             <motion.div 
               key="roles"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="max-w-5xl mx-auto space-y-8"
             >
                <div className="flex items-center justify-between">
                   <button onClick={() => setStep('retrieval-selection')} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">← Back to Track</button>
                   <span className="text-[10px] font-game text-slate-400 uppercase tracking-widest">CAREER SELECTION</span>
                </div>

                <div className="bg-indigo-50 border-8 border-black p-10 shadow-game space-y-10">
                   <div className="space-y-2">
                       <h2 className="text-4xl font-game uppercase tracking-tighter text-indigo-900">IDENTIFY YOUR <span className="text-primary italic">ROLE</span></h2>
                       <p className="text-[10px] font-pixel text-indigo-400 uppercase tracking-widest">The scenario will adapt to your expertise</p>
                   </div>

                   <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[50vh] overflow-y-auto pr-4 custom-scrollbar">
                      {[
                        { id: 'engineer', name: 'Software Engineer', icon: <Cpu />, color: 'bg-blue-100 text-blue-600' },
                        { id: 'doctor', name: 'Medical Doctor', icon: <Stethoscope />, color: 'bg-rose-100 text-rose-600' },
                        { id: 'marketing', name: 'Marketing Manager', icon: <Target />, color: 'bg-orange-100 text-orange-600' },
                        { id: 'hr', name: 'HR Specialist', icon: <FileText />, color: 'bg-teal-100 text-teal-600' },
                        { id: 'pilot', name: 'Airline Pilot', icon: <Plane />, color: 'bg-indigo-100 text-indigo-600' },
                        { id: 'chef', name: 'Executive Chef', icon: <Activity />, color: 'bg-amber-100 text-amber-600' },
                        { id: 'architect', name: 'Lead Architect', icon: <Globe />, color: 'bg-cyan-100 text-cyan-600' },
                        { id: 'lawyer', name: 'Corporate Lawyer', icon: <Shield />, color: 'bg-slate-100 text-slate-800' },
                        { id: 'designer', name: 'Product Designer', icon: <Star />, color: 'bg-pink-100 text-pink-600' },
                        { id: 'academic', name: 'Researcher', icon: <GraduationCap />, color: 'bg-purple-100 text-purple-600' },
                        { id: 'pm', name: 'Project Manager', icon: <Check />, color: 'bg-emerald-100 text-emerald-600' },
                        { id: 'sales', name: 'Sales Executive', icon: <TrendingUp />, color: 'bg-green-100 text-green-600' }
                      ].map((role) => (
                         <button 
                           key={role.id}
                           onClick={() => {
                              setSelectedRole(role);
                              setStep('retrieval-scenarios');
                           }}
                           className="p-6 border-4 border-black bg-white hover:bg-slate-50 hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all shadow-game text-center group"
                         >
                            <div className={`w-12 h-12 ${role.color} mx-auto mb-4 border-2 border-black flex items-center justify-center`}>
                               {role.icon}
                            </div>
                            <h4 className="text-[10px] font-game uppercase tracking-tight leading-tight">{role.name}</h4>
                         </button>
                      ))}
                   </div>
                </div>
             </motion.div>
          )}

          {step === 'retrieval-scenarios' && (
             <motion.div 
               key="scenarios"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="max-w-5xl mx-auto space-y-8"
             >
                 {(() => {
                    const levelMap: Record<string, string[]> = {
                       'Beginner': ['A1', 'A2'],
                       'Intermediate': ['B1', 'B2'],
                       'Advanced': ['C1', 'C2']
                    };
                    
                    const allScenarios = [...dbScenarios, ...aiScenarios];
                    const filtered = allScenarios.filter(s => {
                       if (!s.path) return false;
                       
                       const uiPath = retrievalConfig.path?.toLowerCase().trim();
                       const isMatchPath = s.path?.toLowerCase().includes(uiPath || '');
                       
                       const allowedLevels = levelMap[retrievalConfig.level] || [];
                       const isMatchDiff = s.id?.toString().startsWith('ai-gen-') 
                          ? true // AI generated are already targeted for this level
                          : allowedLevels.some(l => s.difficulty?.toUpperCase().includes(l));
                       
                       // CRITICAL: Ensure role match for job track
                       const isMatchRole = uiPath === 'job' 
                          ? (s.role?.toLowerCase().trim() === selectedRole?.name?.toLowerCase().trim()) 
                          : true;
                          
                       return isMatchPath && isMatchDiff && isMatchRole;
                    });

                    return (
                        <div className="bg-white border-8 border-black p-10 shadow-game space-y-10">
                            <div className="flex items-center justify-between border-b-4 border-slate-50 pb-6">
                               <button onClick={() => {
                                  setAiScenarios([]);
                                  selectedRole ? setStep('retrieval-role') : setStep('retrieval-selection');
                               }} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">← Back to Path</button>
                               <div className="flex items-center gap-4 text-right">
                                  {filtered.length > 0 && (
                                     <button 
                                       onClick={() => generateMissions(true)}
                                       disabled={isGeneratingMissions}
                                       className="text-[10px] font-game text-game-pink hover:text-game-pink transition-all flex items-center gap-2 border-2 border-game-pink px-4 py-1.5 uppercase shadow-[2px_2px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                                     >
                                        <Cpu size={14} className={isGeneratingMissions ? 'animate-spin' : ''} />
                                        Refresh Intel
                                     </button>
                                  )}
                                  <div className="text-right">
                                     <span className="text-[10px] font-game text-slate-400 uppercase tracking-widest block">MISSION SELECTION</span>
                                     <span className="text-[10px] font-pixel text-primary uppercase">{selectedRole?.name || 'General Path'}</span>
                                  </div>
                               </div>
                            </div>

                            {missionsError && !isGeneratingMissions && (
                               <AiErrorNotice error={missionsError} onRetry={() => generateMissions()} onCreateAccount={() => navigate('auth')} />
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
                               {allScenarios.length === 0 && !isGeneratingMissions ? (
                                  <div className="col-span-full p-20 text-center bg-slate-50 border-4 border-dashed border-slate-200 space-y-6">
                                     <div className="w-20 h-20 bg-white border-4 border-black flex items-center justify-center mx-auto animate-pulse">
                                        <Zap size={32} className="text-slate-200" />
                                     </div>
                                     <div className="space-y-4">
                                        <div className="space-y-2">
                                           <span className="font-game text-slate-900 uppercase block">Database Connection Required</span>
                                           <p className="text-[10px] font-pixel text-slate-400 uppercase tracking-widest leading-relaxed max-w-sm mx-auto">
                                              Execute the <span className="text-primary">supabase_schema.sql</span> script to populate mission data, or use our AI Commander.
                                           </p>
                                        </div>
                                        <button 
                                          onClick={() => generateMissions()}
                                          className="px-8 py-4 bg-primary text-white font-game text-xs uppercase border-4 border-black shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                                        >
                                           Summon AI Missions
                                        </button>
                                     </div>
                                  </div>
                               ) : filtered.length === 0 && !isGeneratingMissions ? (
                                  <div className="col-span-full p-20 text-center bg-slate-50 border-4 border-dashed border-slate-200 space-y-6">
                                     <div className="w-20 h-20 bg-white border-4 border-black flex items-center justify-center mx-auto">
                                        <Search size={32} className="text-slate-400" />
                                     </div>
                                     <div className="space-y-4">
                                        <div className="space-y-2">
                                           <span className="font-game text-slate-400 uppercase block">No Missions Found For This Criteria</span>
                                           <p className="text-[10px] font-pixel text-slate-400 uppercase tracking-widest leading-relaxed">
                                              Level: {retrievalConfig.level} | Track: {retrievalConfig.path} {selectedRole ? `| Role: ${selectedRole.name}` : ''}
                                           </p>
                                        </div>
                                        <button 
                                          onClick={() => generateMissions()}
                                          className="px-8 py-4 bg-game-pink text-white font-game text-xs uppercase border-4 border-black shadow-game hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                                        >
                                           Deploy AI Mission Generator
                                        </button>
                                     </div>
                                  </div>
                               ) : isGeneratingMissions ? (
                                  <div className="col-span-full p-20 text-center flex flex-col items-center justify-center space-y-6">
                                     <div className="w-16 h-16 bg-white border-4 border-black flex items-center justify-center animate-spin-slow">
                                        <Cpu size={32} className="text-primary" />
                                     </div>
                                     <span className="font-game text-slate-900 uppercase animate-pulse">Scanning Grid for Missions...</span>
                                  </div>
                               ) : (
                                  filtered.map((scenario, i) => (
                                     <button 
                                       key={scenario.id || i}
                                       onClick={() => startMission(scenario)}
                                       className="bg-slate-50 border-4 border-black p-6 shadow-game text-left hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all group relative overflow-hidden"
                                     >
                                        <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-5 transition-opacity"></div>
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-4">
                                               <div className="flex flex-col gap-1">
                                                  <span className="text-[10px] font-game text-primary bg-white border border-black px-2 py-0.5 w-fit">XP +{scenario.xp_reward || 0}</span>
                                                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{scenario.difficulty}</span>
                                               </div>
                                               <Star size={16} className="text-slate-200 group-hover:text-game-yellow transition-colors" />
                                            </div>
                                            <h4 className="text-lg font-game uppercase tracking-tighter mb-3 leading-none text-slate-900">{scenario.title}</h4>
                                            <p className="text-[9px] font-pixel text-slate-400 uppercase tracking-widest leading-relaxed line-clamp-3">{scenario.description}</p>
                                            <div className="mt-6 flex items-center gap-2 text-primary font-game text-[10px] uppercase">
                                               <span>Commence Mission</span>
                                               <ArrowRight size={14} />
                                            </div>
                                        </div>
                                     </button>
                                  ))
                               )}
                            </div>
                        </div>
                    );
                 })()}
             </motion.div>
          )}

          {step === 'assessment-interface' && (
             <motion.div 
               key="test-interface"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="max-w-4xl mx-auto space-y-8"
             >
                <div className="flex items-center justify-between bg-white p-6 border-4 border-black shadow-game">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/10 text-primary border-4 border-black flex items-center justify-center font-black">
                         {selectedTest?.name?.charAt(0)}
                      </div>
                      <div>
                         <h3 className="text-[10px] font-game text-slate-400 uppercase tracking-widest leading-none mb-1">Standard Assessment</h3>
                         <div className="flex items-center gap-3">
                            <span className="text-xl font-game text-slate-900 uppercase tracking-tighter">{selectedTest?.name}</span>
                            <span className="text-[10px] bg-slate-100 px-2 py-0.5 font-bold rounded text-slate-500">{selectedDifficulty}</span>
                         </div>
                      </div>
                   </div>
                   <div className="flex items-center gap-6">
                      <div className="text-right">
                         <span className="text-[10px] font-game text-slate-400 uppercase block">Progress</span>
                         <span className="text-sm font-game text-slate-900 leading-none">{currentQuestionIndex}/{dynamicQuestions.length || '10'}</span>
                      </div>
                      <button onClick={() => setStep('selection')} className="text-slate-400 hover:text-slate-900 transition-colors">
                         <X size={24} />
                      </button>
                   </div>
                </div>

                {testError && dynamicQuestions.length === 0 ? (
                   <div className="bg-white border-8 border-black p-12 shadow-game min-h-[400px] flex items-center justify-center">
                      <AiErrorNotice error={testError} onRetry={() => setTestAttempt(n => n + 1)} onCreateAccount={() => navigate('auth')} />
                   </div>
                ) : dynamicQuestions.length === 0 ? (
                   <div className="bg-white border-8 border-black p-12 shadow-game space-y-10 min-h-[400px] flex flex-col items-center justify-center text-center">
                      <div className="w-24 h-24 bg-slate-50 border-4 border-black flex items-center justify-center animate-pulse mb-8">
                         <Cpu size={48} className="text-slate-200" />
                      </div>
                      <div className="space-y-4">
                         <h2 className="text-3xl font-game uppercase tracking-tighter text-slate-900">Initializing Engine</h2>
                         <p className="text-sm font-pixel text-slate-400 uppercase tracking-widest max-w-sm">Generating assessment...</p>
                      </div>
                      <div className="w-full max-w-xs h-4 bg-slate-100 border-2 border-black mt-8 overflow-hidden relative">
                         <motion.div 
                           initial={{ width: 0 }}
                           animate={{ width: '100%' }}
                           transition={{ duration: 3, repeat: Infinity }}
                           className="absolute inset-0 bg-primary"
                         />
                      </div>
                   </div>
                ) : (
                   <div className="bg-white border-8 border-black p-10 shadow-game space-y-10 min-h-[500px]">
                      <div className="flex justify-between items-center pb-6 border-b-4 border-slate-100">
                         <div className="space-y-1">
                            <span className="text-[10px] font-game text-primary uppercase">Question {currentQuestionIndex + 1} of {dynamicQuestions.length}</span>
                         </div>
                      </div>

                      <div className="space-y-8 pt-4">
                         <h2 className="text-2xl font-game uppercase tracking-tighter leading-tight">{dynamicQuestions[currentQuestionIndex].question}</h2>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {dynamicQuestions[currentQuestionIndex].options.map((opt: string, i: number) => (
                               <button 
                                 key={i}
                                 onClick={() => {
                                   const isCorrect = i === dynamicQuestions[currentQuestionIndex].correct;
                                   const newScore = isCorrect ? score + 1 : score;
                                   if (isCorrect) setScore(newScore);

                                   if (currentQuestionIndex < dynamicQuestions.length - 1) {
                                     setCurrentQuestionIndex(prev => prev + 1);
                                   } else {
                                     // Save test result to Supabase
                                     const totalQuestions = dynamicQuestions.length;
                                     const successRate = (newScore / totalQuestions) * 100;
                                     
                                     if (session?.user) {
                                       supabase.from('test_results').insert([{
                                         test_name: selectedTest?.name || 'General Test',
                                         difficulty: selectedDifficulty,
                                         correct_answers: newScore,
                                         total_questions: totalQuestions,
                                         success_rate: parseFloat(successRate.toFixed(2)),
                                         score: parseFloat(successRate.toFixed(2))
                                       }]).then(({ error }) => {
                                         if (error) {
                                           console.error("Error saving test result:", error.message);
                                         } else if (session?.user) {
                                           localStorage.removeItem(`dashboard_cache_${session.user.id}`);
                                         }
                                       });
                                     }
                                     
                                     setStep('results');
                                   }
                                 }}
                                 className="p-8 bg-white border-4 border-slate-100 rounded-[32px] text-left hover:border-primary hover:shadow-2xl hover:translate-y-[-2px] transition-all font-game text-sm uppercase group"
                               >
                                  <div className="flex items-center gap-6">
                                     <span className="w-12 h-12 rounded-2xl border-2 border-slate-100 flex items-center justify-center text-xs group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all shrink-0">
                                        {String.fromCharCode(65 + i)}
                                     </span>
                                     <span className="text-slate-700 leading-tight">{opt}</span>
                                  </div>
                               </button>
                            ))}
                         </div>
                      </div>
                   </div>
                )}
             </motion.div>
          )}

          {step === 'mission-interface' && (
             <motion.div 
               key="interface"
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0 }}
               className="max-w-4xl mx-auto space-y-4"
             >
               <div className="flex items-center justify-between bg-white px-6 py-4 border-4 border-black shadow-sm">
                 <div className="flex items-center gap-6">
                   <div className="w-14 h-14 bg-slate-50 border-2 border-black flex items-center justify-center">
                     <img src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${retrievalConfig.context}`} alt="NPC" className="scale-110" />
                   </div>
                   <div>
                     <div className="flex items-center gap-2 mb-1">
                        <span className="text-[8px] font-game text-primary uppercase tracking-widest px-1.5 py-0.5 bg-blue-50 border border-blue-100 italic">MISSION ACTIVE</span>
                        <span className="text-xs">{retrievalConfig.languageFlag}</span>
                        <span className="text-[8px] bg-game-yellow text-black px-1.5 py-0.5 font-game border border-black uppercase">{retrievalConfig.level}</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <span className="text-xl font-game text-slate-900 uppercase tracking-tighter">{retrievalConfig.context}</span>
                     </div>
                     {selectedRole && (
                        <p className="text-[8px] font-pixel text-slate-400 uppercase">AS: {selectedRole.name}</p>
                     )}
                   </div>
                 </div>
                 
                 <div className="flex items-center gap-6">
                    <div className="hidden sm:flex items-center gap-4">
                       <div className="text-right">
                          <span className="text-[8px] font-game text-slate-400 uppercase block leading-none mb-0.5">EST. REWARD</span>
                          <span className="text-lg font-game text-game-pink leading-none">+{missionXP} XP</span>
                       </div>
                       <div className="w-10 h-10 bg-slate-50 border-2 border-black flex flex-col items-center justify-center">
                          <span className="text-[6px] font-game text-slate-400 leading-none">TURNS</span>
                          <div className="text-slate-900 font-game text-sm leading-none mt-0.5">{remainingTurns}</div>
                       </div>
                    </div>
                    <button 
                      onClick={() => {
                        // All turn-based XP has already been added to total, 
                        // but we check if session XP reset is needed
                        setStep('retrieval-scenarios');
                        setRetrievalDialogue([]);
                        setMissionXP(0);
                        setRemainingTurns(7);
                      }} 
                      className="text-slate-300 hover:text-rose-500 transition-colors"
                    >
                      <X size={24} />
                    </button>
                 </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                 <div className="lg:col-span-3 space-y-4">
                    <div className="bg-white border-4 border-black p-4 shadow-sm text-center">
                       <div className="relative mb-4">
                              <PolyCompanion 
                                 status={polyStatus} 
                                 isGenerating={isAiProcessing} 
                                 view="practice-tests"
                                 position="relative"
                                 scale={0.55}
                                 level={retrievalStats.level}
                                 xp={retrievalStats.xp}
                              />
                          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-black text-white px-3 py-0.5 border border-white text-[8px] font-game uppercase">
                             POLY-DOR
                          </div>
                       </div>
                       <div className="bg-slate-50 p-2 border border-slate-100">
                          <span className="text-[6px] font-game text-slate-400 uppercase block mb-1">SIGNAL</span>
                          <div className="flex gap-1 justify-center">
                             {[1,2,3,4,5].map(i => <div key={i} className={`w-1.5 h-3 border border-black ${i <= 4 ? 'bg-emerald-400' : 'bg-slate-200'}`} />)}
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="lg:col-span-9">
                   <div className="bg-white border-4 border-black min-h-[450px] max-h-[500px] flex flex-col shadow-sm relative overflow-hidden">
                     <div className="flex-grow p-6 space-y-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                       {retrievalDialogue.length === 0 ? (
                         <div className="flex items-center justify-center h-full text-center space-y-4 flex-col opacity-30">
                            <MessageSquare size={40} className="text-slate-300" />
                            <p className="text-slate-900 font-game uppercase tracking-widest text-sm">SECURE LINK ESTABLISHED</p>
                         </div>
                       ) : (
                         retrievalDialogue.map((msg, i) => (
                           <motion.div 
                             key={i}
                             initial={{ opacity: 0, y: 10 }}
                             animate={{ opacity: 1, y: 0 }}
                             className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                           >
                              <div className={`max-w-[85%] space-y-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                                 <span className="text-[8px] font-game text-slate-400 uppercase block">
                                    {msg.role === 'user' ? 'YOU' : 'CONVERSION PARTNER'}
                                 </span>
                                 <div className={`p-4 border-2 border-black text-xs font-game uppercase tracking-tight ${msg.role === 'user' ? 'bg-indigo-50' : 'bg-white'}`}>
                                    {msg.content}
                                 </div>
                              </div>
                           </motion.div>
                         ))
                       )}
                       
                       {isAiProcessing && (
                         <div className="flex justify-start">
                           <div className="bg-slate-50 border-2 border-black p-3 flex gap-1 animate-pulse">
                             {[1,2,3].map(i => <div key={i} className="w-2 h-2 bg-primary" />)}
                           </div>
                         </div>
                       )}
                     </div>

                     <AnimatePresence>
                       {hints.length > 0 && !isAiProcessing && (
                         <motion.div 
                           initial={{ opacity: 0, y: 10 }}
                           animate={{ opacity: 1, y: 0 }}
                           className="px-4 py-4 flex gap-3 overflow-x-auto bg-slate-50/50 border-t-2 border-slate-100 custom-scrollbar"
                         >
                           <div className="shrink-0 flex flex-col justify-center border-r-2 border-slate-200 pr-4">
                              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">QUICK</span>
                              <span className="text-[10px] font-black text-slate-900 uppercase">HINTS</span>
                           </div>
                           {hints.map((hint, i) => (
                             <button 
                               key={i}
                               onClick={() => setUserRetrievalInput(hint)}
                               className="px-4 py-2 bg-white border-2 border-slate-200 rounded-lg text-[10px] font-bold text-slate-600 uppercase hover:border-primary hover:text-primary transition-all whitespace-nowrap"
                             >
                               {hint}
                             </button>
                           ))}
                         </motion.div>
                       )}
                     </AnimatePresence>

                     <div className="p-6 border-t-4 border-black bg-white space-y-4">
                         {missionError && !isAiProcessing && (
                           <AiErrorNotice
                             error={missionError}
                             onRetry={() => (pendingTurn ? submitRetrievalTurn(pendingTurn) : setMissionError(null))}
                             onCreateAccount={() => navigate('auth')}
                           />
                         )}
                         <div className="flex gap-4 items-center">
                           <input 
                             type="text"
                             value={userRetrievalInput}
                             onChange={(e) => setUserRetrievalInput(e.target.value)}
                             onKeyDown={(e) => e.key === 'Enter' && submitRetrievalTurn()}
                             placeholder="TYPE IN MISSION..."
                             className="flex-grow p-4 bg-slate-50 border-2 border-black font-game text-slate-900 text-sm outline-none focus:border-primary transition-all uppercase placeholder:text-slate-300"
                           />
                           <button 
                             onClick={() => submitRetrievalTurn()}
                             disabled={isAiProcessing || !userRetrievalInput.trim()}
                             className="bg-slate-900 text-white px-8 h-14 border-2 border-black shadow-game font-game text-[10px] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center gap-2 disabled:opacity-50"
                           >
                             <span className="uppercase">SEND</span>
                             <Zap size={16} fill="currentColor" />
                           </button>
                         </div>
                     </div>
                   </div>
                 </div>
               </div>
             </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
