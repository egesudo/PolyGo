import { Link } from 'react-router';
import { ArrowRight, BookMarked, Globe2, MessageSquare } from 'lucide-react';
import PolyCompanion from '../components/PolyCompanion';
import { Button, Card, Chip, cx } from '../ui';
import { VIEW_PATHS } from '../routes';

const MODES = [
  {
    title: 'AI Missions',
    body: 'Role-play real situations, like ordering coffee or a job interview, with an AI partner that answers back and corrects you.',
    cta: 'Play a mission',
    to: VIEW_PATHS['practice-tests'],
    Icon: MessageSquare,
    iconBg: 'bg-sun text-ink',
  },
  {
    title: 'World Explorer',
    body: 'Pick a country on the map, read a short story about it at your level, then take a five-question quiz.',
    cta: 'Explore the map',
    to: VIEW_PATHS.explorer,
    Icon: Globe2,
    iconBg: 'bg-sky text-white',
  },
  {
    title: 'My Vocabulary',
    body: 'Save the words you meet and turn them into short AI readings that use them in context.',
    cta: 'Open your words',
    to: VIEW_PATHS.vocabulary,
    Icon: BookMarked,
    iconBg: 'bg-pop text-ink',
  },
] as const;

const STEPS = [
  { title: 'Talk', body: 'Pick a mission and reply in the language you are learning.' },
  { title: 'Get feedback', body: 'Your AI partner answers in character and points out what to fix.' },
  { title: 'Earn XP', body: 'Finish missions and quizzes to earn XP and keep your daily streak.' },
  { title: 'Poly levels up', body: 'Every 500 XP is a new level, and Poly changes colour as you grow.' },
] as const;

function QuestPreview() {
  return (
    <Card className="p-5 sm:p-6" aria-label="Example mission">
      <div className="flex flex-wrap items-center gap-2">
        <Chip variant="level">B1</Chip>
        <span className="font-bold">Order at a café</span>
        <Chip variant="xp" className="ml-auto">+50 XP</Chip>
      </div>
      <div className="mt-5 flex items-end gap-4">
        <div className="hidden w-40 shrink-0 justify-center pl-4 pr-12 sm:flex" aria-hidden="true">
          <PolyCompanion view="home" level={3} xp={0} position="relative" />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <p className="rounded-card rounded-bl-none border-[3px] border-ink bg-paper p-3">
            <span className="font-bold">Barista:</span> Hi! What can I get you today?
          </p>
          <p className="ml-6 rounded-card rounded-br-none border-[3px] border-ink bg-sky p-3 text-white">
            <span className="font-bold">You:</span> I'd like a latte, please.
          </p>
          <p className="rounded-card border-2 border-dashed border-ink bg-win-soft p-3 text-sm">
            <span className="font-bold">Tip:</span> Nice! Try "Could I have…" to sound even more polite.
          </p>
        </div>
      </div>
    </Card>
  );
}

export function HomeView() {
  return (
    <div className="pb-20">
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-16">
        <div className="space-y-6">
          <Chip>AI language practice</Chip>
          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Speak it. Play it.{' '}
            <mark className="rounded-chip bg-grape px-2 text-white [box-decoration-break:clone]">Level up.</mark>
          </h1>
          <p className="max-w-xl text-lg text-muted">
            Role-play real conversations with an AI partner, get instant feedback, and earn XP while Poly grows with you.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button size="lg" to={VIEW_PATHS['practice-tests']}>
              Start a mission <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
            <Button size="lg" variant="secondary" to={VIEW_PATHS.explorer}>
              Explore the world
            </Button>
          </div>
          <p className="text-sm text-muted">Free to start. No card, no account needed.</p>
        </div>
        <QuestPreview />
      </section>

      <section aria-labelledby="modes-title" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 id="modes-title" className="mb-8 text-3xl font-bold sm:text-4xl">
          Three ways to play
        </h2>
        <ul className="grid gap-6 md:grid-cols-3">
          {MODES.map(({ title, body, cta, to, Icon, iconBg }) => (
            <li key={title}>
              <Link to={to} className="group block h-full rounded-card">
                <Card interactive className="flex h-full flex-col gap-4 p-6">
                  <span className={cx('grid h-12 w-12 place-items-center rounded-btn border-[3px] border-ink', iconBg)}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="flex-1 text-muted">{body}</p>
                  <span className="inline-flex items-center gap-1 font-bold underline-offset-4 group-hover:underline">
                    {cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-title" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 id="how-title" className="mb-8 text-3xl font-bold sm:text-4xl">
          How it works
        </h2>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <Card tone="paper" className="h-full p-5">
                <span className="font-pixel text-3xl text-sky">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-muted">{s.body}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <Card tone="sky" className="flex flex-col items-start gap-6 p-8 sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">Free to start. No card, no account needed.</h2>
            <p className="max-w-2xl text-white/90">
              Jump into a mission as a guest with 10 AI turns a day. Create a free account to keep your progress and get 60.
            </p>
          </div>
          <Button size="lg" to={VIEW_PATHS['practice-tests']} className="shrink-0">
            Start a mission
          </Button>
        </Card>
      </section>
    </div>
  );
}
