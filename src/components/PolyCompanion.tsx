import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'motion/react';
import { Sparkles, X, MessageCircle, Heart, Coffee, BookOpen, Target, Zap, Star } from 'lucide-react';

interface PolyProps {
  view: string;
  level: number;
  xp: number;
  isGenerating?: boolean;
  celebrating?: boolean;
  status?: 'idle' | 'correct' | 'wrong' | 'levelUp';
  scale?: number;
  position?: 'fixed' | 'relative';
}

const PolyCompanion: React.FC<PolyProps> = ({ 
  view, 
  level, 
  xp, 
  isGenerating, 
  celebrating, 
  status = 'idle',
  scale = 1,
  position = 'fixed'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("Ready to grow today?");
  const [expression, setExpression] = useState<'happy' | 'thinking' | 'studying' | 'celebrating' | 'gentle'>('happy');

  // Evolution System: Level-based Color Mapping (Every 2 levels)
  const getColor = (lvl: number) => {
    if (lvl <= 2) return { skin: 'from-slate-400 to-slate-600', rim: 'border-slate-300', glow: 'shadow-slate-400/50' }; // Grey
    if (lvl <= 4) return { skin: 'from-emerald-400 to-emerald-700', rim: 'border-emerald-300', glow: 'shadow-emerald-400/50' }; // Green
    if (lvl <= 6) return { skin: 'from-blue-400 to-indigo-600', rim: 'border-blue-300', glow: 'shadow-blue-400/50' }; // Blue
    if (lvl <= 8) return { skin: 'from-purple-500 to-indigo-800', rim: 'border-purple-300', glow: 'shadow-purple-400/50' }; // Purple
    if (lvl <= 10) return { skin: 'from-orange-400 to-red-600', rim: 'border-orange-300', glow: 'shadow-orange-400/50' }; // Orange
    return { skin: 'from-yellow-300 via-yellow-500 to-orange-500', rim: 'border-yellow-200', glow: 'shadow-yellow-400/50' }; // Gold
  };

  const colors = getColor(level);
  const isLegend = level >= 11;

  // Animation variants for Poly
  const mascotVariants: Variants = {
    idle: {
      y: [0, -6, 0],
      transition: { 
        repeat: Infinity, 
        duration: 3, 
        ease: "easeInOut" 
      }
    },
    correct: {
      y: [0, -25, 0],
      scale: [1, 1.2, 1],
      transition: { duration: 0.6, ease: "backOut" }
    },
    wrong: {
      rotate: [0, -10, 10, -10, 0],
      scale: [1, 0.95, 1],
      transition: { duration: 0.5 }
    },
    levelUp: {
      scale: [1, 1.3, 1],
      rotate: [0, 15, -15, 0],
      transition: { duration: 0.8 }
    }
  };

  // Context-aware messaging
  useEffect(() => {
    if (status === 'correct') {
      setExpression('celebrating');
      setMessage("INCREDIBLE! Your brain is evolving! ✨");
      setIsOpen(true);
      return;
    }

    if (status === 'wrong') {
      setExpression('gentle');
      setMessage("No worries! Every mistake is a lesson in disguise. ❤️");
      setIsOpen(true);
      return;
    }

    if (celebrating) {
      setExpression('celebrating');
      setMessage("LEVEL UP! You're becoming a legend! 🏆");
      setIsOpen(true);
      return;
    }

    const getContextMessage = () => {
      if (isGenerating) {
        setExpression('thinking');
        return "I'm crafting the perfect lesson for you...";
      }

      switch (view) {
        case 'home':
          setExpression('happy');
          return level > 2 ? "Welcome back, master! Ready for another adventure?" : "Ready to grow today? Small steps lead to big adventures!";
        case 'pricing':
          setExpression('thinking');
          return "Investing in your brain is the best decision! Need help picking?";
        case 'practice-tests':
          setExpression('studying');
          return "You're doing great! Focus and take your time.";
        case 'vocabulary':
          setExpression('studying');
          return "Reviewing words makes them stick for life. Let's look!";
        case 'dashboard':
          setExpression('happy');
          return "Look at that progress! You're becoming a polyglot!";
        case 'packages':
          setExpression('happy');
          return "Bundles are great for sticking to your goals!";
        default:
          return "I'm right here if you need a study buddy!";
      }
    };

    setMessage(getContextMessage());
    
    // Auto-open Poly for important view changes or level check
    const timer = setTimeout(() => setIsOpen(true), 1500);
    return () => clearTimeout(timer);
  }, [view, isGenerating, level, status, celebrating]);

  return (
    <div className={`${position === 'fixed' ? 'fixed bottom-8 right-8 z-[100]' : 'relative'} pointer-events-none`}>
      <AnimatePresence>
        {isOpen && position === 'fixed' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="absolute bottom-24 right-0 w-64 bg-white border-4 border-black p-4 shadow-game pointer-events-auto"
          >
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute -top-3 -right-3 bg-black text-white hover:bg-red-500 p-1 rounded-full transition-colors border-2 border-white"
            >
              <X size={12} />
            </button>
            
            <div className="flex items-start gap-3">
              <div className="bg-slate-50 p-2 border-2 border-black shrink-0 relative group">
                {(expression === 'happy' || expression === 'celebrating') && <Heart size={16} className="text-red-500" />}
                {expression === 'studying' && <BookOpen size={16} className="text-blue-500" />}
                {expression === 'thinking' && <Zap size={16} className="text-yellow-500" />}
                {expression === 'gentle' && <Sparkles size={16} className="text-emerald-500" />}
              </div>
              <div className="space-y-1">
                <div className="text-[8px] font-game text-slate-400 flex items-center gap-1 uppercase">
                  Poly <Sparkles size={8} className="text-yellow-500" /> LVL {level}
                </div>
                <p className="text-[10px] font-game text-black leading-relaxed">
                  "{message}"
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Poly Avatar Trigger */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        variants={mascotVariants}
        animate={celebrating || status === 'levelUp' ? 'levelUp' : status}
        whileHover={{ scale: 1.05 * scale }}
        whileTap={{ scale: 0.95 * scale }}
        style={{ scale }}
        className={`pointer-events-auto relative w-28 h-36 group transition-all duration-500 flex flex-col items-center justify-end pb-4`}
      >
        <div className="relative w-full h-full flex flex-col items-center justify-end">
           {/* Cinematic Background Glow */}
           <div className={`absolute inset-x-0 bottom-4 top-4 ${colors.glow} blur-3xl opacity-20 rounded-full z-0 transition-all duration-1000`} />

           {/* SMALL BACKPACK (Pixar Detail) */}
           <div className="absolute top-20 left-1/2 -translate-x-1/2 w-16 h-10 bg-slate-800 border-2 border-black rounded-xl z-0 shadow-lg">
              <div className="absolute -top-1 left-2 w-2 h-4 bg-slate-700 border border-black rounded-full" />
              <div className="absolute -top-1 right-2 w-2 h-4 bg-slate-700 border border-black rounded-full" />
           </div>

           {/* Curled Tail */}
           <motion.div 
            animate={{ 
              rotate: (isGenerating || status === 'correct') ? [0, 25, -25, 0] : [-60, -50, -60],
              scale: (celebrating || status === 'correct') ? 1.2 : 1 
            }}
            transition={{ repeat: Infinity, duration: (isGenerating || status === 'correct') ? 1 : 4 }}
            className="absolute left-0 bottom-10 w-16 h-16 border-[14px] border-black rounded-full clip-path-half flex items-center justify-center -translate-x-1/2 z-0"
            style={{ borderBottomColor: 'transparent', borderLeftColor: 'transparent' }}
           >
              <div className={`w-full h-full rounded-full bg-gradient-to-br ${colors.skin} border-2 border-black shadow-inner relative overflow-hidden`}>
                 <div className="absolute inset-0 bg-white/20 blur-sm -translate-y-1/2" />
              </div>
           </motion.div>

           {/* MAIN BODY (Pear-shaped with Hoodie) */}
           <div className={`relative w-22 h-26 bg-slate-100 border-4 border-black shadow-game rounded-[40%_40%_60%_60% / 70%_70%_30%_30%] z-10 overflow-hidden group/body`}>
              {/* Organic Texture Details */}
              <div className="absolute inset-x-2 top-4 bottom-4 flex flex-col justify-between px-2 opacity-[0.08]">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="w-full h-0.5 bg-black rounded-full" />
                ))}
              </div>

              {/* Subsurface Scattering Simulation (Layered Gradients) */}
              <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/30 pointer-events-none" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.4),transparent_60%)]" />

              {/* Hoodie Front Pocket */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-12 h-6 border-2 border-black/10 rounded-xl bg-black/5" />
              
              {/* Hoodie Strings */}
              <div className="absolute top-2 left-6 w-0.5 h-6 bg-black/30 rounded-full" />
              <div className="absolute top-2 right-6 w-0.5 h-6 bg-black/30 rounded-full" />
           </div>

           {/* HEAD - Cute Baby Chameleon Oval Shape */}
           <div className="absolute -top-6 w-30 h-26 z-20">
              {/* Organic Oval Head Shape + Crest */}
              <div className={`absolute inset-x-1 bottom-0 top-3 bg-gradient-to-br ${colors.skin} border-4 border-black rounded-[50%_50%_42%_42% / 85%_85%_25%_25%] shadow-lg overflow-hidden`}>
                 {/* Rim Lighting (Top) */}
                 <div className="absolute top-0 left-0 w-full h-1 bg-white/30 z-10 blur-[1px]" />
                 {/* Secondary Glow (Subsurface scattering look) */}
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.4),transparent_70%)]" />
                 
                 {/* The Crest / Horn (Smaller / Baby Integration) */}
                 <div className={`absolute -top-4 left-1/2 -translate-x-1/2 w-14 h-12 bg-gradient-to-t ${colors.skin} border-4 border-black border-b-0 rounded-[50%_50%_0%_0%] shadow-sm flex flex-col items-center pt-2 overflow-hidden`}>
                    <div className="w-0.5 h-full bg-black/10 rounded-full" />
                    <div className="absolute inset-0 bg-white/20 blur-xs" />
                 </div>
              </div>

              {/* PIXAR EYES - Much more detailed */}
              <motion.div 
                animate={{ 
                  scaleY: (celebrating || status === 'correct') ? 1 : [1, 1, 0.1, 1, 1],
                  scale: (expression === 'thinking' || isGenerating || status === 'correct') ? 1.25 : 1
                }} 
                transition={{ repeat: Infinity, duration: 4 }}
                className="absolute -top-2 -left-4 w-11 h-11 bg-white border-4 border-black rounded-full flex items-center justify-center overflow-hidden z-30 shadow-[4px_4px_10px_rgba(0,0,0,0.2)]"
              >
                  {/* Eye Shadowing */}
                  <div className="absolute inset-0 shadow-[inset_2px_2px_4px_rgba(0,0,0,0.1)] rounded-full" />
                  <motion.div 
                    animate={{ 
                      x: isGenerating ? [-4, 4, -4] : expression === 'studying' ? 3 : 0,
                      y: (expression === 'thinking' || status === 'wrong') ? [-3, 3, -3] : 0
                    }}
                    className="relative w-6 h-6 bg-black rounded-full flex items-center justify-center" 
                  >
                     {/* Iris Detail */}
                     <div className="absolute inset-0 bg-indigo-900/40 rounded-full blur-[1px]" />
                     {/* Cinematic Reflections */}
                     <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full opacity-90" />
                     <div className="absolute bottom-1 right-1 w-1 h-1 bg-white rounded-full opacity-40 blur-[0.5px]" />
                  </motion.div>
              </motion.div>

              <motion.div 
                animate={{ 
                  scaleY: (celebrating || status === 'correct') ? 1 : [1, 1, 0.1, 1, 1],
                  scale: (expression === 'thinking' || isGenerating || status === 'correct') ? 1.25 : 1
                }} 
                transition={{ repeat: Infinity, duration: 4, delay: 0.2 }}
                className="absolute -top-2 -right-4 w-11 h-11 bg-white border-4 border-black rounded-full flex items-center justify-center overflow-hidden z-30 shadow-[4px_4px_10px_rgba(0,0,0,0.2)]"
              >
                  <div className="absolute inset-0 shadow-[inset_2px_2px_4px_rgba(0,0,0,0.1)] rounded-full" />
                  <motion.div 
                    animate={{ 
                      x: isGenerating ? [4, -4, 4] : expression === 'studying' ? -3 : 0,
                      y: (expression === 'thinking' || status === 'wrong') ? [3, -3, 3] : 0
                    }}
                    className="relative w-6 h-6 bg-black rounded-full flex items-center justify-center" 
                  >
                     <div className="absolute inset-0 bg-indigo-900/40 rounded-full blur-[1px]" />
                     <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full opacity-90" />
                     <div className="absolute bottom-1 right-1 w-1 h-1 bg-white rounded-full opacity-40 blur-[0.5px]" />
                  </motion.div>
              </motion.div>

              {/* Face Details */}
              <div className="absolute inset-0 pt-10 flex flex-col items-center">
                 <div className="absolute bottom-6">
                  {(expression === 'happy' || expression === 'celebrating' || status === 'correct') ? (
                      <motion.div 
                        animate={{ scaleX: (celebrating || status === 'correct') ? [1, 1.5, 1] : 1 }}
                        className="w-14 h-7 border-b-[5px] border-black rounded-full shadow-sm" 
                      />
                  ) : (
                      <div className="w-10 h-2 bg-black rounded-full shadow-sm" />
                  )}
                </div>
              </div>
           </div>

           {/* Arms with Claw-like Fingers (Organic Shading) */}
           <motion.div 
            animate={{ rotate: status === 'correct' ? [-45, -35, -45] : -12 }}
            className={`absolute top-20 -left-4 w-12 h-6 bg-gradient-to-r ${colors.skin} border-2 border-black rounded-full z-0 flex items-center justify-start px-0.5 shadow-md`}
           >
              <div className="w-2.5 h-2.5 bg-black rounded-full shadow-sm" />
              <div className="w-2.5 h-2.5 bg-black rounded-full ml-0.5 shadow-sm" />
           </motion.div>
           <motion.div 
            animate={{ rotate: status === 'correct' ? [45, 35, 45] : 12 }}
            className={`absolute top-20 -right-4 w-12 h-6 bg-gradient-to-l ${colors.skin} border-2 border-black rounded-full z-0 flex items-center justify-end px-0.5 shadow-md`}
           >
              <div className="w-2.5 h-2.5 bg-black rounded-full mr-0.5 shadow-sm" />
              <div className="w-2.5 h-2.5 bg-black rounded-full shadow-sm" />
           </motion.div>

           {/* Legs - More Muscular */}
           <div className={`absolute bottom-2 left-4 w-6 h-10 bg-gradient-to-t ${colors.skin} border-2 border-black rounded-[40%_60%_60%_40%] z-0 shadow-xl`} />
           <div className={`absolute bottom-2 right-4 w-6 h-10 bg-gradient-to-t ${colors.skin} border-2 border-black rounded-[60%_40%_40%_60%] z-0 shadow-xl`} />

           {/* Level Badge - Refined */}
           <div className="absolute bottom-3 -right-10 bg-black text-white text-[11px] font-game px-3 py-2 border-2 border-white shadow-game flex items-center gap-1.5 z-40 transform hover:scale-110 transition-transform">
             <Star size={10} className="text-yellow-400 fill-current" /> {level}
           </div>
        </div>
      </motion.button>
    </div>
  );
};

export default PolyCompanion;
