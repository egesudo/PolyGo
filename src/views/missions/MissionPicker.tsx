import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '../../supabaseClient';
import { callAi, AiError } from '../../lib/aiClient';
import AiErrorNotice from '../../components/AiErrorNotice';
import { LANGUAGES } from '../../data';
import type { Cefr } from '../../lib/levels';
import { Button, Card, Chip, Poly, cx } from '../../ui';
import {
  filterScenarios, readFilters, resolveRole, rolesFor, toScenario, writeFilters,
  type MissionFilters, type MissionScenario, type Track,
} from '../../missions/filters';
import { addAiScenarios, localStore, readAiScenarios, sessionStore } from '../../missions/store';

const LEVELS: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const TRACKS: { id: Track; label: string }[] = [
  { id: 'daily', label: 'Daily life' },
  { id: 'work', label: 'Work' },
];

function Toggle({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cx(
        'min-h-11 min-w-11 rounded-btn border-[3px] border-ink px-3 font-bold',
        pressed ? 'bg-sky text-white' : 'bg-card text-ink',
      )}
    >
      {children}
    </button>
  );
}

const fieldLabel = 'block text-sm font-bold';
const selectClass = 'block min-h-11 w-full rounded-btn border-[3px] border-ink bg-card px-3 text-base text-ink';

