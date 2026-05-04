export type View = 'home' | 'browse' | 'auth' | 'dashboard' | 'practice-tests' | 'vocabulary' | 'pricing' | 'packages' | 'gifts' | 'about' | 'contact' | 'explorer';

export interface UserState {
  tokens: number;
  freeTrialsRemaining: number;
  subscription: string | null;
  enrolledLanguages: string[];
}

export interface RetrievalStats {
  correct: number;
  total: number;
  xp: number;
  streak: number;
  level: number;
}
