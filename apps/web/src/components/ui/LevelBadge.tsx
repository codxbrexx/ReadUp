import type { ReadingLevel } from '@/lib/types';

interface LevelBadgeProps {
  level?: Pick<ReadingLevel, 'name' | 'cefrLevel'> | null;
  label?: string | null;
}

export function LevelBadge({ level, label }: LevelBadgeProps) {
  const text = label || level?.cefrLevel || level?.name || 'Level';

  return (
    <span
      className="px-2 py-1 font-label text-[10px] uppercase tracking-widest whitespace-nowrap"
      style={{
        background: 'rgba(238,194,36,0.08)',
        border: '1px solid rgba(238,194,36,0.18)',
        color: '#eec224',
      }}
    >
      {text}
    </span>
  );
}
