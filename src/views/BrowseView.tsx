import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Search } from 'lucide-react';
import { TUTORS, Tutor } from '../data';
import { TutorResultCard } from '../components/TutorCards';

interface BrowseViewProps {
  onBook: (t?: Tutor) => void;
}

export function BrowseView({ onBook }: BrowseViewProps) {
  const [filters, setFilters] = useState({
    language: 'All',
    price: 120,
    proficiency: [] as string[],
    programType: [] as string[],
    availability: [] as string[],
    tutorType: [] as string[]
  });

  const toggleFilter = (key: keyof typeof filters, value: string) => {
    if (key === 'price' || key === 'language') return;
    const current = filters[key] as string[];
    if (current.includes(value)) {
      setFilters({ ...filters, [key]: current.filter(v => v !== value) });
    } else {
      setFilters({ ...filters, [key]: [...current, value] });
    }
  };

  const filteredTutors = TUTORS.filter(tutor => {
    if (filters.language !== 'All' && !tutor.languages.includes(filters.language)) return false;
    if (tutor.price > filters.price) return false;

    if (filters.tutorType.length > 0) {
      const matchesType = filters.tutorType.some(type => {
        if (type === 'Native Speaker' && tutor.isNative) return true;
        if (type === 'Industry Expert' && tutor.isIndustryExpert) return true;
        if (type === 'Community Tutor' && !tutor.isIndustryExpert) return true;
        return false;
      });
      if (!matchesType) return false;
    }

    if (filters.programType.length > 0) {
      const matchesProgram = filters.programType.some(type => {
        const keyword = type.split(' ')[0].toLowerCase();
        return tutor.specialties.some(s => s.toLowerCase().includes(keyword)) ||
               tutor.bio.toLowerCase().includes(keyword);
      });
      if (!matchesProgram) return false;
    }

    if (filters.proficiency.length > 0) {
      const matchesProficiency = filters.proficiency.some(p => {
        const level = p.split(' ')[0].toLowerCase();
        return tutor.bio.toLowerCase().includes(level) || 
               tutor.specialties.some(s => s.toLowerCase().includes(level)) ||
               tutor.experience.toLowerCase().includes(level);
      });
      if (!matchesProficiency && tutor.lessons < 500) return false;
    }

    return true;
  });

  const resetFilters = () => setFilters({
    language: 'All',
    proficiency: [],
    programType: [],
    price: 120,
    availability: [],
    tutorType: []
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-80 shrink-0 space-y-8">
          <div className="glass p-8 rounded-3xl border border-slate-100 space-y-8 sticky top-24">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-slate-900">Filters</h3>
              <button onClick={resetFilters} className="text-xs font-bold text-primary hover:underline">
                Clear All
              </button>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Language</label>
              <select 
                value={filters.language}
                onChange={(e) => setFilters({...filters, language: e.target.value})}
                className="w-full p-3 rounded-xl border-2 border-slate-100 focus:border-primary outline-none font-bold text-sm text-slate-700 bg-white"
              >
                <option value="All">All Languages</option>
                {Array.from(new Set(TUTORS.flatMap(t => t.languages))).sort().map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Proficiency Level</label>
              <div className="space-y-3">
                {['Beginner (A1-A2)', 'Intermediate (B1-B2)', 'Advanced (C1-C2)'].map((lvl) => (
                  <label key={lvl} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${filters.proficiency.includes(lvl) ? 'bg-primary border-primary' : 'border-slate-200 group-hover:border-primary'}`}>
                      {filters.proficiency.includes(lvl) && <X size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={filters.proficiency.includes(lvl)} onChange={() => toggleFilter('proficiency', lvl)} />
                    <span className={`text-sm font-bold ${filters.proficiency.includes(lvl) ? 'text-slate-900' : 'text-slate-500'}`}>{lvl}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Program Type</label>
              <div className="space-y-3">
                {['Direct Language', 'Business & Trade', 'Tech & IT', 'Tourism & Hospitality', 'Healthcare & Medical', 'Legal & Finance', 'Engineering', 'Academic / Exam Prep'].map((type) => (
                  <label key={type} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${filters.programType.includes(type) ? 'bg-primary border-primary' : 'border-slate-200 group-hover:border-primary'}`}>
                      {filters.programType.includes(type) && <X size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={filters.programType.includes(type)} onChange={() => toggleFilter('programType', type)} />
                    <span className={`text-sm font-bold ${filters.programType.includes(type) ? 'text-slate-900' : 'text-slate-500'}`}>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Price per hour (Max ${filters.price})</label>
              <div className="px-2">
                <input 
                  type="range" 
                  min="5" 
                  max="120" 
                  value={filters.price}
                  onChange={(e) => setFilters({...filters, price: parseInt(e.target.value)})}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary" 
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-2">
                  <span>$5</span>
                  <span>$120</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Availability</label>
              <div className="space-y-3">
                {['Available Today', 'This Week', 'Weekends Only', 'Evenings Only'].map((item) => (
                  <label key={item} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${filters.availability.includes(item) ? 'bg-primary border-primary' : 'border-slate-200 group-hover:border-primary'}`}>
                      {filters.availability.includes(item) && <X size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={filters.availability.includes(item)} onChange={() => toggleFilter('availability', item)} />
                    <span className={`text-sm font-bold ${filters.availability.includes(item) ? 'text-slate-900' : 'text-slate-500'}`}>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">Tutor Level</label>
              <div className="space-y-3">
                {['General Language Teacher', 'Academic / Business (Premium)'].map((item) => (
                  <label key={item} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${filters.tutorType.includes(item) ? 'bg-primary border-primary' : 'border-slate-200 group-hover:border-primary'}`}>
                      {filters.tutorType.includes(item) && <X size={12} className="text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={filters.tutorType.includes(item)} onChange={() => toggleFilter('tutorType', item)} />
                    <span className={`text-sm font-bold ${filters.tutorType.includes(item) ? 'text-slate-900' : 'text-slate-500'}`}>{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 grid grid-cols-2 gap-3">
              <button className="bg-primary text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95">
                Save
              </button>
              <button 
                onClick={resetFilters}
                className="bg-slate-100 text-slate-600 py-3 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all active:scale-95"
              >
                Clear
              </button>
            </div>
          </div>
        </aside>

        <div className="flex-grow space-y-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-bold text-slate-400">
              Showing <span className="text-slate-900">{filteredTutors.length}</span> professional tutors
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {filteredTutors.length === 0 ? (
              <div className="bg-white p-20 rounded-[40px] border-2 border-dashed border-slate-100 text-center space-y-4">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                  <Search size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-900">No tutors match your filters</h3>
                  <p className="text-sm text-slate-400 font-medium">Try adjusting your price range or selecting different categories.</p>
                </div>
                <button 
                  onClick={resetFilters}
                  className="px-8 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              filteredTutors.map((tutor) => (
                <div key={tutor.id}>
                  <TutorResultCard tutor={tutor} onBook={onBook} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
