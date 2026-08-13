import { TYPE_COLORS, capitalize } from '@/lib/utils';

interface TypeBadgeProps {
  type: string;
  size?: 'sm' | 'md';
}

export function TypeBadge({ type, size = 'md' }: TypeBadgeProps) {
  const colorClass = TYPE_COLORS[type] || 'bg-gray-400';
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`inline-block rounded-full font-medium text-white ${colorClass} ${sizeClass}`}
    >
      {capitalize(type)}
    </span>
  );
}
