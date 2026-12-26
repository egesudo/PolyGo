import { Button, Card, Poly, ProgressBar, polySkin, xpProgress } from '../../ui';
import { MISSION_TURNS, type MissionRecord } from '../../missions/store';

interface Props {
  record: MissionRecord;
  stats: { xp: number; level: number; streak: number };
  onNext: () => void;
  onBack: () => void;
  onRetryXp: () => void;
  retrying?: boolean;
}

/** The end of a mission: server XP, level progress, level-up band and what to do next. */
export default function MissionComplete({ record, stats, onNext, onBack, onRetryXp, retrying = false }: Props) {
  const result = record.result;
  const xp = result?.xp ?? stats.xp;
  const level = result?.level ?? stats.level;
  const progress = xpProgress(xp);
  const away = progress.perLevel - progress.intoLevel;
  const newSkin = result?.leveledUp && polySkin(level) !== polySkin(level - 1) ? polySkin(level) : null;

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <Card className="flex flex-col items-center gap-4 p-6 text-center">
        <Poly level={level} mood="celebrate" variant="full" size={150} />
        <h1 className="font-pixel text-sm">MISSION COMPLETE</h1>
        <p className="w-full truncate font-bold" title={record.scenario.title}>{record.scenario.title}</p>

        {result && result.awarded > 0 && <p className="text-5xl font-bold">+{result.awarded} XP</p>}
        {result && result.awarded <= 0 && (
          <p className="text-lg font-bold">Daily XP limit reached. Your progress still counts.</p>
        )}
        {!result && (
          <div role="alert" className="space-y-3">
            <p className="text-lg font-bold">We couldn't add your XP. Check your connection.</p>
            <Button variant="secondary" loading={retrying} onClick={onRetryXp}>Try again</Button>
          </div>
        )}

        {result?.leveledUp && (
          <p className="w-full rounded-card border-[3px] border-ink bg-sun p-3 font-bold" role="status">
            LEVEL UP! Poly is now level {level}{newSkin ? ` and turned ${newSkin}!` : ''}
          </p>
        )}

        <p className="font-medium">
          {MISSION_TURNS} turns done. Poly is {away} XP away from level {progress.level + 1}.
        </p>
        <ProgressBar value={progress.intoLevel} max={progress.perLevel} label={`Level ${progress.level} progress`} />

        <Button className="w-full" onClick={onNext}>Next mission →</Button>
        <Button className="w-full" variant="secondary" onClick={onBack}>Back to missions</Button>
      </Card>
    </div>
  );
}
