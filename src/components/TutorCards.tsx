import React from 'react';
import { Star, ShieldCheck, Cpu, GraduationCap, Globe, BookOpen } from 'lucide-react';
import { Tutor } from '../data';

interface TutorCardProps {
  tutor: Tutor;
  onBook: () => void;
}

export function TutorCard({ tutor, onBook }: TutorCardProps) {
  return (
    <div role="button" tabIndex={0} className="min-w-[340px] bg-white rounded-3xl border border-slate-100 p-8 space-y-6 hover:shadow-2xl hover:shadow-blue-100/50 transition-all group relative overflow-hidden" onClick={onBook}>
      <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-bl-[60px] -mr-12 -mt-12 group-hover:bg-blue-50 transition-colors"></div>
      
      <div className="flex items-start justify-between relative z-10">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-slate-50 border-2 border-white shadow-lg overflow-hidden rotate-2 group-hover:rotate-0 transition-transform duration-500">
            <img src={tutor.avatar} alt={tutor.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          {tutor.isLive && (
            <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded-lg uppercase tracking-wider border-2 border-white animate-pulse">
              Live
            </div>
          )}
        </div>
        <div className="flex flex-col items-end">
          <div className="flex items-center gap-1 text-orange-500 font-black">
            <Star size={18} fill="currentColor" />
            <span className="text-lg">{tutor.rating}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{tutor.reviews} Reviews</span>
        </div>
      </div>

      <div className="space-y-3 relative z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">{tutor.name}</h3>
          <ShieldCheck size={14} className="text-primary" />
          {tutor.isAiRecommended && (
            <div className="bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md shadow-blue-100">
              <Cpu size={8} />
              AI
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {tutor.languages.slice(0, 2).map(l => (
            <span key={l} className="text-[10px] font-bold text-primary bg-blue-50 px-2 py-1 rounded-lg border border-blue-100/50">{l}</span>
          ))}
          {tutor.isNative && (
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100/50">Native</span>
          )}
        </div>
      </div>

      <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed italic relative z-10">
        "{tutor.bio}"
      </p>

      <div className="space-y-2 relative z-10">
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <GraduationCap size={12} className="text-primary" />
          {tutor.education?.split(',')[0]}
        </div>
        <div className="flex flex-wrap gap-1">
          {tutor.certifications?.slice(0, 1).map(c => (
            <span key={c} className="text-[9px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">{c}</span>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t border-slate-50 flex items-center justify-between relative z-10">
        <div>
          <span className="text-2xl font-black text-slate-900">${tutor.price}</span>
          <span className="text-xs text-slate-400 font-bold">/hr</span>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onBook(); }} className="bg-slate-900 text-white px-6 py-3 rounded-2xl text-sm font-black hover:bg-primary transition-all shadow-lg shadow-slate-100 active:scale-95">
          Book Trial
        </button>
      </div>
    </div>
  );
}

interface TutorResultCardProps {
  tutor: Tutor;
  onBook: (t?: Tutor) => void;
}

export function TutorResultCard({ tutor, onBook }: TutorResultCardProps) {
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 p-6 flex flex-col lg:flex-row gap-8 hover:shadow-2xl hover:shadow-blue-100/50 transition-all group relative overflow-hidden">
      {/* Compact Avatar Section */}
      <div className="flex flex-row lg:flex-col items-center lg:items-center gap-6 lg:w-48 shrink-0">
        <div className="relative">
          <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-3xl overflow-hidden shadow-xl group-hover:scale-105 transition-transform duration-500">
            <img src={tutor.avatar} alt={tutor.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          {tutor.isLive && (
            <div className="absolute -top-2 -right-2 bg-rose-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse border-2 border-white">
              Live
            </div>
          )}
        </div>
        <div className="flex flex-col items-start lg:items-center text-center lg:text-center space-y-1">
          <div className="flex items-center gap-1.5 text-slate-900 font-bold text-xs">
            <Globe size={12} className="text-slate-400" />
            {tutor.location}
          </div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{tutor.experience}</div>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-grow space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">{tutor.name}</h3>
              <div className="flex items-center gap-1 bg-blue-50 text-primary text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border border-blue-100">
                <ShieldCheck size={8} />
                Verified
              </div>
              {tutor.isAiRecommended && (
                <div className="bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Cpu size={8} />
                  AI Recommended
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tutor.languages.map(l => (
                <span key={l} className="text-[10px] font-bold text-primary bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100/50">{l}</span>
              ))}
              {tutor.specialties.slice(0, 3).map(s => (
                <span key={s} className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${s.includes('Certified') ? 'bg-teal-50 text-teal-600 border-teal-100' : 'bg-slate-50 text-slate-600 border-slate-100'}`}>{s}</span>
              ))}
            </div>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-right min-w-[120px]">
            <div className="text-2xl font-black text-slate-900 leading-none mb-0.5">${tutor.price} <span className="text-[10px] text-slate-400 font-bold uppercase">/hr</span></div>
            <div className="flex items-center justify-end gap-1 text-orange-500 font-black text-sm">
              <Star size={14} fill="currentColor" />
              <span>{tutor.rating}</span>
              <span className="text-slate-300 font-bold text-[10px]">({tutor.reviews})</span>
            </div>
          </div>
        </div>

        <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 italic">
          "{tutor.bio}"
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-slate-50">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
            <GraduationCap size={14} className="text-primary" />
            {tutor.education?.split(',')[0]}
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
            <BookOpen size={14} className="text-emerald-500" />
            {tutor.lessons.toLocaleString()} Lessons
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={() => onBook(tutor)} className="bg-primary text-white px-8 py-3 rounded-2xl text-sm font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95">
            Book Trial
          </button>
        </div>
      </div>
    </div>
  );
}
