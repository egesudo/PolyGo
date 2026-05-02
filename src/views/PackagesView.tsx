import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Users, Zap } from 'lucide-react';
import { PACKAGES } from '../data';
import { View } from '../types';

interface PackagesViewProps {
  navigate: (v: View) => void;
}

export function PackagesView({ navigate }: PackagesViewProps) {
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  const applyPromo = () => {
    if (promoCode.toUpperCase() === 'FRIDAY20' || promoCode.toUpperCase() === 'INFLUENCER10') {
      setAppliedDiscount(promoCode.toUpperCase().includes('20') ? 20 : 10);
      alert(`${promoCode} applied!`);
    } else {
      alert('Invalid code');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24"
    >
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Lesson Packages</h1>
        <p className="text-xl text-slate-500 font-medium italic">Buy more, save more. Using our demand-driven system to provide you the best rates.</p>
        
        <div className="pt-6 max-w-sm mx-auto">
          <div className="flex p-2 bg-slate-100 rounded-2xl border border-slate-200">
            <input 
              type="text" 
              placeholder="Enter Promo Code" 
              className="bg-transparent px-4 focus:outline-none text-sm font-bold w-full uppercase"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
            <button 
              onClick={applyPromo}
              className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-primary transition-all whitespace-nowrap"
            >
              Apply
            </button>
          </div>
          {appliedDiscount > 0 && <p className="text-xs font-bold text-success mt-2 text-center">Discount Applied: {appliedDiscount}%</p>}
        </div>
      </div>

      <div className="space-y-12">
        <div className="flex items-center gap-4 px-2">
          <div className="w-12 h-12 bg-blue-100 text-primary rounded-xl flex items-center justify-center shrink-0">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">Private Lesson Packages</h2>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">1-on-1 Premium Intensive Learning</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PACKAGES.private.map((p) => (
            <div key={p.title} className="bg-white p-8 rounded-[32px] border border-slate-100 hover:border-primary transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-accent text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-widest">Save {p.save}</div>
              <h3 className="text-xl font-bold text-slate-900 mb-6">{p.title}</h3>
              <div className="text-5xl font-black text-slate-900 mb-2">{p.lessons} <span className="text-lg text-slate-400 font-bold uppercase tracking-widest">Lessons</span></div>
              <div className="text-2xl font-bold text-primary mb-8">${p.price}</div>
              <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold group-hover:bg-primary transition-colors">Choose Package</button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-12">
        <div className="flex items-center gap-4 px-2">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
            <Zap size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">Group Lesson Packages</h2>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Scalable Social Learning Path</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PACKAGES.group.map((p) => (
            <div key={p.title} className="bg-white p-8 rounded-[32px] border border-slate-100 hover:border-emerald-500 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-widest">Save {p.save}</div>
              <h3 className="text-xl font-bold text-slate-900 mb-6">{p.title}</h3>
              <div className="text-5xl font-black text-slate-900 mb-2">{p.lessons} <span className="text-lg text-slate-400 font-bold uppercase tracking-widest">Lessons</span></div>
              <div className="text-2xl font-bold text-emerald-600 mb-8">${p.price}</div>
              <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold group-hover:bg-emerald-600 transition-colors">Choose Package</button>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
