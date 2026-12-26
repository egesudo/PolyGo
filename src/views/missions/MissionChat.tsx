import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { supabase } from '../../supabaseClient';
import { callAi, AiError } from '../../lib/aiClient';
import { awardXp, type XpResult } from '../../lib/xp';
import AiErrorNotice from '../../components/AiErrorNotice';
import { Button, Card, Chip, Poly, buttonClasses, cx, moodForTurn, polyLine, useConfirm, useToast, type PolyMood } from '../../ui';
import { filterScenarios, nextMission, readFilters, toScenario } from '../../missions/filters';
import { enterAction } from '../../missions/keys';
import { findScenario, startMission } from '../../missions/start';
import {
  MISSION_TURNS, clearMission, localStore, markCompleted, readAiScenarios, readCompleted, readMission,
  sessionStore, writeMission, type MissionRecord,
} from '../../missions/store';
import MissionComplete from './MissionComplete';

export interface MissionStats { xp: number; level: number; streak: number }

const QUOTA_MESSAGE = "You've used today's AI turns. Your mission is saved, come back tomorrow.";
const GONE_MESSAGE = "That mission isn't available any more. Pick another one.";
const START_FAILED = "Couldn't start the mission. Please try again.";

type Turn = { reply: string; feedback: string; xp: number; hints: string[] };

function logError(what: string) {
  return ({ error }: { error: { message: string } | null }) => { if (error) console.error(`${what}:`, error.message); };
}

/** Marks the session completed and asks the server for the mission XP. */
async function completeAndAward(sessionId: string | null): Promise<XpResult | null> {
  if (!sessionId) return null;
  const { error } = await supabase.from('retrieval_sessions').update({ status: 'completed', turns_remaining: 0 }).eq('id', sessionId);
  if (error) {
    console.error('Error completing session:', error.message);
    return null;
  }
  return awardXp('mission', sessionId);
}

function TurnMeter({ used }: { used: number }) {
  const shown = Math.min(used + 1, MISSION_TURNS);
  return (
    <div className="flex items-center gap-2">
      <span className="font-pixel text-xs whitespace-nowrap">TURN {shown} / {MISSION_TURNS}</span>
      <span role="img" aria-label={`Turn ${shown} of ${MISSION_TURNS}`} className="hidden gap-1 sm:flex">
        {Array.from({ length: MISSION_TURNS }, (_, i) => (
          <i key={i} className={cx('block h-3.5 w-3.5 rounded-[3px] border-2 border-ink', i < used ? 'bg-ink' : 'bg-card')} />
        ))}
      </span>
    </div>
  );
}

function TaskCard({ record, onPick, className }: { record: MissionRecord; onPick: (s: string) => void; className?: string }) {
  return (
    <Card className={cx('space-y-3 p-4', className)}>
      <h2 className="font-pixel text-xs">YOUR TASK</h2>
      <p className="font-medium">{record.scenario.task ?? record.scenario.description}</p>
      {record.suggestions.length > 0 && (
        <>
          <h2 className="pt-1 font-pixel text-xs">SUGGESTED REPLIES</h2>
          <div className="flex flex-col gap-2">
            {record.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onPick(s)}
                className={buttonClasses('secondary', 'sm', 'h-auto min-h-11 justify-start py-2 text-left font-medium normal-case')}
              >
                {s}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted">Tap one to put it in your reply. They come with each answer, so they cost nothing extra.</p>
        </>
      )}
    </Card>
  );
}

