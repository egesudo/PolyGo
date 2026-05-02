import React from 'react';
import { motion } from 'motion/react';
import { Mail, ShieldCheck, Lock, Eye, Server, GraduationCap, Users, Target, Rocket } from 'lucide-react';
import { LEGAL_CONTENT } from '../data/legal';

export const AboutView = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto px-4 py-20"
    >
      <div className="text-center mb-16">
        <div className="inline-flex p-3 bg-blue-50 rounded-2xl mb-6">
          <GraduationCap className="text-primary" size={32} />
        </div>
        <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-6">{LEGAL_CONTENT.about.title}</h1>
        <p className="text-xl text-slate-500 font-medium">From Istanbul Okan University to the world.</p>
      </div>

      <div className="grid gap-12">
        {LEGAL_CONTENT.about.sections.map((section, idx) => (
          <div key={idx} className="group p-8 bg-white border-2 border-slate-100 rounded-[32px] hover:border-primary/20 transition-all shadow-sm hover:shadow-xl">
            <div className="flex items-start gap-6">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                {idx === 0 && <Users size={24} />}
                {idx === 1 && <Target size={24} />}
                {idx === 2 && <Rocket size={24} />}
                {idx === 3 && <ShieldCheck size={24} />}
                {idx === 4 && <Target size={24} />}
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-bold text-slate-900">{section.heading}</h3>
                <p className="text-slate-600 leading-relaxed">{section.content}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export const ContactView = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto px-4 py-20"
    >
      <div className="text-center mb-16">
        <div className="inline-flex p-3 bg-emerald-50 rounded-2xl mb-6">
          <Mail className="text-emerald-600" size={32} />
        </div>
        <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-6">{LEGAL_CONTENT.contact.title}</h1>
        <p className="text-xl text-slate-500 font-medium max-w-2xl mx-auto">{LEGAL_CONTENT.contact.intro}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {LEGAL_CONTENT.contact.channels.map((channel, idx) => (
          <div key={idx} className="p-8 bg-white border-2 border-slate-100 rounded-[32px] text-center space-y-4 hover:shadow-lg transition-all">
            <h3 className="text-xl font-bold text-slate-900">{channel.type}</h3>
            <p className="text-sm text-slate-500 leading-relaxed min-h-[60px]">{channel.description}</p>
            <div className="pt-4">
              <a href={`mailto:${channel.email}`} className="text-primary font-bold hover:underline">
                {channel.email}
              </a>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-16 p-10 bg-slate-900 rounded-[40px] text-center text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl"></div>
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-4">Visit Our Tech Hub</h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            PolyGo is developed at Istanbul Okan University, a center for innovation and academic excellence in Istanbul, Türkiye.
          </p>
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 rounded-full text-slate-300 font-bold border border-white/10">
            <Target size={16} />
            <span>Tuzla Campus, Istanbul</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const SecuritySection = () => {
  return (
    <section className="bg-white py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-24 space-y-6">
          <div className="inline-flex items-center gap-2 text-emerald-600 font-bold text-xs tracking-widest uppercase">
            <ShieldCheck size={16} />
            <span>YOUR DATA IS SAFE</span>
          </div>
          <h2 className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">Enterprise-Grade Security for Every Learner</h2>
          <p className="text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed">
            We use academic-level standards to ensure your personal data and learning history remain absolutely private.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {LEGAL_CONTENT.security.points.map((point, idx) => (
            <div key={idx} className="bg-white p-10 rounded-[48px] border border-slate-100 space-y-8 shadow-sm hover:shadow-xl transition-all h-full flex flex-col">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                {idx === 0 && <Lock size={32} />}
                {idx === 1 && <ShieldCheck size={32} />}
                {idx === 2 && <Eye size={32} />}
                {idx === 3 && <Server size={32} />}
              </div>
              <div className="space-y-4 flex-grow">
                <h3 className="text-2xl font-bold text-slate-900 leading-tight">{point.title}</h3>
                <p className="text-slate-500 text-[15px] leading-relaxed">{point.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
