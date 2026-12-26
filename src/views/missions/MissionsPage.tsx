import React, { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Card, Poly, ProgressBar, buttonClasses, cx, useConfirm, xpProgress } from '../../ui';
import { MISSION_TURNS, clearMission, readMission, sessionStore } from '../../missions/store';
import MissionPicker from './MissionPicker';
import PracticeTests from './PracticeTests';

type Tab = 'missions' | 'tests';
const TABS: { id: Tab; label: string }[] = [
  { id: 'missions', label: 'Missions' },
  { id: 'tests', label: 'Practice tests' },
];

interface Props {
  session: any;
  stats: { xp: number; level: number; streak: number };
}

/** /missions: header, continue band and the Missions / Practice tests tabs. */
export default function MissionsPage({ session, stats }: Props) {
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'tests' ? 'tests' : 'missions';
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ missions: null, tests: null });
  const confirm = useConfirm();
  const [saved, setSaved] = useState(() => {
    const r = readMission(sessionStore());
    return r && r.status === 'active' ? r : null;
  });
  const progress = xpProgress(stats.xp);

  const select = (next: Tab, focus = false) => {
    setParams(next === 'tests' ? { tab: 'tests' } : {}, { replace: true });
    if (focus) tabRefs.current[next]?.focus();
  };

  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length].id;
    select(next, true);
  };

  const discard = async () => {
    if (!saved) return;
    const ok = await confirm({
      title: 'Discard this mission?',
      message: `Your conversation in "${saved.scenario.title}" will be lost.`,
      confirmLabel: 'Discard',
      danger: true,
    });
    if (!ok) return;
    clearMission(sessionStore());
    setSaved(null);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <Card tone="sun" className="flex flex-wrap items-center gap-4 p-4 sm:p-6">
        <Poly level={stats.level} size={72} className="shrink-0" />
        <div className="min-w-0 flex-1 basis-48">
          <h1 className="text-3xl font-bold sm:text-4xl">Pick a mission</h1>
          <p className="font-medium">Talk your way through a real situation. 7 turns, feedback on every reply.</p>
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-56 sm:items-end">
          <span className="font-pixel text-xs">LEVEL {progress.level} · {progress.intoLevel} / {progress.perLevel} XP</span>
          <ProgressBar value={progress.intoLevel} max={progress.perLevel} label={`Level ${progress.level} progress`} />
          <span className="font-pixel text-xs">EVERY MISSION: +50 XP</span>
        </div>
      </Card>

      {saved && (
        <Card className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
          <p className="min-w-0 flex-1 basis-56 font-medium">
            <span className="font-bold">Continue:</span> <span className="break-words">{saved.scenario.title}</span>
            {' · '}turn {Math.min(MISSION_TURNS - saved.turnsLeft + 1, MISSION_TURNS)}/{MISSION_TURNS}
          </p>
          <Link to={`/missions/${saved.scenario.id}`} className={buttonClasses('primary', 'sm')}>Continue →</Link>
          <button type="button" onClick={discard} className="min-h-11 px-2 font-bold underline underline-offset-2">Discard</button>
        </Card>
      )}

      <div role="tablist" aria-label="Practice type" className="flex gap-2" onKeyDown={onTabKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => { tabRefs.current[t.id] = el; }}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => select(t.id)}
            className={cx(
              'min-h-11 flex-1 rounded-btn border-[3px] border-ink px-4 font-bold sm:flex-none',
              tab === t.id ? 'bg-ink text-white' : 'bg-card text-ink',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'missions' ? <MissionPicker level={stats.level} /> : <PracticeTests session={session} level={stats.level} />}
      </div>
    </div>
  );
}
