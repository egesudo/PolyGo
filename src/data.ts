export interface Tutor {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  reviews: number;
  lessons: number;
  responseTime: string;
  languages: string[];
  specialties: string[];
  bio: string;
  price: number;
  isAiRecommended?: boolean;
  isLive?: boolean;
  isNative?: boolean;
  isIndustryExpert?: boolean;
  location: string;
  experience: string;
  education?: string;
  certifications?: string[];
  industryExperience?: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  level: string;
  duration: string;
  image: string;
  description: string;
  tutorsAvailable: number;
  startingPrice: number;
  tags: string[];
  color: string;
}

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

export const TUTORS: Tutor[] = [
  {
    id: "1",
    name: "Dr. Kenji Yamamoto",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&h=300&auto=format&fit=crop",
    rating: 4.99,
    reviews: 580,
    lessons: 1203,
    responseTime: "1hr",
    languages: ["Japanese", "English"],
    specialties: ["Tech & Engineering", "JLPT N1 Certified", "Business Etiquette"],
    bio: "Ph.D. in Linguistics with 15 years of experience bridging the gap between technical expertise and linguistic fluency. Former lead language consultant for Toyota R&D, specializing in high-stakes corporate negotiations and technical documentation.",
    price: 45,
    isAiRecommended: true,
    isLive: true,
    isNative: true,
    isIndustryExpert: true,
    location: "Tokyo, Japan",
    experience: "15+ yrs experience",
    education: "Ph.D. in Applied Linguistics, University of Tokyo",
    certifications: ["JLPT N1", "Certified Business Japanese Instructor"],
    industryExperience: "10 years at Toyota R&D as Language Consultant"
  },
  {
    id: "2",
    name: "Sophie Dubois, M.A.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=300&h=300&auto=format&fit=crop",
    rating: 4.95,
    reviews: 218,
    lessons: 632,
    responseTime: "2hr",
    languages: ["French", "German"],
    specialties: ["DELF / DALF Prep", "Academic French", "Luxury Branding"],
    bio: "Sorbonne graduate specializing in academic excellence and professional French for the luxury sector. I provide structured, curriculum-based learning that has helped over 200 students achieve C1/C2 certifications.",
    price: 38,
    isNative: true,
    location: "Paris, France",
    experience: "10 yrs experience",
    education: "M.A. in French Literature, Sorbonne University",
    certifications: ["DALF C2 Examiner", "Certified FLE Teacher"],
    industryExperience: "Brand Consultant for LVMH Group"
  },
  {
    id: "3",
    name: "Carlos Reyes",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&h=300&auto=format&fit=crop",
    rating: 4.93,
    reviews: 740,
    lessons: 1540,
    responseTime: "45min",
    languages: ["Spanish", "English"],
    specialties: ["Business Spanish", "International Trade", "DELE Examiner"],
    bio: "Senior DELE examiner with a focus on International Trade and Logistics. My methodology combines practical business scenarios with rigorous grammatical foundations to ensure professional-grade Spanish.",
    price: 32,
    isNative: true,
    location: "Mexico City, Mexico",
    experience: "14 yrs experience",
    education: "B.A. in International Relations, UNAM",
    certifications: ["DELE C2 Examiner", "Business Spanish Certification"],
    industryExperience: "Logistics Manager at DHL Latin America"
  },
  {
    id: "4",
    name: "Anna Krüger",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&h=300&auto=format&fit=crop",
    rating: 4.98,
    reviews: 490,
    lessons: 920,
    responseTime: "1hr",
    languages: ["German", "English"],
    specialties: ["German for Engineers", "TestDaF Expert", "Automotive Tech"],
    bio: "Former technical translator at BMW Group. I specialize in the 'Engineering German' niche, helping international professionals integrate into the German automotive and manufacturing sectors.",
    price: 42,
    isNative: true,
    isIndustryExpert: true,
    location: "Munich, Germany",
    experience: "9 yrs experience",
    education: "B.Sc. in Mechanical Engineering, TU Munich",
    certifications: ["TestDaF Certified", "Technical Translation License"],
    industryExperience: "5 years at BMW Group as Technical Translator"
  },
  {
    id: "5",
    name: "Sarah Jenkins",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=300&h=300&auto=format&fit=crop",
    rating: 4.97,
    reviews: 310,
    lessons: 850,
    responseTime: "30min",
    languages: ["English"],
    specialties: ["IELTS/TOEFL", "Public Speaking", "Medical English"],
    bio: "Certified IELTS examiner and public speaking coach. I help medical professionals and academics master the nuances of English for international conferences and clinical practice.",
    price: 40,
    isNative: true,
    isIndustryExpert: true,
    location: "London, UK",
    experience: "12 yrs experience",
    education: "M.Ed. in TESOL, University College London",
    certifications: ["IELTS Senior Examiner", "CELTA Certified"],
    industryExperience: "Medical Communication Coach at NHS"
  },
  {
    id: "6",
    name: "Luca Moretti",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=300&h=300&auto=format&fit=crop",
    rating: 4.96,
    reviews: 185,
    lessons: 420,
    responseTime: "2hr",
    languages: ["Italian", "English"],
    specialties: ["Conversational Italian", "Art History", "Culinary Terms"],
    bio: "Passionate about Italian culture, art, and cuisine. I help students not just speak Italian, but live it. My lessons often include cultural deep-dives and real-world conversation practice.",
    price: 35,
    isNative: true,
    location: "Florence, Italy",
    experience: "7 yrs experience",
    education: "B.A. in Art History, University of Florence",
    certifications: ["CEDILS Certified"],
    industryExperience: "Museum Guide at Uffizi Gallery"
  },
  {
    id: "7",
    name: "Ji-won Park",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=300&h=300&auto=format&fit=crop",
    rating: 4.99,
    reviews: 420,
    lessons: 1100,
    responseTime: "1hr",
    languages: ["Korean", "English"],
    specialties: ["K-Business Culture", "TOPIK Prep", "Entertainment Industry"],
    bio: "Expert in Korean business etiquette and the entertainment industry. I've coached executives from Samsung and CJ ENM. Learn the language of the future with a focus on professional success.",
    price: 48,
    isNative: true,
    isAiRecommended: true,
    location: "Seoul, South Korea",
    experience: "11 yrs experience",
    education: "M.A. in Communication, Yonsei University",
    certifications: ["TOPIK Level 6", "Business Korean Instructor"],
    industryExperience: "PR Manager at CJ ENM"
  },
  {
    id: "8",
    name: "Elena Petrova",
    avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=300&h=300&auto=format&fit=crop",
    rating: 4.92,
    reviews: 150,
    lessons: 380,
    responseTime: "3hr",
    languages: ["Russian", "English"],
    specialties: ["Technical Russian", "Energy Sector", "Literature"],
    bio: "Specializing in the energy and mining sectors. I help engineers and project managers navigate the linguistic complexities of international industrial projects in Russian-speaking regions.",
    price: 30,
    isNative: true,
    location: "Saint Petersburg, Russia",
    experience: "8 yrs experience",
    education: "B.Sc. in Petroleum Engineering, SPbPU",
    certifications: ["TORFL Examiner"],
    industryExperience: "Translator for Gazprom"
  }
];

