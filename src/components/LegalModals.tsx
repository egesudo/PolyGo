import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield, Scale, FileText } from 'lucide-react';
import { LEGAL_CONTENT } from '../data/legal';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'tos' | 'privacy';
}

const LegalModal: React.FC<LegalModalProps> = ({ isOpen, onClose, type }) => {
  const content = {
    tos: {
      title: "Terms of Service",
      icon: <Scale className="text-indigo-600" />,
      text: (
        <div className="space-y-6 text-slate-600 text-sm leading-relaxed">
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-3 border-l-4 border-indigo-500 pl-3">1. Acceptance of Terms</h4>
            <p>By accessing PolyGo, you agree to be bound by these terms. This platform is an educational project by students of Istanbul Okan University. Use is permitted for learning and research purposes.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-3 border-l-4 border-indigo-500 pl-3">2. User Accounts</h4>
            <p>Users are responsible for maintaining the security of their accounts. Since we leverage AI for learning, responses are generated in real-time and should be used with academic discretion.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-3 border-l-4 border-indigo-500 pl-3">3. Intellectual Property</h4>
            <p>The PolyGo name, branding, and the Poly AI Companion mascot are intellectual property of the project team at Istanbul Okan University. AI-generated content during practice sessions is provided for personal learning use.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-3 border-l-4 border-indigo-500 pl-3">4. Limitation of Liability</h4>
            <p>As an academic startup project, PolyGo is provided "as is". While we strive for excellence, we are not liable for any interruptions or AI inaccuracies during your learning journey.</p>
          </section>
        </div>
      )
    },
    privacy: {
      title: LEGAL_CONTENT.privacyPolicy.title,
      icon: <Shield className="text-emerald-600" />,
      text: (
        <div className="space-y-6 text-slate-600 text-sm leading-relaxed">
          {LEGAL_CONTENT.privacyPolicy.sections.map((section, idx) => (
            <section key={idx}>
              <h4 className="font-bold text-slate-900 uppercase text-xs mb-3 border-l-4 border-emerald-500 pl-3">{section.heading}</h4>
              <div className="whitespace-pre-line">{section.content}</div>
            </section>
          ))}
        </div>
      )
    }
  };

  const current = content[type];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl bg-white border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden flex flex-col max-h-[80vh]"
          >
            {/* Header */}
            <div className="p-6 border-b-4 border-black flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white border-2 border-black rounded-lg">
                  {current.icon}
                </div>
                <h2 className="font-game text-xl uppercase tracking-tight">{current.title}</h2>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-red-50 hover:text-red-500 transition-colors border-2 border-transparent hover:border-red-500 rounded-lg"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 overflow-y-auto custom-scrollbar">
              <div className="flex items-center gap-2 mb-6 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
                <FileText className="text-yellow-600" size={20} />
                <p className="text-xs text-yellow-800 font-medium">Last Updated: May 2024. These documents ensure your safety and clarity while learning.</p>
              </div>
              {current.text}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t-4 border-black flex justify-end">
              <button 
                onClick={onClose}
                className="bg-black text-white px-8 py-2 font-game uppercase text-sm hover:bg-slate-800 transition-colors border-2 border-black"
              >
                Got it
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LegalModal;