export default function MissionChat({ stats, onXp }: { stats: MissionStats; onXp: (r: XpResult | null) => void }) {
  const { missionId = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();

  const [record, setRecord] = useState<MissionRecord | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AiError | null>(null);
  const [mood, setMood] = useState<PolyMood>('idle');
  const [panelOpen, setPanelOpen] = useState(false);
  const [retryingXp, setRetryingXp] = useState(false);

  const recordRef = useRef<MissionRecord | null>(null);
  const lock = useRef(false);
  const opening = useRef<string | null>(null);
  const current = useRef(missionId);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  current.current = missionId;

  const save = (r: MissionRecord) => {
    recordRef.current = r;
    setRecord(r);
    writeMission(sessionStore(), r);
  };

  // Open: resume this mission, confirm replacing another one, or start a new one.
  useEffect(() => {
    if (opening.current === missionId) return;
    opening.current = missionId;
    const still = () => current.current === missionId;
    setRecord(null);
    recordRef.current = null;
    setError(null);
    setMood('idle');
    setPanelOpen(false);

    (async () => {
      const store = sessionStore();
      const saved = readMission(store);
      if (saved && saved.scenario.id === missionId) {
        recordRef.current = saved;
        setRecord(saved);
        return;
      }
      const leave = (msg: string, kind: 'info' | 'error') => {
        toast[kind](msg);
        navigate('/missions', { replace: true });
      };
      let scenario;
      try {
        scenario = await findScenario(missionId);
      } catch {
        if (still()) leave(START_FAILED, 'error');
        return;
      }
      if (!still()) return;
      if (!scenario) return leave(GONE_MESSAGE, 'info');
      if (saved && saved.status === 'active') {
        const ok = await confirm({
          title: 'Start a new mission?',
          message: `You have an unfinished mission: ${saved.scenario.title}. Start this one instead?`,
          confirmLabel: 'Start new',
          cancelLabel: 'Keep current',
        });
        if (!still()) return;
        if (!ok) {
          navigate(`/missions/${saved.scenario.id}`, { replace: true });
          return;
        }
      }
      try {
        const fresh = await startMission(scenario, readFilters(localStore()).language);
        if (still()) save(fresh);
      } catch {
        if (still()) leave(START_FAILED, 'error');
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missionId]);

  useEffect(() => {
    document.title = record ? `${record.scenario.title} · PolyGo` : 'Mission · PolyGo';
  }, [record?.scenario.title]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [record?.turns.length, busy]);

  const finish = async (r: MissionRecord) => {
    const res = await completeAndAward(r.sessionId);
    onXp(res);
    markCompleted(sessionStore(), r.scenario.id);
    save({ ...r, status: 'complete', result: res ? { ...res, leveledUp: res.level > stats.level } : null });
    setMood('celebrate');
  };

  const send = async (retry?: string) => {
    const r = recordRef.current;
    if (!r || r.status !== 'active' || lock.current) return;
    const message = (retry ?? input).trim();
    if (!message) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    setMood('thinking');

    // On a retry the unanswered message is already the last turn.
    const past = retry && r.turns.at(-1)?.role === 'user' ? r.turns.slice(0, -1) : r.turns;
    const history = past.slice(-20).map((t) => ({ role: t.role, content: t.content.slice(0, 1000) }));
    let next: MissionRecord = { ...r, pendingMessage: message };
    if (!retry) {
      next = { ...next, turns: [...r.turns, { role: 'user', content: message }] };
      setInput('');
      if (r.sessionId) {
        supabase.from('retrieval_logs').insert([{ session_id: r.sessionId, role: 'user', content: message }]).then(logError('Error saving user log'));
      }
    }
    save(next);

    const isFinal = next.turnsLeft <= 1;
    try {
      const turn = await callAi<Turn>('mission-turn', {
        scenario: r.scenario.title.slice(0, 120),
        level: r.scenario.level,
        language: r.language,
        history,
        message: message.slice(0, 1000),
        finalTurn: isFinal,
      });
      const hints = Array.isArray(turn.hints) ? turn.hints.filter((h) => typeof h === 'string' && h.trim()).slice(0, 4) : [];
      const after: MissionRecord = {
        ...next,
        turns: [...next.turns, { role: 'ai', content: String(turn.reply ?? ''), ...(turn.feedback ? { feedback: String(turn.feedback) } : {}) }],
        turnsLeft: Math.max(0, next.turnsLeft - 1),
        suggestions: isFinal ? [] : hints,
        pendingMessage: null,
      };
      save(after);
      setMood(moodForTurn(turn.xp));
      if (r.sessionId) {
        supabase.from('retrieval_logs').insert([{ session_id: r.sessionId, role: 'ai', content: after.turns.at(-1)!.content }]).then(logError('Error saving AI log'));
        if (!isFinal) {
          supabase.from('retrieval_sessions').update({ turns_remaining: after.turnsLeft }).eq('id', r.sessionId).then(logError('Error updating session'));
        }
      }
      if (isFinal) await finish(after);
    } catch (err) {
      console.error('Mission turn failed:', err);
      setError(err instanceof AiError ? err : new AiError('upstream', 'The AI tutor is busy, please try again.'));
      setMood('gentle');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  const retryXp = async () => {
    const r = recordRef.current;
    if (!r || retryingXp) return;
    setRetryingXp(true);
    const res = await completeAndAward(r.sessionId);
    onXp(res);
    save({ ...r, result: res ? { ...res, leveledUp: res.level > stats.level } : null });
    setRetryingXp(false);
  };

  const backToMissions = () => {
    clearMission(sessionStore());
    navigate('/missions');
  };

  const nextOne = async () => {
    const r = recordRef.current;
    clearMission(sessionStore());
    if (!r) return navigate('/missions');
    try {
      const { data } = await supabase.from('retrieval_scenarios').select('*');
      const db = (data ?? []).map((row) => toScenario(row as Record<string, unknown>)).filter((s) => s !== null);
      const list = filterScenarios(db, readAiScenarios(sessionStore()), readFilters(localStore()));
      const next = nextMission(list, readCompleted(sessionStore()), r.scenario.id);
      navigate(next ? `/missions/${next.id}` : '/missions');
    } catch {
      navigate('/missions');
    }
  };

  const pick = (s: string) => {
    setInput(s);
    setPanelOpen(false);
    boxRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const action = enterAction({
      key: e.key, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey,
      isComposing: e.nativeEvent.isComposing, keyCode: e.keyCode, repeat: e.repeat,
    });
    if (action === 'native') return;
    e.preventDefault();
    if (action === 'send') send();
  };

  if (!record) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center" role="status">
        <Poly level={stats.level} mood="thinking" size={72} className="mx-auto" />
        <p className="mt-4 font-bold">Getting your mission ready…</p>
      </div>
    );
  }

  if (record.status === 'complete') {
    return (
      <MissionComplete
        record={record}
        stats={stats}
        onNext={nextOne}
        onBack={backToMissions}
        onRetryXp={retryXp}
        retrying={retryingXp}
      />
    );
  }

  const used = MISSION_TURNS - record.turnsLeft;
  const line = polyLine(mood, record.turns.length);
  const unanswered = !busy && !error && record.pendingMessage;
  const lang = record.language;

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
      <Card className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
        <Link to="/missions" className={buttonClasses('secondary', 'sm', 'shrink-0')} aria-label="Back to missions">
          ←<span className="hidden sm:inline">&nbsp;Missions</span>
        </Link>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 max-w-full truncate text-lg font-bold sm:text-2xl">{record.scenario.title}</h1>
          <span className="hidden items-center gap-2 sm:flex">
            <Chip variant="level">{record.scenario.level}</Chip>
            <Chip>{lang}</Chip>
          </span>
          <span className="basis-full sm:hidden" />
          <span className="sm:ml-auto"><TurnMeter used={used} /></span>
          <Chip variant="xp">REWARD +50 XP</Chip>
        </div>
        <Poly level={stats.level} mood={mood} size={44} className="shrink-0 sm:hidden" />
      </Card>

      <div className="sm:hidden">
        <div className="rounded-card border-[3px] border-ink bg-win-soft px-3 py-2">
          <p className="font-medium"><span className="font-bold">Poly:</span> {line}</p>
          <button
            type="button"
            aria-expanded={panelOpen}
            aria-controls="mission-panel"
            onClick={() => setPanelOpen((v) => !v)}
            className="mt-1 min-h-11 font-bold underline underline-offset-2"
          >
            Task &amp; suggested replies
          </button>
        </div>
        {panelOpen && <div id="mission-panel" className="mt-3"><TaskCard record={record} onPick={pick} /></div>}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="flex min-w-0 flex-col">
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Conversation"
            className="flex max-h-[60vh] min-h-[320px] flex-col gap-3 overflow-y-auto p-4"
          >
            {record.turns.length === 0 && (
              <div className="m-auto max-w-md space-y-2 text-center">
                <p className="text-muted">{record.scenario.description}</p>
                <p className="text-lg font-bold">You start! Say hello and get going.</p>
              </div>
            )}
            {record.turns.map((t, i) =>
              t.role === 'user' ? (
                <p key={i} className="max-w-[85%] self-end whitespace-pre-wrap break-words rounded-card border-[3px] border-ink bg-sky p-3 text-white">
                  {t.content}
                </p>
              ) : (
                <React.Fragment key={i}>
                  <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-card border-[3px] border-ink bg-paper p-3">
                    <span className="font-bold">Partner:</span> {t.content}
                  </p>
                  {t.feedback && (
                    <p className="max-w-[85%] break-words rounded-card border-2 border-dashed border-ink bg-win-soft p-3">
                      <span className="font-bold">Tip:</span> {t.feedback}
                    </p>
                  )}
                </React.Fragment>
              ),
            )}
            {busy && (
              <p className="flex items-center gap-2 font-medium text-muted">
                <Poly level={stats.level} mood="thinking" size={28} /> Poly is checking your answer…
              </p>
            )}
            {error && error.code === 'quota' && (
              <p role="alert" className="rounded-card border-[3px] border-ink bg-sun p-3 font-bold">{QUOTA_MESSAGE}</p>
            )}
            {error && error.code !== 'quota' && (
              <AiErrorNotice error={error} onRetry={() => send(record.pendingMessage ?? undefined)} />
            )}
            {unanswered && (
              <div role="alert" className="flex flex-wrap items-center gap-3 rounded-card border-[3px] border-ink bg-card p-3">
                <p className="font-bold">Your last message didn't get an answer yet.</p>
                <Button size="sm" onClick={() => send(record.pendingMessage ?? undefined)}>Try again</Button>
              </div>
            )}
          </div>

          <form
            className="space-y-1.5 border-t-[3px] border-ink p-3 sm:p-4"
            onSubmit={(e) => { e.preventDefault(); send(); }}
          >
            <label htmlFor="mission-reply" className="block text-sm font-bold">Your reply ({lang})</label>
            <div className="flex items-end gap-2">
              <textarea
                id="mission-reply"
                ref={boxRef}
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                maxLength={1000}
                aria-describedby="mission-reply-hint"
                className="block min-h-12 w-full min-w-0 resize-y rounded-btn border-[3px] border-ink bg-card px-3 py-2 text-base text-ink"
              />
              <Button type="submit" loading={busy} disabled={!input.trim()} className="shrink-0">Send</Button>
            </div>
            <p id="mission-reply-hint" className="text-sm text-muted">Enter sends · Shift+Enter adds a line</p>
          </form>
        </Card>

        <div className="hidden gap-4 sm:grid sm:grid-cols-2 sm:items-start lg:block lg:space-y-4">
          <Card tone="win" className="flex flex-col items-center gap-3 p-4">
            <p className="w-full rounded-card border-[3px] border-ink bg-card p-3 font-medium">{line}</p>
            <Poly level={stats.level} mood={mood} variant="full" size={130} />
            <Chip variant="level">POLY · LV {stats.level}</Chip>
          </Card>
          <TaskCard record={record} onPick={pick} />
        </div>
      </div>
    </div>
  );
}