export const COURSES: Course[] = [
  {
    id: "c1",
    title: "Business Arabic",
    category: "Business & Trade",
    description: "For MENA market professionals",
    level: "Intermediate",
    duration: "12 Weeks",
    image: "https://picsum.photos/seed/arabic/800/600",
    tutorsAvailable: 92,
    startingPrice: 22,
    tags: ["Gulf Dialect", "Modern Standard", "Negotiations"],
    color: "bg-blue-600"
  },
  {
    id: "c2",
    title: "Business Chinese",
    category: "Business & Trade",
    description: "Trade & import/export",
    level: "Beginner",
    duration: "16 Weeks",
    image: "https://picsum.photos/seed/chinese/800/600",
    tutorsAvailable: 138,
    startingPrice: 25,
    tags: ["Mandarin", "Business Culture", "Contracts"],
    color: "bg-emerald-600"
  },
  {
    id: "c3",
    title: "Business Spanish",
    category: "Business & Trade",
    description: "Latin America & Spain markets",
    level: "Intermediate",
    duration: "10 Weeks",
    image: "https://picsum.photos/seed/spanish/800/600",
    tutorsAvailable: 210,
    startingPrice: 18,
    tags: ["Spanish", "Presentations", "Emails"],
    color: "bg-rose-600"
  },
  {
    id: "c4",
    title: "International Business English",
    category: "Business & Trade",
    description: "Global professional communication",
    level: "Advanced",
    duration: "8 Weeks",
    image: "https://picsum.photos/seed/english/800/600",
    tutorsAvailable: 320,
    startingPrice: 20,
    tags: ["English", "Cross-cultural", "Leadership"],
    color: "bg-indigo-600"
  },
  {
    id: "c5",
    title: "German for Engineers",
    category: "Engineering",
    description: "Automotive & industrial tech",
    level: "Intermediate",
    duration: "14 Weeks",
    image: "https://picsum.photos/seed/german/800/600",
    tutorsAvailable: 78,
    startingPrice: 28,
    tags: ["German", "Technical Docs", "CAD Terminology"],
    color: "bg-purple-600"
  },
  {
    id: "c6",
    title: "Japanese for Tech Professionals",
    category: "Tech & IT",
    description: "Robotics, electronics & R&D",
    level: "Intermediate",
    duration: "20 Weeks",
    image: "https://picsum.photos/seed/japanese/800/600",
    tutorsAvailable: 65,
    startingPrice: 30,
    tags: ["Japanese", "Robotics", "Keigo (Formal)"],
    color: "bg-violet-600"
  },
  {
    id: "c7",
    title: "English for Developers",
    category: "Tech & IT",
    description: "Tech communication & documentation",
    level: "Intermediate",
    duration: "10 Weeks",
    image: "https://picsum.photos/seed/dev/800/600",
    tutorsAvailable: 185,
    startingPrice: 22,
    tags: ["English", "Code Reviews", "Standups"],
    color: "bg-sky-600"
  },
  {
    id: "c8",
    title: "Korean for Tech Industry",
    category: "Tech & IT",
    description: "Samsung, LG, K-tech ecosystem",
    level: "Beginner",
    duration: "12 Weeks",
    image: "https://picsum.photos/seed/korean/800/600",
    tutorsAvailable: 44,
    startingPrice: 26,
    tags: ["Korean", "Electronics", "Semiconductors"],
    color: "bg-teal-600"
  },
  {
    id: "c9",
    title: "Spanish for Travel Jobs",
    category: "Tourism & Hospitality",
    description: "Tour guides & travel agents",
    level: "Beginner",
    duration: "8 Weeks",
    image: "https://picsum.photos/seed/travel/800/600",
    tutorsAvailable: 144,
    startingPrice: 19,
    tags: ["Spanish", "Tourism", "Hospitality"],
    color: "bg-orange-600"
  },
  {
    id: "c10",
    title: "French for Hospitality",
    category: "Tourism & Hospitality",
    description: "Hotels, restaurants & luxury",
    level: "Intermediate",
    duration: "12 Weeks",
    image: "https://picsum.photos/seed/hospitality/800/600",
    tutorsAvailable: 98,
    startingPrice: 24,
    tags: ["French", "Fine Dining", "Guest Relations"],
    color: "bg-amber-700"
  },
  {
    id: "c11",
    title: "Japanese for Tourism",
    category: "Tourism & Hospitality",
    description: "Inbound tourism & hospitality",
    level: "Beginner",
    duration: "10 Weeks",
    image: "https://picsum.photos/seed/tourism/800/600",
    tutorsAvailable: 52,
    startingPrice: 27,
    tags: ["Japanese", "Culture", "Service Language"],
    color: "bg-cyan-600"
  },
  {
    id: "c12",
    title: "Medical English",
    category: "Healthcare & Medical",
    description: "Doctors, nurses & healthcare pros",
    level: "Advanced",
    duration: "12 Weeks",
    image: "https://picsum.photos/seed/medical/800/600",
    tutorsAvailable: 120,
    startingPrice: 26,
    tags: ["English", "Clinical Terms", "Patient Comms"],
    color: "bg-emerald-700"
  },
  {
    id: "c13",
    title: "Medical Spanish",
    category: "Healthcare & Medical",
    description: "For US healthcare providers",
    level: "Intermediate",
    duration: "14 Weeks",
    image: "https://picsum.photos/seed/medspan/800/600",
    tutorsAvailable: 88,
    startingPrice: 24,
    tags: ["Spanish", "Medical Terms", "ER Language"],
    color: "bg-green-800"
  },
  {
    id: "c14",
    title: "Medical Arabic",
    category: "Healthcare & Medical",
    description: "Middle East healthcare sector",
    level: "Intermediate",
    duration: "12 Weeks",
    image: "https://picsum.photos/seed/medarab/800/600",
    tutorsAvailable: 46,
    startingPrice: 28,
    tags: ["Arabic", "Clinical", "Pharma"],
    color: "bg-green-600"
  },
  {
    id: "c15",
    title: "Legal English",
    category: "Legal & Finance",
    description: "Contracts, court & compliance",
    level: "Advanced",
    duration: "10 Weeks",
    image: "https://picsum.photos/seed/legal/800/600",
    tutorsAvailable: 105,
    startingPrice: 30,
    tags: ["English", "Contract Law", "GDPR/Compliance"],
    color: "bg-blue-800"
  },
  {
    id: "c16",
    title: "Financial Mandarin",
    category: "Legal & Finance",
    description: "Banking, investment & fintech",
    level: "Intermediate",
    duration: "16 Weeks",
    image: "https://picsum.photos/seed/finance/800/600",
    tutorsAvailable: 72,
    startingPrice: 32,
    tags: ["Mandarin", "Investment", "Fintech"],
    color: "bg-stone-800"
  },
  {
    id: "c17",
    title: "Legal French",
    category: "Legal & Finance",
    description: "EU law & international trade",
    level: "Advanced",
    duration: "12 Weeks",
    image: "https://picsum.photos/seed/legalfr/800/600",
    tutorsAvailable: 58,
    startingPrice: 34,
    tags: ["French", "EU Regulations", "Diplomacy"],
    color: "bg-fuchsia-800"
  },
  {
    id: "c18",
    title: "Russian for Engineering",
    category: "Engineering",
    description: "Energy sector & heavy industry",
    level: "Intermediate",
    duration: "14 Weeks",
    image: "https://picsum.photos/seed/russian/800/600",
    tutorsAvailable: 38,
    startingPrice: 22,
    tags: ["Russian", "Energy", "Mining"],
    color: "bg-slate-600"
  },
  {
    id: "c19",
    title: "Chinese for Supply Chain",
    category: "Business & Trade",
    description: "Manufacturing & logistics",
    level: "Intermediate",
    duration: "12 Weeks",
    image: "https://picsum.photos/seed/supply/800/600",
    tutorsAvailable: 62,
    startingPrice: 24,
    tags: ["Mandarin", "Logistics", "Procurement"],
    color: "bg-slate-800"
  },
  {
    id: "c20",
    title: "IELTS / TOEFL Preparation",
    category: "Academic & Exam Prep",
    description: "Academic English mastery",
    level: "Intermediate",
    duration: "8 Weeks",
    image: "https://picsum.photos/seed/ielts/800/600",
    tutorsAvailable: 280,
    startingPrice: 20,
    tags: ["English", "IELTS", "TOEFL"],
    color: "bg-pink-600"
  },
  {
    id: "c21",
    title: "DELF / DALF Preparation",
    category: "Academic & Exam Prep",
    description: "French academic certification",
    level: "Intermediate",
    duration: "10 Weeks",
    image: "https://picsum.photos/seed/delf/800/600",
    tutorsAvailable: 115,
    startingPrice: 26,
    tags: ["French", "DELF B2", "DALF C1"],
    color: "bg-red-700"
  },
  {
    id: "c22",
    title: "TestDaF Preparation",
    category: "Academic & Exam Prep",
    description: "German academic admission test",
    level: "Intermediate",
    duration: "10 Weeks",
    image: "https://picsum.photos/seed/testdaf/800/600",
    tutorsAvailable: 88,
    startingPrice: 27,
    tags: ["German", "TestDaF", "Goethe"],
    color: "bg-green-700"
  },
  {
    id: "c23",
    title: "French for Fashion & Design",
    category: "Creative & Media",
    description: "Paris runways & luxury brands",
    level: "Intermediate",
    duration: "12 Weeks",
    image: "https://picsum.photos/seed/fashion/800/600",
    tutorsAvailable: 48,
    startingPrice: 32,
    tags: ["French", "Fashion", "Luxury"],
    color: "bg-pink-800"
  }
];

