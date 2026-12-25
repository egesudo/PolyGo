import { Chip } from './Chip';
import { ProgressBar } from './ProgressBar';
import { xpProgress } from './xp';

export function XpBadge({ xp }: { xp: number }) {
  const p = xpProgress(xp);
  return (
    <div className="flex items-center gap-2" title={`${Math.max(0, Math.floor(xp || 0))} XP`}>
      <Chip variant="level">LV {p.level}</Chip>
      <ProgressBar
        className="w-20"
        value={p.intoLevel}
        max={p.perLevel}
        label={`Level ${p.level} progress: ${p.intoLevel} of ${p.perLevel} XP`}
      />
    </div>
  );
}
