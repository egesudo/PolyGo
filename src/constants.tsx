import React from 'react';
import { 
  Cpu, 
  TrendingUp, 
  Coins, 
  Users, 
  LayoutDashboard, 
  Heart,
  Globe,
  Briefcase,
  Stethoscope,
  Settings,
  Scale,
  Plane
} from 'lucide-react';

export const PLANS = [
  { name: 'Basic', price: 25, features: ['1 Private Lesson', 'Basic Materials', '2 Languages access'] },
  { name: 'Standard', price: 45, features: ['3 Private Lessons', 'Worksheets & Materials', '5 Languages access', 'Priority Booking'] },
  { name: 'Premium', price: 70, features: ['5 Private Lessons', 'Unlimited Materials', 'All Languages', 'Priority Support', 'Exclusive Workshops'] }
];

export const PACKAGES = {
  private: [
    { title: 'Self-Starter', lessons: 5, price: 95, save: '5%' },
    { title: 'Standard Path', lessons: 10, price: 175, save: '12%', popular: true },
    { title: 'Expert Journey', lessons: 20, price: 320, save: '20%' },
  ],
  group: [
    { title: 'Social Intro', lessons: 5, price: 42, save: '7%' },
    { title: 'Collaborative Plus', lessons: 10, price: 79, save: '12%', popular: true },
    { title: 'Community Master', lessons: 20, price: 145, save: '20%' },
  ]
};

export const GIFT_PACKS = [
  { lessons: 5, price: 90 },
  { lessons: 10, price: 170 },
  { lessons: 15, price: 240 }
];

export const CAREER_ROLES = [
  { id: 'dev', name: 'Software Developer', icon: <Cpu size={24} /> },
  { id: 'mkt', name: 'Marketing Specialist', icon: <TrendingUp size={24} /> },
  { id: 'sales', name: 'Sales Representative', icon: <Coins size={24} /> },
  { id: 'hr', name: 'HR Specialist', icon: <Users size={24} /> },
  { id: 'des', name: 'Designer', icon: <LayoutDashboard size={24} /> },
  { id: 'supp', name: 'Customer Support', icon: <Heart size={24} /> },
];

export const TESTS = [
  { id: 'en-gen', name: 'English General', category: 'Direct Language', language: 'English', icon: <Globe className="text-blue-500" />, desc: 'Grammar, Vocab & Reading' },
  { id: 'es-gen', name: 'Spanish General', category: 'Direct Language', language: 'Spanish', icon: <Globe className="text-amber-500" />, desc: 'Grammar, Vocab & Reading' },
  { id: 'fr-gen', name: 'French General', category: 'Direct Language', language: 'French', icon: <Globe className="text-blue-400" />, desc: 'Grammar, Vocab & Reading' },
  { id: 'de-gen', name: 'German General', category: 'Direct Language', language: 'German', icon: <Globe className="text-slate-500" />, desc: 'Grammar, Vocab & Reading' },
  { id: 'it-gen', name: 'Italian General', category: 'Direct Language', language: 'Italian', icon: <Globe className="text-emerald-500" />, desc: 'Grammar, Vocab & Reading' },
  { id: 'pt-gen', name: 'Portuguese General', category: 'Direct Language', language: 'Portuguese', icon: <Globe className="text-green-500" />, desc: 'Grammar, Vocab & Reading' },
  { id: 'ru-gen', name: 'Russian General', category: 'Direct Language', language: 'Russian', icon: <Globe className="text-red-500" />, desc: 'Grammar, Vocab & Reading' },
  { id: 'ja-gen', name: 'Japanese General', category: 'Direct Language', language: 'Japanese', icon: <Globe className="text-pink-500" />, desc: 'Grammar, Vocab & Reading' },
  
  { id: 'biz-en', name: 'Business English', category: 'Job-Specific', language: 'English', icon: <Briefcase className="text-indigo-500" />, desc: 'Professional Terminology' },
  { id: 'med-en', name: 'Medical English', category: 'Job-Specific', language: 'English', icon: <Stethoscope className="text-rose-500" />, desc: 'Healthcare Terminology' },
  { id: 'it-en', name: 'IT English', category: 'Job-Specific', language: 'English', icon: <Cpu className="text-cyan-500" />, desc: 'Tech & Development' },
  { id: 'eng-en', name: 'Engineering English', category: 'Job-Specific', language: 'English', icon: <Settings className="text-slate-500" />, desc: 'Technical Engineering' },
  { id: 'law-en', name: 'Legal English', category: 'Job-Specific', language: 'English', icon: <Scale className="text-amber-700" />, desc: 'Law & Contracts' },
  { id: 'fin-en', name: 'Financial English', category: 'Job-Specific', language: 'English', icon: <Coins className="text-yellow-600" />, desc: 'Finance & Banking' },
  { id: 'tour-es', name: 'Tourism Spanish', category: 'Job-Specific', language: 'Spanish', icon: <Plane className="text-orange-500" />, desc: 'Travel & Hospitality' },
  { id: 'tech-de', name: 'Technical German', category: 'Job-Specific', language: 'German', icon: <Cpu className="text-blue-900" />, desc: 'Industrial & Tech' },
];

export const DIFFICULTIES = [
  { level: 'Beginner', questions: 10, time: 5, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { level: 'Intermediate', questions: 12, time: 8, color: 'text-blue-600', bg: 'bg-blue-50' },
  { level: 'Advanced', questions: 15, time: 10, color: 'text-amber-600', bg: 'bg-amber-50' },
];
