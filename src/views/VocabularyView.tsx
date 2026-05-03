import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, X, Plus, Trash2, Sparkles, CheckCircle2, BookMarked, ArrowRight } from 'lucide-react';
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { supabase } from '../supabaseClient';
import { LANGUAGES } from '../data';
import { View } from '../types';

interface VocabularyViewProps {
  session: any;
  navigate: (v: View) => void;
  setIsAiProcessing: (v: boolean) => void;
}

export function VocabularyView({ session, navigate, setIsAiProcessing }: VocabularyViewProps) {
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
        setNewWord(prev => ({ ...prev, word: '', meaning: '' }));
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
       const genAI = new GoogleGenerativeAI(apiKey);
       const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: SchemaType.OBJECT,
            properties: {
              title: { type: SchemaType.STRING },
              story: { type: SchemaType.STRING },
              translations: {
                type: SchemaType.ARRAY,
                items: {
                  type: SchemaType.OBJECT,
                  properties: {
                    word: { type: SchemaType.STRING },
                    meaning: { type: SchemaType.STRING }
                  }
                }
              }
            }
          }
        }
      }, { apiVersion: 'v1beta' });
      const prompt = `Generate a reading content in ${language} at ${difficulty} level. 
      The content MUST include these vocabulary words: ${selectedWords.join(', ')}.
      Format the output as a JSON object with:
      - title: A catchy title
      - story: The main reading text (around 150-200 words)
      - translations: A small list of the target words with their meanings in English.`;

     const result = await model.generateContent(prompt);
      const response = await result.response;
      setReadingText(response.text());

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
