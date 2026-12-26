import type { PolyMood } from './poly';

export const POLY_LINES: Record<PolyMood, string[]> = {
  idle: [
    "I'm right here with you.",
    'Take your time, there is no rush.',
    'Short, clear answers work best.',
    "You've got this!",
  ],
  thinking: [
    'Let me check that…',
    'Reading your answer…',
    'Hmm, thinking it over…',
    'One moment, checking your grammar…',
  ],
  happy: [
    'Nice one! Keep going.',
    'That sounded natural!',
    'Great reply, you are on a roll.',
    'Spot on! What comes next?',
    'Love it. Keep your answers short and clear.',
  ],
  gentle: [
    "Let's try that again.",
    'Close! Check the tip and try a small change.',
    'Mistakes are how we learn. Keep going.',
    'Almost there. Read the tip, then carry on.',
  ],
  celebrate: [
    'Mission complete! You did it!',
    'Woohoo! That was a great conversation.',
    'Look at you go! Ready for the next one?',
    'High five! Your XP is growing.',
  ],
};

/** A line for the mood, picked by seed (for example the turn number) so it stays stable. */
export function polyLine(mood: PolyMood, seed: number): string {
  const lines = POLY_LINES[mood];
  const i = Math.abs(Math.trunc(Number.isFinite(seed) ? seed : 0)) % lines.length;
  return lines[i];
}
