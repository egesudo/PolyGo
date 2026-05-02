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
  X
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { View } from '../types';
import PolyCompanion from '../components/PolyCompanion';

interface PracticeTestsViewProps {
  session: any;
  navigate: (v: View) => void;
  retrievalStats: any;
  setRetrievalStats: any;
  updateStatsWithXP: (xp: number, mission?: boolean) => void;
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
  updateStatsWithXP, 
  setIsAiProcessing,
  setPolyStatus,
  view,
  isAiProcessing,
  polyStatus
}: PracticeTestsViewProps) {
  const [step, setStep] = useState<'landing' | 'selection' | 'interface' | 'results' | 'retrieval-selection' | 'retrieval-scenarios' | 'retrieval-practice' | 'retrieval-feedback' | 'retrieval-path' | 'retrieval-role' | 'retrieval-interface'>('landing');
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
    level: 'B1',
    context: 'Business',
    path: null,
    role: null
  });

  const [retrievalDialogue, setRetrievalDialogue] = useState<any[]>([]);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
  const [userRetrievalInput, setUserRetrievalInput] = useState('');
  const [retrievalFeedback, setRetrievalFeedback] = useState<any>(null);

  const submitRetrievalTurn = async () => {
    if (!userRetrievalInput.trim()) return;
    
    setGenerating(true);
    const userTurn = { role: 'user', content: userRetrievalInput };
    setRetrievalDialogue(prev => [...prev, userTurn]);
    setUserRetrievalInput('');

    try {
      const apiKey = (process.env as any).GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) throw new Error("API Key missing");
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `You are an AI language tutor. The user is in a "${retrievalConfig.context}" scenario playing the role of "${retrievalConfig.role}".
      Language: ${retrievalConfig.language}, Level: ${retrievalConfig.level}.
      Current dialogue: ${JSON.stringify([...retrievalDialogue, userTurn])}
      
      Respond as the NPC in 1-2 sentences. 
      Also provide "feedback" (JSON) on their last message: correctness (0-100), correction (if needed), and explanation.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      
      const text = response.text || "";
      
      // Simple parsing or hardcoded logic if parsing fails
      const aiResponse = { role: 'ai', content: text.includes('{') ? "I've analyzed your message. Let's continue!" : text };
      setRetrievalDialogue(prev => [...prev, aiResponse]);
      setCurrentTurnIndex(prev => prev + 1);
      
      // Update XP
      updateStatsWithXP(20);
      setPolyStatus('correct');
      setTimeout(() => setPolyStatus('idle'), 3000);

    } catch (err) {
      console.error("AI Retrieval Error:", err);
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
              className="space-y-12"
            >
              <div className="text-center space-y-4 max-w-2xl mx-auto">
                <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">Master Professional Conversations with AI.</h1>
                <p className="text-lg text-slate-500 font-medium italic">Validated tests and immersive role-play scenarios designed for career growth.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <button 
                  onClick={() => { setMode('tests'); setStep('selection'); }}
                  className="group p-10 bg-white border border-slate-200 rounded-[40px] text-left hover:border-primary transition-all hover:shadow-2xl hover:shadow-blue-100 space-y-6"
                >
                  <div className="w-16 h-16 bg-blue-50 text-primary rounded-3xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-500">
                    <TrendingUp size={32} />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-black text-slate-900 leading-none">Standard Tests</h3>
                    <p className="text-slate-500 leading-relaxed font-medium">Validated GRE/TOEFL style assessments with adaptive difficulty levels.</p>
                  </div>
                  <div className="flex items-center gap-2 text-primary font-black text-sm pt-4 group-hover:gap-4 transition-all">
                    Start Assessment <ArrowRight size={18} />
                  </div>
                </button>

                <button 
                  onClick={() => { setMode('retrieval'); setStep('retrieval-selection'); }}
                  className="group p-10 bg-white border border-slate-200 rounded-[40px] text-left hover:border-indigo-500 transition-all hover:shadow-2xl hover:shadow-indigo-100 space-y-6"
                >
                  <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-500">
                    <Zap size={32} />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-black text-slate-900 leading-none">AI Retrieval Practice</h3>
                    <p className="text-slate-500 leading-relaxed font-medium italic">Real-time roleplay for interviews, sales meetings, or medical scenarios.</p>
                  </div>
                  <div className="flex items-center gap-2 text-indigo-600 font-black text-sm pt-4 group-hover:gap-4 transition-all">
                    Enter Arena <ArrowRight size={18} />
                  </div>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-10 opacity-40">
                <div className="flex items-center gap-2 grayscale">
                  <Star size={16} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-widest">+12k Learners</span>
                </div>
                <div className="flex items-center gap-2 grayscale">
                  <Brain size={16} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Adaptive Engine</span>
                </div>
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
                  <button onClick={() => setStep('landing')} className="text-sm font-bold text-slate-500 hover:text-slate-900">← Back to Chamber</button>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-4 py-2 border-2 border-slate-200 rounded-full">Step 1: Configuration</span>
                </div>

                <div className="bg-white border-4 border-slate-900 p-10 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] space-y-10">
                   <h2 className="text-4xl font-black uppercase italic tracking-tighter text-slate-900">Prepare your Arena</h2>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-3">
                       <label className="text-xs font-black uppercase tracking-widest text-slate-500 px-1">Target Language</label>
                       <select 
                         value={retrievalConfig.language}
                         onChange={(e) => setRetrievalConfig({...retrievalConfig, language: e.target.value})}
                         className="w-full p-4 border-4 border-slate-900 bg-slate-50 font-bold outline-none focus:bg-white transition-colors"
                       >
                         <option>English</option>
                         <option>Spanish</option>
                         <option>French</option>
                         <option>German</option>
                       </select>
                     </div>

                     <div className="space-y-3">
                       <label className="text-xs font-black uppercase tracking-widest text-slate-500 px-1">Difficulty</label>
                       <div className="grid grid-cols-3 gap-2">
                         {['A1', 'B1', 'C1'].map(lvl => (
                           <button 
                             key={lvl}
                             onClick={() => setRetrievalConfig({...retrievalConfig, level: lvl})}
                             className={`py-3 border-4 border-slate-900 font-black transition-all ${retrievalConfig.level === lvl ? 'bg-slate-900 text-white shadow-none translate-x-1 translate-y-1' : 'bg-white text-slate-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-slate-50'}`}
                           >
                             {lvl}
                           </button>
                         ))}
                       </div>
                     </div>
                   </div>

                   <div className="space-y-6 pt-4">
                     <label className="text-xs font-black uppercase tracking-widest text-slate-500 px-1">Select Learning Path</label>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button 
                          onClick={() => setRetrievalConfig({...retrievalConfig, path: 'direct'})}
                          className={`p-6 border-4 border-slate-900 text-left transition-all relative overflow-hidden ${retrievalConfig.path === 'direct' ? 'bg-slate-900 text-white' : 'bg-white hover:border-blue-500'}`}
                        >
                          <h4 className="text-xl font-black mb-1">Direct Language</h4>
                          <p className="text-xs opacity-70">General scenarios like travel, shopping, or meeting people.</p>
                          {retrievalConfig.path === 'direct' && <Check className="absolute top-4 right-4 text-emerald-400" />}
                        </button>
                        <button 
                          onClick={() => setRetrievalConfig({...retrievalConfig, path: 'job'})}
                          className={`p-6 border-4 border-slate-900 text-left transition-all relative overflow-hidden ${retrievalConfig.path === 'job' ? 'bg-slate-900 text-white' : 'bg-white hover:border-purple-500'}`}
                        >
                          <h4 className="text-xl font-black mb-1">Job-Specific</h4>
                          <p className="text-xs opacity-70">Professional scenarios like tech interviews or trade negotiations.</p>
                          {retrievalConfig.path === 'job' && <Check className="absolute top-4 right-4 text-emerald-400" />}
                        </button>
                     </div>
                   </div>

                   <button 
                     onClick={() => setStep('retrieval-interface')}
                     disabled={!retrievalConfig.path}
                     className="w-full bg-indigo-600 text-white py-6 border-4 border-black font-black text-xl uppercase tracking-widest shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50 disabled:grayscale"
                   >
                     ENTER ARENA
                   </button>
                </div>
             </motion.div>
          )}

          {step === 'retrieval-interface' && (
            <motion.div 
              key="interface"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-5xl mx-auto space-y-6"
            >
              {/* HUD HEADER */}
              <div className="flex items-center justify-between bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black">
                    AI
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Interaction Unit</h3>
                    <div className="flex items-center gap-2">
                       <span className="text-xl font-black text-slate-900">Roleplay Simulator</span>
                       <span className="bg-indigo-50 text-indigo-600 text-[10px] px-2 py-0.5 font-bold rounded-lg uppercase">Level {retrievalConfig.level}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                   <button 
                     onClick={() => setStep('landing')} 
                     className="bg-slate-50 text-slate-400 p-2 rounded-xl hover:bg-rose-50 hover:text-rose-500 transition-all"
                   >
                     <X size={20} />
                   </button>
                </div>
              </div>

              <div className="bg-white rounded-[32px] border border-slate-200 min-h-[500px] flex flex-col shadow-xl overflow-hidden">
                <div className="flex-grow p-8 space-y-8 overflow-y-auto max-h-[600px] bg-slate-50/30">
                  {retrievalDialogue.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-center space-y-6 flex-col">
                       <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center animate-pulse">
                         <MessageSquare size={32} />
                       </div>
                       <div>
                         <p className="text-slate-900 font-black uppercase tracking-widest text-sm">Waiting for first transmission</p>
                         <p className="text-slate-400 text-xs font-medium italic mt-2">The AI tutor is ready for your scenario...</p>
                       </div>
                    </div>
                  ) : (
                    retrievalDialogue.map((msg, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className="flex flex-col gap-2 max-w-[85%]">
                          <div className={`flex items-center gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                              {msg.role === 'user' ? 'You' : 'AI Assistant'}
                            </span>
                          </div>
                          <div className={`p-5 rounded-2xl ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-900 border border-slate-100 shadow-sm'}`}>
                            <p className="font-medium leading-relaxed">{msg.content}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                <div className="p-6 bg-white border-t border-slate-100">
                  <div className="flex gap-4 items-center">
                    <div className="flex-grow relative">
                      <input 
                        type="text"
                        value={userRetrievalInput}
                        onChange={(e) => setUserRetrievalInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && submitRetrievalTurn()}
                        placeholder="Type your response..."
                        className="w-full p-4 pl-6 bg-slate-50 rounded-2xl border border-slate-100 font-medium outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all"
                      />
                    </div>
                    <button 
                      onClick={submitRetrievalTurn}
                      disabled={isAiProcessing || !userRetrievalInput.trim()}
                      className="bg-indigo-600 text-white px-8 h-14 rounded-2xl font-black text-sm hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {isAiProcessing ? (
                        <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>Send</span>
                          <ArrowRight size={18} />
                        </>
                      )}
                    </button>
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
