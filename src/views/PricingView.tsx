import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { PLANS } from '../data';
import { View, UserState } from '../types';

interface PricingViewProps {
  navigate: (v: View) => void;
  userState: UserState;
}

export function PricingView({ navigate, userState }: PricingViewProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16"
    >
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black text-slate-900 tracking-tight">Flexible Membership Plans</h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium">Subscribe to save more and gain exclusive access to premium learning materials.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PLANS.map((plan) => (
          <div key={plan.name} className={`bg-white p-10 rounded-[32px] border ${plan.name === 'Standard' ? 'border-primary ring-4 ring-blue-50' : 'border-slate-100'} flex flex-col`}>
            {plan.name === 'Standard' && <span className="bg-primary text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest w-fit mb-6">Most Popular</span>}
            <h3 className="text-2xl font-black text-slate-900 mb-2">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-8">
              <span className="text-4xl font-black text-slate-900">${plan.price}</span>
              <span className="text-slate-400 font-bold">/month</span>
            </div>
            <ul className="space-y-4 mb-10 flex-grow">
              {plan.features.map(f => (
                <li key={f} className="flex items-center gap-3 text-slate-600 font-semibold">
                  <CheckCircle2 size={18} className="text-success shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <button className={`w-full py-4 rounded-2xl font-bold transition-all active:scale-[0.98] ${plan.name === 'Standard' ? 'bg-primary text-white shadow-lg shadow-blue-100' : 'bg-slate-50 text-slate-900 hover:bg-slate-100'}`}>
              Select {plan.name}
            </button>
          </div>
        ))}
      </div>
      
      <div className="bg-blue-50 p-12 rounded-[40px] flex flex-col md:flex-row items-center gap-12">
        <div className="flex-grow space-y-4">
          <h2 className="text-3xl font-black text-slate-900">Refer a Friend, Earn Tokens</h2>
          <p className="text-slate-600 font-medium">Get 100 free tokens for every friend who joins PolyGo. Tokens can be used for discounts on any package.</p>
        </div>
        <button onClick={() => navigate('dashboard')} className="bg-white text-primary px-10 py-5 rounded-2xl font-black shadow-xl shadow-blue-100 shrink-0">Get Invite Link</button>
      </div>
    </motion.div>
  );
}