export const LANGUAGES = [
  { name: "Spanish", flag: "https://flagcdn.com/w160/es.png", tutors: 480, badge: "Most Popular" },
  { name: "French", flag: "https://flagcdn.com/w160/fr.png", tutors: 390 },
  { name: "German", flag: "https://flagcdn.com/w160/de.png", tutors: 285 },
  { name: "Japanese", flag: "https://flagcdn.com/w160/jp.png", tutors: 320 },
  { name: "Mandarin", flag: "https://flagcdn.com/w160/cn.png", tutors: 415, badge: "Trending" },
  { name: "Italian", flag: "https://flagcdn.com/w160/it.png", tutors: 218 },
  { name: "Portuguese", flag: "https://flagcdn.com/w160/br.png", tutors: 195 },
  { name: "Korean", flag: "https://flagcdn.com/w160/kr.png", tutors: 248 },
  { name: "Russian", flag: "https://flagcdn.com/w160/ru.png", tutors: 178 },
  { name: "Arabic", flag: "https://flagcdn.com/w160/sa.png", tutors: 225 },
  { name: "Hindi", flag: "https://flagcdn.com/w160/in.png", tutors: 160 },
  { name: "Dutch", flag: "https://flagcdn.com/w160/nl.png", tutors: 112 },
  { name: "Polish", flag: "https://flagcdn.com/w160/pl.png", tutors: 94 },
  { name: "Turkish", flag: "https://flagcdn.com/w160/tr.png", tutors: 140 },
  { name: "English", flag: "https://flagcdn.com/w160/gb.png", tutors: 1200, badge: "Global Standard" },
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: "James Alton",
    role: "Business Arabic",
    location: "us United States",
    text: "I needed Business Arabic for a new role managing MENA partnerships. Within 3 months with my PolyGo tutor, I was conducting meetings in Arabic. My manager was shocked. Truly career-changing.",
    avatar: "https://picsum.photos/seed/james/100/100",
    rating: 5,
    initials: "JA",
    color: "bg-blue-50"
  },
  {
    id: 2,
    name: "Priya Krishnan",
    role: "German for Engineers",
    location: "IN India → DE Germany",
    text: "As a software engineer moving to Berlin, I used German for Engineers course. The technical vocabulary and work culture preparation was incredibly specific and practical. Got the job!",
    avatar: "https://picsum.photos/seed/priya/100/100",
    rating: 5,
    initials: "PK",
    color: "bg-teal-50"
  },
  {
    id: 3,
    name: "Marco Ricci",
    role: "DELF B2 French",
    location: "IT Italy",
    text: "I passed DELF B2 on my first attempt after 4 months of preparation with Sophie on PolyGo. The AI matched me perfectly — she knew exactly how to address my weak points in oral expression.",
    avatar: "https://picsum.photos/seed/marco2/100/100",
    rating: 5,
    initials: "MR",
    color: "bg-orange-50"
  }
];
