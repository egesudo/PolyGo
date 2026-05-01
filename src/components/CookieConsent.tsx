import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cookie, X, Shield, Settings, Check } from 'lucide-react';

type ConsentType = {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
};

const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [consent, setConsent] = useState<ConsentType>({
    necessary: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const savedConsent = localStorage.getItem('cookie-consent');
    if (!savedConsent) {
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }

    const handleOpenSettings = () => {
      setShowSettings(true);
      setIsVisible(true);
    };

    window.addEventListener('openCookieSettings', handleOpenSettings);
    return () => window.removeEventListener('openCookieSettings', handleOpenSettings);
  }, []);

  const handleAcceptAll = () => {
    const allConsent = { necessary: true, analytics: true, marketing: true };
    saveConsent(allConsent);
  };

  const handleRejectAll = () => {
    const minimalConsent = { necessary: true, analytics: false, marketing: false };
    saveConsent(minimalConsent);
  };

  const handleSaveSettings = () => {
    saveConsent(consent);
  };

  const saveConsent = (data: ConsentType) => {
    localStorage.setItem('cookie-consent', JSON.stringify(data));
    setIsVisible(false);
    
    // Trigger custom event for analytics scripts to listen to
    window.dispatchEvent(new CustomEvent('cookieConsentChanged', { detail: data }));
    
    // If analytics accepted, you would initialize GA here
    if (data.analytics) {
      console.log("Analytics enabled");
      // window.gtag('consent', 'update', { 'analytics_storage': 'granted' });
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:max-w-md z-[200]"
        >
          <div className="bg-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 relative overflow-hidden">
            {/* Animated background accent */}
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-yellow-400/10 rounded-full blur-2xl" />

            {!showSettings ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-100 rounded-lg border-2 border-black">
                    <Cookie className="text-yellow-700" size={24} />
                  </div>
                  <h3 className="font-game text-lg uppercase tracking-tight">Cookie Policy</h3>
                </div>
                
                <p className="text-sm text-slate-600 bg-slate-50 p-3 border-2 border-black/5 rounded-lg">
                  We use cookies to enhance your experience, analyze site traffic, and serve better content. By clicking "Accept All", you consent to our use of cookies.
                </p>

                <div className="flex flex-col gap-2">
                  <button 
                    onClick={handleAcceptAll}
                    className="w-full bg-black text-white font-game py-3 px-4 hover:bg-slate-800 transition-colors uppercase text-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] active:shadow-none active:translate-x-1 active:translate-y-1"
                  >
                    Accept All
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={handleRejectAll}
                      className="border-2 border-black font-game py-2 px-4 hover:bg-slate-50 transition-colors uppercase text-[10px]"
                    >
                      Refuse All
                    </button>
                    <button 
                      onClick={() => setShowSettings(true)}
                      className="border-2 border-black font-game py-2 px-4 hover:bg-slate-100 transition-colors uppercase text-[10px] flex items-center justify-center gap-2"
                    >
                      <Settings size={12} /> Settings
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield size={18} className="text-indigo-600" />
                    <h3 className="font-game text-sm uppercase">Preferences</h3>
                  </div>
                  <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-black">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-3">
                  {/* Necessary */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 border-2 border-black rounded-lg">
                    <div>
                      <p className="font-bold text-xs uppercase">Strictly Necessary</p>
                      <p className="text-[10px] text-slate-500">Required for the site to function.</p>
                    </div>
                    <div className="w-6 h-6 bg-green-500 border-2 border-black rounded flex items-center justify-center">
                      <Check size={14} className="text-white" />
                    </div>
                  </div>

                  {/* Analytics */}
                  <div className="flex items-center justify-between p-3 border-2 border-black rounded-lg">
                    <div>
                      <p className="font-bold text-xs uppercase">Analytics</p>
                      <p className="text-[10px] text-slate-500">Help us improve the experience.</p>
                    </div>
                    <button 
                      onClick={() => setConsent(prev => ({ ...prev, analytics: !prev.analytics }))}
                      className={`w-12 h-6 rounded-full border-2 border-black transition-colors relative ${consent.analytics ? 'bg-indigo-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white border-2 border-black rounded-full transition-transform ${consent.analytics ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {/* Marketing */}
                  <div className="flex items-center justify-between p-3 border-2 border-black rounded-lg">
                    <div>
                      <p className="font-bold text-xs uppercase">Marketing</p>
                      <p className="text-[10px] text-slate-500">Personalized advertisements.</p>
                    </div>
                    <button 
                      onClick={() => setConsent(prev => ({ ...prev, marketing: !prev.marketing }))}
                      className={`w-12 h-6 rounded-full border-2 border-black transition-colors relative ${consent.marketing ? 'bg-indigo-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white border-2 border-black rounded-full transition-transform ${consent.marketing ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>

                <button 
                  onClick={handleSaveSettings}
                  className="w-full bg-indigo-600 text-white font-game py-3 px-4 hover:bg-indigo-700 transition-colors uppercase text-sm border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                >
                  Save My Choices
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