/** Filters plus the scenario cards; "Start" only navigates, the conversation screen starts the mission. */
export default function MissionPicker({ level }: { level: number }) {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<MissionFilters>(() => readFilters(localStore()));
  const [db, setDb] = useState<MissionScenario[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [ai, setAi] = useState<MissionScenario[]>(() => readAiScenarios(sessionStore()));
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<AiError | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    (async () => {
      try {
        const { data, error } = await supabase.from('retrieval_scenarios').select('*');
        if (error) throw new Error(error.message);
        if (cancelled) return;
        setDb((data ?? []).map((row) => toScenario(row as Record<string, unknown>)).filter((s): s is MissionScenario => s !== null));
        setStatus('ready');
      } catch (err) {
        console.error('Error fetching scenarios:', (err as Error).message);
        if (!cancelled) setStatus('error');
      }
    })();
    return () => { cancelled = true; };
  }, [attempt]);

  const update = (patch: Partial<MissionFilters>) => {
    setFilters((prev) => {
      const next = { ...prev, ...patch };
      writeFilters(localStore(), next);
      return next;
    });
  };

  const all = useMemo(() => [...db, ...ai], [db, ai]);
  const roles = useMemo(() => rolesFor(all), [all]);
  const role = resolveRole(all, filters);
  const list = useMemo(() => filterScenarios(db, ai, { ...filters, role }), [db, ai, filters, role]);
  const isWork = filters.track === 'work';
  const scope = isWork ? role ?? 'Work' : 'Daily life';

  const generate = async () => {
    if (generating) return;
    setGenerating(true);
    setAiError(null);
    try {
      const made = await callAi<{ title: string; description: string }[]>('mission-scenarios', {
        language: filters.language,
        level: filters.level,
        track: isWork ? 'job' : 'direct',
        ...(isWork && role ? { role } : {}),
      });
      const stamp = Date.now();
      const fresh: MissionScenario[] = (Array.isArray(made) ? made : [])
        .filter((m) => m && typeof m.title === 'string' && m.title.trim())
        .map((m, i) => ({
          id: `ai-${stamp}-${i}`,
          title: m.title.trim().slice(0, 120),
          description: typeof m.description === 'string' ? m.description : '',
          level: filters.level,
          track: filters.track,
          ...(isWork && role ? { role } : {}),
          isAi: true,
        }));
      setAi(addAiScenarios(sessionStore(), fresh));
    } catch (err) {
      console.error('Failed to generate AI missions:', err);
      setAiError(err instanceof AiError ? err : new AiError('upstream', 'The AI tutor is busy, please try again.'));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card className="flex flex-wrap items-end gap-x-6 gap-y-4 p-4 sm:p-5">
        <div className="w-full space-y-1.5 sm:w-48">
          <label htmlFor="mission-language" className={fieldLabel}>I'm practising</label>
          <select id="mission-language" className={selectClass} value={filters.language} onChange={(e) => update({ language: e.target.value })}>
            {LANGUAGES.map((l) => <option key={l.name} value={l.name}>{l.name}</option>)}
          </select>
        </div>
        <fieldset className="space-y-1.5">
          <legend className={fieldLabel}>Level</legend>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((l) => <Toggle key={l} pressed={filters.level === l} onClick={() => update({ level: l })}>{l}</Toggle>)}
          </div>
        </fieldset>
        <fieldset className="space-y-1.5">
          <legend className={fieldLabel}>Track</legend>
          <div className="flex flex-wrap gap-2">
            {TRACKS.map((t) => <Toggle key={t.id} pressed={filters.track === t.id} onClick={() => update({ track: t.id })}>{t.label}</Toggle>)}
          </div>
        </fieldset>
        {isWork && roles.length > 0 && (
          <div className="w-full space-y-1.5 sm:w-56">
            <label htmlFor="mission-role" className={fieldLabel}>Role</label>
            <select id="mission-role" className={selectClass} value={role ?? ''} onChange={(e) => update({ role: e.target.value })}>
              {roles.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        )}
      </Card>

      {status === 'error' ? (
        <Card className="flex flex-col items-center gap-3 p-6 text-center" role="alert">
          <p className="text-lg font-bold">Couldn't load missions.</p>
          <Button variant="secondary" onClick={() => setAttempt((n) => n + 1)}>Try again</Button>
        </Card>
      ) : (
        <>
          <p aria-live="polite" className="font-bold">
            {status === 'loading' ? 'Loading missions…' : `${list.length} ${list.length === 1 ? 'mission' : 'missions'} for ${scope} · ${filters.level}`}
          </p>
          {status === 'ready' && list.length === 0 && <p className="font-medium text-muted">No ready-made missions here yet.</p>}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {status === 'loading' && Array.from({ length: 6 }, (_, i) => (
              <li key={i} aria-hidden="true" className="h-48 animate-pulse rounded-card border-[3px] border-ink/30 bg-card motion-reduce:animate-none" />
            ))}
            {status === 'ready' && list.map((s) => (
              <Card as="li" key={s.id} data-mission-card="" className="flex min-w-0 flex-col gap-3 p-4">
                <div className="flex flex-wrap gap-2">
                  {s.isAi && <Chip variant="soon">NEW</Chip>}
                  <Chip variant="level">{s.level}</Chip>
                  <Chip>{s.category ?? (s.track === 'work' ? 'Work' : 'Daily life')}</Chip>
                </div>
                <h2 className="break-words text-xl font-bold">{s.title}</h2>
                <p className="line-clamp-3 flex-1 text-muted">{s.description}</p>
                <div className="flex items-center justify-between gap-2">
                  <Chip variant="xp">+50 XP</Chip>
                  <Button size="sm" aria-label={`Start ${s.title}`} onClick={() => navigate(`/missions/${s.id}`)}>Start →</Button>
                </div>
              </Card>
            ))}
            {status === 'ready' && (
              <li className="flex flex-col items-center justify-center gap-3 rounded-card border-[3px] border-dashed border-ink bg-paper p-4 text-center">
                <Poly level={level} mood={generating ? 'thinking' : 'idle'} size={48} />
                <h2 className="text-xl font-bold">Want something new?</h2>
                <p className="text-muted">Poly writes 3 fresh missions for these filters.</p>
                {aiError ? (
                  <AiErrorNotice error={aiError} onRetry={generate} onCreateAccount={() => navigate('/auth')} className="w-full" />
                ) : (
                  <Button variant="secondary" loading={generating} onClick={generate}>✦ Find me new missions</Button>
                )}
                <p className="text-sm text-muted">Uses 1 of your AI turns</p>
              </li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}
