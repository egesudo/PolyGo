import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ComposableMap, 
  Geographies, 
  Geography, 
  Sphere, 
  Graticule,
  Marker
} from "react-simple-maps";
import { 
  Globe, 
  X, 
  ChevronRight, 
  CheckCircle2, 
  ArrowRight, 
  Utensils, 
  Compass, 
  BookOpen, 
  Award,
  Zap,
  Filter,
  Check,
  Search,
  Flag,
  Map as MapIcon,
  Info,
  Trophy,
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import { GoogleGenAI } from "@google/genai";

// Map data URL
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// Target countries with their ISO codes
const TARGET_COUNTRIES = [
  { id: "724", code: "ESP", iso2: "es", name: "Spain", region: "Europe", coordinates: [-3.7492, 40.4637] },
  { id: "250", code: "FRA", iso2: "fr", name: "France", region: "Europe", coordinates: [2.2137, 46.2276] },
  { id: "276", code: "DEU", iso2: "de", name: "Germany", region: "Europe", coordinates: [10.4515, 51.1657] },
  { id: "380", code: "ITA", iso2: "it", name: "Italy", region: "Europe", coordinates: [12.5674, 41.8719] },
  { id: "826", code: "GBR", iso2: "gb", name: "United Kingdom", region: "Europe", coordinates: [-3.4360, 55.3781] },
  { id: "840", code: "USA", iso2: "us", name: "USA", region: "North America", coordinates: [-95.7129, 37.0902] },
  { id: "392", code: "JPN", iso2: "jp", name: "Japan", region: "Asia", coordinates: [138.2529, 36.2048] },
  { id: "410", code: "KOR", iso2: "kr", name: "South Korea", region: "Asia", coordinates: [127.7669, 35.9078] },
  { id: "076", code: "BRA", iso2: "br", name: "Brazil", region: "South America", coordinates: [-51.9253, -14.2350] },
  { id: "484", code: "MEX", iso2: "mx", name: "Mexico", region: "North America", coordinates: [-102.5528, 23.6345] },
  { id: "124", code: "CAN", iso2: "ca", name: "Canada", region: "North America", coordinates: [-106.3468, 56.1304] },
  { id: "036", code: "AUS", iso2: "au", name: "Australia", region: "Oceania", coordinates: [133.7751, -25.2744] },
  { id: "792", code: "TUR", iso2: "tr", name: "Turkey", region: "Europe", coordinates: [35.2433, 38.9637] }
];

const REGIONS = ['All', 'Europe', 'North America', 'South America', 'Asia', 'Oceania'];

interface ArticleSection {
  title: string;
  emoji: string;
  content: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface CountryArticle {
  countryName: string;
  title: string;
  sections: ArticleSection[];
  quiz: QuizQuestion[];
}

// Pre-defined articles as requested (Turkey and Spain)
const HARDCODED_ARTICLES: Record<string, CountryArticle> = {
  TUR: {
    countryName: "Turkey",
    title: "The Bridge Between Continents",
    sections: [
      {
        title: "Food & Drinks",
        emoji: "🍽️",
        content: "Turkish cuisine is a feast for the senses! Start your day with a rich spread of olives, cheese, and tomatoes. Don't miss the Simit 🥯, a circular bread encrusted with sesame seeds. For lunch, street food like Döner 🌯 is everywhere. And of course, no day is complete without glass after glass of Turkish Tea ☕ or a thick, frothy Turkish Coffee ☕."
      },
      {
        title: "Social Etiquette & Rules",
        emoji: "🤝",
        content: "Hospitality is the heart of Turkish culture 👋. When visiting a home, it's customary to remove your shoes at the entrance. Greeting frequently involves a kiss on both cheeks between friends. Tipping 💰 is common in restaurants (around 10%). Also, being punctual ⏰ is appreciated, though social events often start slightly later than planned."
      },
      {
        title: "Daily Life & Culture",
        emoji: "🏙️",
        content: "Life in Turkish cities like Istanbul is a blend of ancient history and modern chaos 🏡. People often commute via ferries ⛴️ or metro 🚇. Education 🎓 is highly valued, and evenings are often spent in tea gardens or parks with family and friends, discussing everything from football to politics."
      },
      {
        title: "Fun Facts",
        emoji: "🎉",
        content: "Did you know that Santa Claus (St. Nicholas) was born in Turkey? 🎅 Or that the Dutch tulips actually originated from Ottoman Turkey? 🌷 Istanbul is also the only city in the world that sits on two continents! 🌍"
      }
    ],
    quiz: [
      {
        question: "Which street food is a famous circular bread with sesame seeds?",
        options: ["Baklava", "Simit", "Pide", "Lahmacun"],
        correctAnswer: 1,
        explanation: "Simit is a staple Turkish street food often referred to as a 'Turkish bagel'."
      },
      {
        question: "What is a common social custom when entering a Turkish home?",
        options: ["Bring a pet", "Keep your shoes on", "Remove your shoes", "Whistle loudly"],
        correctAnswer: 2,
        explanation: "Removing shoes is a sign of respect and cleanliness in Turkish households."
      },
      {
        question: "In which city can you find a city sitting on two continents?",
        options: ["Ankara", "Izmir", "Antalya", "Istanbul"],
        correctAnswer: 3,
        explanation: "Istanbul spans across both Europe and Asia, separated by the Bosphorus strait."
      },
      {
        question: "Which of these drinks is frequently consumed throughout the day?",
        options: ["Lemonade", "Tea", "Orange Juice", "Soda"],
        correctAnswer: 1,
        explanation: "Turkish tea (çay) is the most consumed hot beverage and a symbol of hospitality."
      },
      {
        question: "Where did tulips originally come from?",
        options: ["Netherlands", "Turkey", "France", "USA"],
        correctAnswer: 1,
        explanation: "Tulips were first cultivated by the Ottomans and later gifted to Europe."
      }
    ]
  },
  ESP: {
    countryName: "Spain",
    title: "Sun, Siestas, and Sensational Flavor",
    sections: [
      {
        title: "Food & Drinks",
        emoji: "🍽️",
        content: "Spanish food is all about sharing! You'll find yourself enjoying Tapas 🥘 - small plates of food like patatas bravas or jamón. On Sundays, family gatherings revolve around a giant pan of Paella 🍤, rice cooked with saffron and seafood or meat. Refresh yourself with a glass of Sangria 🍷 or a cold Gazpacho 🥣 during the hot summers."
      },
      {
        title: "Social Etiquette & Rules",
        emoji: "🤝",
        content: "Spaniards are social and warm 👋. The typical greeting is 'dos besos' (two kisses). Don't be surprised if lunch 🥗 starts at 2:00 PM and dinner 🍽️ at 10:00 PM! Tipping 💰 is common but smaller than in the US—just a few euros is fine. Punctuality ⏰ is a bit flexible in social settings, often referred to as 'mañana' culture."
      },
      {
        title: "Daily Life & Culture",
        emoji: "🏙️",
        content: "The 'Siesta' is a famous tradition, where shops close for a few hours in the afternoon 🏡. Life happens outdoors in plazas ⛲. Football ⚽ is more than a sport; it's a religion. Festivals like 'La Tomatina' or 'Feria' bring people into the streets 💃 to dance and celebrate."
      },
      {
        title: "Fun Facts",
        emoji: "🎉",
        content: "Spain produces about 40% of the world's olive oil! 🫒 It is also home to the oldest restaurant in the world, Sobrino de Botín, founded in 1725. 📜"
      }
    ],
    quiz: [
      {
        question: "What are small plates of food meant for sharing called?",
        options: ["Churros", "Tapas", "Nachos", "Ravioli"],
        correctAnswer: 1,
        explanation: "Tapas are a foundational part of Spanish dining, intended for sharing and socializing."
      },
      {
        question: "Which famous rice dish is often flavored with saffron?",
        options: ["Risotto", "Sushi", "Paella", "Biryani"],
        correctAnswer: 2,
        explanation: "Paella is a world-famous Spanish rice dish from the Valencia region."
      },
      {
        question: "At what time do Spaniards typically have dinner?",
        options: ["5:00 PM", "7:00 PM", "10:00 PM", "Midnight"],
        correctAnswer: 2,
        explanation: "Dinner in Spain is typically eaten much later than in many other countries, usually between 9 and 11 PM."
      },
      {
        question: "What is a 'Siesta'?",
        options: ["A dance", "A type of soup", "An afternoon rest", "A festival"],
        correctAnswer: 2,
        explanation: "Siesta is a traditional afternoon nap or rest period during the hot part of the day."
      },
      {
        question: "Which sport is considered the most popular in Spain?",
        options: ["Tennis", "Basketball", "Golf", "Football"],
        correctAnswer: 3,
        explanation: "Football (soccer) is intensely popular, with La Liga being one of the world's top leagues."
      }
    ]
  }
};

export default function WorldExplorerView({ session, navigate, updateStatsWithXP }: { 
  session: any, 
  navigate: (view: any) => void,
  updateStatsWithXP: (xp: number) => void 
}) {
  const [selectedCountry, setSelectedCountry] = useState<typeof TARGET_COUNTRIES[0] | null>(null);
  const [exploredCountries, setExploredCountries] = useState<string[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [currentArticle, setCurrentArticle] = useState<CountryArticle | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Quiz State
  const [quizActive, setQuizActive] = useState(false);
  const [quizResults, setQuizResults] = useState<{
    correct: number;
    wrong: number;
    score: number;
    show: boolean;
    answers: number[];
  } | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);

  // Filtering State
  const [regionFilter, setRegionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredCountries = useMemo(() => {
    return TARGET_COUNTRIES.filter(c => {
      const regionMatch = regionFilter === 'All' || c.region === regionFilter;
      const isExplored = exploredCountries.includes(c.code);
      const statusMatch = statusFilter === 'All' || 
                         (statusFilter === 'Explored' && isExplored) ||
                         (statusFilter === 'Unexplored' && !isExplored);
      return regionMatch && statusMatch;
    });
  }, [regionFilter, statusFilter, exploredCountries]);

  // Fetch Exploration Progress
  useEffect(() => {
    if (session?.user) {
      supabase
        .from('user_exploration')
        .select('country_code')
        .eq('user_id', session.user.id)
        .eq('is_explored', true)
        .then(({ data }) => {
          if (data) setExploredCountries(data.map(d => d.country_code));
        });
    }
  }, [session]);

  const handleCountryClick = async (country: typeof TARGET_COUNTRIES[0]) => {
    setSelectedCountry(country);
    setIsPanelOpen(true);
    setQuizActive(false);
    setQuizResults(null);
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    
    if (HARDCODED_ARTICLES[country.code]) {
      setCurrentArticle(HARDCODED_ARTICLES[country.code]);
    } else {
      generateArticle(country);
    }
  };

  const generateArticle = async (country: typeof TARGET_COUNTRIES[0]) => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `
        Create a cultural reading article for language learners about ${country.name}.
        The tone should be friendly and simple English.
        Include many relevant emojis naturally within the text.
        ...
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          `Create a cultural reading article for language learners about ${country.name}.
          The tone should be friendly and simple English.
          Include many relevant emojis naturally within the text.
          
          REQUIRED JSON STRUCTURE:
          {
            "countryName": "${country.name}",
            "title": "A catchy title",
            "sections": [
              { "title": "Food & Drinks", "emoji": "🍽️", "content": "..." },
              { "title": "Social Etiquette & Rules", "emoji": "🤝", "content": "..." },
              { "title": "Daily Life & Culture", "emoji": "🏙️", "content": "..." },
              { "title": "Fun Facts", "emoji": "🎉", "content": "..." }
            ],
            "quiz": [
              { "question": "...", "options": ["...", "...", "...", "..."], "correctAnswer": 0, "explanation": "..." }
            ]
          }
          
          Make sure the content is 200-400 words total. The quiz must have exactly 5 questions.
          Return ONLY the JSON.`
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      const text = response.text;
      if (!text) throw new Error("No response text");
      const parsed = JSON.parse(text);
      setCurrentArticle(parsed);
    } catch (error) {
      console.error("Failed to generate article:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFinishQuiz = async () => {
    if (!currentArticle) return;
    
    console.log("Finishing quiz for", selectedCountry?.name);
    
    try {
      let correct = 0;
      selectedAnswers.forEach((ans, idx) => {
        if (ans === currentArticle.quiz[idx].correctAnswer) correct++;
      });
      
      const results = {
        correct,
        wrong: currentArticle.quiz.length - correct,
        score: Math.round((correct / currentArticle.quiz.length) * 100),
        show: true,
        answers: [...selectedAnswers]
      };
      
      console.log("Quiz Results:", results);
      
      setQuizResults(results);
      setQuizActive(false);
      
      // Mark as explored if score is > 60%
      if (results.score >= 60 && session?.user && selectedCountry) {
        const alreadyExplored = exploredCountries.includes(selectedCountry.code);
        
        if (!alreadyExplored) {
          console.log("Marking country as explored:", selectedCountry.code);
          const { error } = await supabase
            .from('user_exploration')
            .upsert({
              user_id: session.user.id,
              country_code: selectedCountry.code,
              is_explored: true,
              quiz_score: results.score
            });
            
          if (error) {
            console.error("Supabase Exploration Error:", error);
          } else {
            setExploredCountries(prev => [...prev, selectedCountry.code]);
            updateStatsWithXP(100);
          }
        }
      }
    } catch (err) {
      console.error("Critical error in handleFinishQuiz:", err);
      // Ensure we still show results if possible
      setQuizActive(false);
    }
  };

  const currentQuestion = currentArticle?.quiz[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden flex flex-col pt-12">
      {/* Header / HUD */}
      <div className="max-w-7xl mx-auto w-full px-6 flex flex-col md:flex-row justify-between items-center z-20 mb-8 gap-6 md:gap-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Globe size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter italic">World Explorer</h2>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-pixel text-slate-400 uppercase tracking-widest">Global Sector Grid v1.0</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="bg-white border-2 border-slate-200 rounded-2xl px-6 py-3 flex items-center gap-8 shadow-sm">
            <div className="flex flex-col">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Intel Acquired</span>
              <span className="text-xl font-game text-primary italic leading-none">{exploredCountries.length} / {TARGET_COUNTRIES.length}</span>
            </div>
            <div className="w-40 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200 hidden sm:block">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(exploredCountries.length / TARGET_COUNTRIES.length) * 100}%` }}
                className="h-full bg-primary"
              />
            </div>
          </div>
          <button 
            onClick={() => navigate('dashboard')}
            className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-game text-[10px] uppercase tracking-widest hover:bg-primary transition-all shadow-lg shadow-slate-200"
          >
            Mission HQ
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="max-w-7xl mx-auto w-full px-6 z-20 mb-6">
        <div className="bg-white border-4 border-black p-4 shadow-game flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-primary" />
            <span className="text-[10px] font-game uppercase tracking-widest text-slate-400">Sector Filters:</span>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {REGIONS.map(region => (
              <button
                key={region}
                onClick={() => setRegionFilter(region)}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-game uppercase transition-all ${
                  regionFilter === region 
                    ? 'bg-primary text-white scale-105' 
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {region}
              </button>
            ))}
          </div>

          <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

          <div className="flex items-center gap-2">
            {['All', 'Explored', 'Unexplored'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-game uppercase transition-all ${
                  statusFilter === status 
                    ? 'bg-slate-900 text-white scale-105' 
                    : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="ml-auto hidden lg:flex items-center gap-2 text-slate-400 px-4">
             <MapIcon size={14} />
             <span className="text-[9px] font-pixel uppercase tracking-widest">Active Sectors: {filteredCountries.length}</span>
          </div>
        </div>
      </div>

      {/* Main Map Content */}
      <div className="flex-grow flex items-center justify-center p-4 relative">
        <div className="w-full max-w-5xl aspect-video bg-white rounded-[3rem] border-8 border-slate-900 shadow-2xl relative overflow-hidden cursor-move">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-10 pointer-events-none"></div>
          
          <ComposableMap
            projection="geoMercator"
            projectionConfig={{ scale: 140 }}
            className="w-full h-full"
          >
            <Sphere stroke="#E2E8F0" strokeWidth={0.5} id="sphere" fill="transparent" />
            <Graticule stroke="#E2E8F0" strokeWidth={0.5} />
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const targetCountry = TARGET_COUNTRIES.find(c => c.id === geo.id);
                  const isFiltered = targetCountry && !filteredCountries.some(f => f.code === targetCountry.code);
                  const isTarget = !!targetCountry;
                  const isExplored = targetCountry ? exploredCountries.includes(targetCountry.code) : false;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => isTarget && !isFiltered && handleCountryClick(targetCountry)}
                      style={{
                        default: {
                          fill: isTarget 
                            ? (isFiltered ? "#E2E8F0" : (isExplored ? "#3B82F6" : "#CBD5E1")) 
                            : "#F1F5F9",
                          outline: "none",
                          stroke: "#FFFFFF",
                          strokeWidth: 1,
                          cursor: isTarget && !isFiltered ? "pointer" : "default",
                          transition: "all 0.3s",
                          opacity: isFiltered ? 0.3 : 1
                        },
                        hover: {
                          fill: isTarget && !isFiltered ? "#2563EB" : (isTarget ? "#CBD5E1" : "#F1F5F9"),
                          outline: "none",
                          scale: isTarget && !isFiltered ? 1.05 : 1
                        },
                        pressed: {
                          fill: "#1E40AF",
                          outline: "none",
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>

            {filteredCountries.map(country => (
              <Marker key={country.code} coordinates={country.coordinates as [number, number]}>
                <motion.g
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.2 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  onClick={() => handleCountryClick(country)}
                  className="cursor-pointer"
                >
                  <circle r={14} fill="white" stroke="#000" strokeWidth={2} shadow-md />
                  <image
                    href={`https://flagcdn.com/w80/${country.iso2}.png`}
                    x="-10"
                    y="-10"
                    width="20"
                    height="20"
                    className="rounded-sm"
                    preserveAspectRatio="xMidYMid slice"
                  />
                  <text
                    textAnchor="middle"
                    y="28"
                    style={{ 
                      fontSize: "10px", 
                      fontFamily: "var(--font-game), sans-serif", 
                      fontWeight: "black",
                      textTransform: "uppercase",
                      fill: "#1E293B",
                      pointerEvents: "none"
                    }}
                  >
                    {country.name}
                  </text>
                  {exploredCountries.includes(country.code) && (
                    <circle cx="12" cy="-12" r="5" fill="#10B981" stroke="white" strokeWidth="2" />
                  )}
                </motion.g>
              </Marker>
            ))}
          </ComposableMap>

          {/* Map Controls Tip */}
          <div className="absolute bottom-10 left-10 flex items-center gap-3 bg-slate-900/10 backdrop-blur-md px-4 py-2 rounded-full border border-slate-900/10 text-slate-600">
            <Info size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest leading-none">Click highlighted countries to explore</span>
          </div>

          <AnimatePresence>
            {exploredCountries.length === TARGET_COUNTRIES.length && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex items-center justify-center bg-primary/20 backdrop-blur-sm z-10 pointer-events-none"
              >
                <div className="bg-white border-4 border-black p-8 shadow-game text-center space-y-4">
                  <Trophy size={64} className="mx-auto text-game-yellow" fill="currentColor" />
                  <h3 className="text-2xl font-game uppercase">Global Master!</h3>
                  <p className="text-xs font-pixel text-slate-500 uppercase tracking-widest">All sectors explored</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Side Panel Overlay */}
      <AnimatePresence>
        {isPanelOpen && selectedCountry && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPanelOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-xl bg-white shadow-2xl z-[110] flex flex-col p-8 overflow-hidden"
            >
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                    <Compass size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-game uppercase tracking-tighter leading-none italic">{selectedCountry.name}</h3>
                    <span className="text-[10px] font-pixel text-slate-400 uppercase tracking-widest">Protocol Sector: {selectedCountry.code}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsPanelOpen(false)}
                  className="w-10 h-10 flex items-center justify-center bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto pr-4 custom-scrollbar">
                {isGenerating ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-6 text-center">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <div className="space-y-2">
                      <p className="font-game text-slate-900 uppercase">Generating Intelligence...</p>
                      <p className="text-[10px] font-pixel text-slate-400 uppercase tracking-widest animate-pulse">Syncing Cultural Database</p>
                    </div>
                  </div>
                ) : currentArticle ? (
                  <div className="space-y-10">
                    {!quizActive && !quizResults?.show ? (
                      <>
                        {/* Article Mode */}
                        <div className="space-y-4">
                          <h4 className="text-3xl font-black text-slate-900 leading-tight italic">{currentArticle.title}</h4>
                          <div className="flex items-center gap-3">
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-[8px] font-game uppercase border border-yellow-200">Reading XP +50</span>
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-[8px] font-game uppercase border border-green-200">Difficulty: Easy</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-8">
                          {currentArticle.sections.map((section, idx) => (
                            <motion.div 
                              key={idx}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              className="p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl space-y-3 hover:border-primary/20 transition-colors group"
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-2xl">{section.emoji}</span>
                                <h5 className="font-game text-sm uppercase tracking-widest text-slate-900">{section.title}</h5>
                              </div>
                              <p className="text-sm text-slate-600 leading-relaxed font-medium group-hover:text-slate-900 transition-colors">
                                {section.content}
                              </p>
                            </motion.div>
                          ))}
                        </div>

                        <button 
                          onClick={() => setQuizActive(true)}
                          className="w-full py-6 bg-slate-900 text-white rounded-3xl font-game uppercase tracking-widest hover:bg-primary transition-all flex items-center justify-center gap-4 group"
                        >
                          <Zap size={20} className="text-game-yellow group-hover:scale-125 transition-transform" />
                          Start PolyQuiz
                          <ArrowRight size={20} />
                        </button>
                      </>
                    ) : quizActive ? (
                      /* Quiz Mode */
                      <div className="space-y-8 pb-10">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-game text-slate-400 uppercase tracking-widest">Question {currentQuestionIndex + 1} of {currentArticle.quiz.length}</span>
                          <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              className="h-full bg-primary"
                              initial={{ width: 0 }}
                              animate={{ width: `${((currentQuestionIndex + 1) / currentArticle.quiz.length) * 100}%` }}
                            />
                          </div>
                        </div>

                        <div className="space-y-6">
                          <h4 className="text-xl font-bold text-slate-900 leading-tight">{currentQuestion?.question}</h4>
                          <div className="grid grid-cols-1 gap-3">
                            {currentQuestion?.options.map((option, optIdx) => (
                              <button 
                                key={optIdx}
                                onClick={() => {
                                  const newAnswers = [...selectedAnswers];
                                  newAnswers[currentQuestionIndex] = optIdx;
                                  setSelectedAnswers(newAnswers);
                                }}
                                className={`p-5 text-left rounded-2xl border-2 transition-all font-medium ${
                                  selectedAnswers[currentQuestionIndex] === optIdx 
                                    ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-[1.02]' 
                                    : 'bg-white border-slate-100 text-slate-600 hover:border-slate-300'
                                }`}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                          {currentQuestionIndex > 0 && (
                            <button 
                              onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                              className="px-6 py-4 border-2 border-slate-100 rounded-2xl font-game text-xs uppercase hover:bg-slate-50 transition-colors"
                            >
                              Back
                            </button>
                          )}
                          <button 
                            disabled={selectedAnswers[currentQuestionIndex] === undefined}
                            onClick={() => {
                              if (currentQuestionIndex < currentArticle.quiz.length - 1) {
                                setCurrentQuestionIndex(prev => prev + 1);
                              } else {
                                handleFinishQuiz();
                              }
                            }}
                            className="flex-grow py-4 bg-primary text-white rounded-2xl font-game text-xs uppercase shadow-lg shadow-primary/20 hover:bg-blue-700 transition-all disabled:opacity-50"
                          >
                            {currentQuestionIndex === currentArticle.quiz.length - 1 ? 'Finish Quiz' : 'Next Question'}
                          </button>
                        </div>
                      </div>
                    ) : quizResults?.show ? (
                      /* Results Screen */
                      <div className="space-y-10 py-10">
                        <div className="text-center space-y-4">
                          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-900 text-white border-8 border-slate-100 shadow-xl">
                            <span className="text-2xl font-game italic">{quizResults.score}%</span>
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-2xl font-game uppercase tracking-tighter italic">Mission Analysis</h4>
                            <p className="text-[10px] font-pixel text-slate-400 uppercase tracking-widest">
                              {quizResults.score >= 60 ? 'Authorization Granted' : 'Retraining Required'}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-green-50 border-2 border-green-100 p-6 rounded-3xl flex flex-col items-center text-green-700">
                             <CheckCircle2 size={24} className="mb-2" />
                             <span className="text-xs font-game uppercase">Correct</span>
                             <span className="text-2xl font-black">{quizResults.correct}</span>
                          </div>
                          <div className="bg-rose-50 border-2 border-rose-100 p-6 rounded-3xl flex flex-col items-center text-rose-700">
                             <X size={24} className="mb-2" />
                             <span className="text-xs font-game uppercase">Wrong</span>
                             <span className="text-2xl font-black">{quizResults.wrong}</span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h5 className="font-game text-xs text-slate-400 uppercase tracking-widest">Learning Review</h5>
                          <div className="space-y-3">
                            {currentArticle.quiz.map((q, idx) => {
                              const isCorrect = quizResults.answers[idx] === q.correctAnswer;
                              if (isCorrect) return null;
                              return (
                                <div key={idx} className="p-4 bg-slate-50 border-l-4 border-rose-500 rounded-r-xl space-y-2">
                                  <p className="text-xs font-bold text-slate-700">{q.question}</p>
                                  <p className="text-[10px] text-slate-500 italic">Correct Answer: <span className="text-green-600 font-bold">{q.options[q.correctAnswer]}</span></p>
                                  <p className="text-[10px] text-slate-400 leading-relaxed">{q.explanation}</p>
                                </div>
                              );
                            })}
                            {quizResults.correct === currentArticle.quiz.length && (
                              <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-3 text-green-700">
                                <Award size={20} />
                                <span className="text-xs font-bold">Flawless execution! You've mastered {selectedCountry.name}.</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-3 pt-4">
                          {quizResults.score >= 60 ? (
                            <div className="p-6 bg-primary text-white rounded-3xl flex items-center justify-between shadow-xl shadow-primary/20">
                              <div>
                                <h6 className="font-game text-xs uppercase tracking-widest mb-1 italic">Sector Explored</h6>
                                <p className="text-[10px] font-pixel opacity-70 uppercase tracking-widest italic">XP Reward Dispatched</p>
                              </div>
                              <Zap size={32} fill="currentColor" className="text-game-yellow" />
                            </div>
                          ) : (
                            <button 
                              onClick={() => {
                                setQuizActive(true);
                                setQuizResults(null);
                                setCurrentQuestionIndex(0);
                                setSelectedAnswers([]);
                              }}
                              className="w-full py-4 bg-slate-900 text-white rounded-3xl font-game text-xs uppercase tracking-widest hover:bg-primary transition-all"
                            >
                              Restart Mission
                            </button>
                          )}
                          <button 
                            onClick={() => setIsPanelOpen(false)}
                            className="w-full py-4 border-2 border-slate-100 text-slate-600 rounded-3xl font-game text-xs uppercase tracking-widest hover:bg-slate-50 transition-all"
                          >
                            Return to Grid
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
