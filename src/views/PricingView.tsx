import { Check, Sparkles } from 'lucide-react';
import { Button, Card, Chip } from '../ui';

const FREE_FEATURES = [
  '10 AI turns a day as a guest, 60 with a free account',
  'All missions and tracks',
  'World Explorer stories and quizzes',
  'Vocabulary list and AI readings',
  'XP, levels and daily streaks',
];

const PRO_PLANNED = ['More daily AI turns', 'Extra mission tracks', 'Poly outfits'];

const FAQ = [
  {
    q: 'Is it really free?',
    a: 'Yes. Everything on the Free plan is free, with no card and no trial clock. You can even start as a guest without an account.',
  },
  {
    q: 'What counts as an AI turn?',
    a: 'Each time the AI writes something for you: a reply in a mission, a new set of mission ideas, a practice test, an Explorer story or a vocabulary reading. The count resets every day.',
  },
];

export function PricingView() {
  return (
    <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="space-y-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Simple pricing</h1>
        <p className="mx-auto max-w-2xl text-lg text-muted">
          PolyGo is free to play. Pro is on the way for people who want even more practice.
        </p>
      </header>

      <div className="grid items-stretch gap-8 md:grid-cols-2">
        <Card className="flex flex-col gap-6 p-7 sm:p-8">
          <div className="space-y-2">
            <Chip variant="xp">Available now</Chip>
            <h2 className="text-3xl font-bold">Free</h2>
            <p className="text-muted">Everything you need to practise every day.</p>
          </div>
          <ul className="flex-1 space-y-3">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-win" strokeWidth={3} aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Button size="lg" to="/auth?mode=signup" className="w-full">
            Start free
          </Button>
        </Card>

        <Card tone="grape" className="flex flex-col gap-6 p-7 sm:p-8">
          <div className="space-y-2">
            <Chip variant="soon">Coming soon</Chip>
            <h2 className="text-3xl font-bold">Pro</h2>
            <p className="text-white/90">For learners who want to go further.</p>
          </div>
          <div className="flex-1 space-y-3">
            <h3 className="font-pixel text-sm uppercase">Planned</h3>
            <ul className="space-y-3">
              {PRO_PLANNED.map((f) => (
                <li key={f} className="flex gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button size="lg" variant="secondary" disabled aria-disabled="true" className="w-full">
            Coming soon
          </Button>
        </Card>
      </div>

      <section aria-labelledby="faq-title" className="space-y-6">
        <h2 id="faq-title" className="text-3xl font-bold">
          Questions
        </h2>
        <div className="space-y-4">
          {FAQ.map(({ q, a }) => (
            <Card key={q} tone="paper" className="p-5">
              <h3 className="text-lg font-bold">{q}</h3>
              <p className="mt-2 text-muted">{a}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
