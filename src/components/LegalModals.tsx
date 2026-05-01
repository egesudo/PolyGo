import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield, Scale, FileText } from 'lucide-react';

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
        <div className="space-y-4 text-slate-600 text-sm leading-relaxed">
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-2">1. Acceptance of Terms</h4>
            <p>By accessing Polyglot, you agree to be bound by these terms. If you do not agree, please do not use our services.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-2">2. User Accounts</h4>
            <p>You are responsible for maintaining the confidentiality of your account and password. You must be at least 13 years old to use this service.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-2">3. Intellectual Property</h4>
            <p>All curriculum, mascot designs (Poly), and platform code are the exclusive property of Polyglot. Users may not replicate or redistribute these materials without express permission.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-2">4. Termination</h4>
            <p>We reserve the right to suspend or terminate accounts that violate our community guidelines or engage in fraudulent activity.</p>
          </section>
        </div>
      )
    },
    privacy: {
      title: "Privacy Policy",
      icon: <Shield className="text-emerald-600" />,
      text: (
        <div className="space-y-4 text-slate-600 text-sm leading-relaxed">
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-2">1. Data Collection</h4>
            <p>We collect minimal personal data required for account management: email address, username, and learning progress statistics.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-2">2. Cookie Usage</h4>
            <p>We use essential cookies for authentication and optional analytics cookies to improve our curriculum recommendations.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-2">3. Third-Party Sharing</h4>
            <p>We do not sell your personal data. We use Supabase for secure authentication and Stripe for payment processing.</p>
          </section>
          <section>
            <h4 className="font-bold text-slate-900 uppercase text-xs mb-2">4. Your Rights</h4>
            <p>Under GDPR, you have the right to access, rectify, or delete your personal data. Contact our support team for any data requests.</p>
          </section>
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
