import { type ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

type ColorVariant = 'indigo' | 'green' | 'amber' | 'red' | 'default';

interface StatsCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  trend?: { value: number; label: string };
  color?: ColorVariant;
}

const colorMap: Record<ColorVariant, { icon: string; value: string }> = {
  indigo: { icon: 'bg-indigo-100 text-indigo-600', value: 'text-indigo-600' },
  green: { icon: 'bg-green-100 text-green-600', value: 'text-green-600' },
  amber: { icon: 'bg-amber-100 text-amber-600', value: 'text-amber-600' },
  red: { icon: 'bg-red-100 text-red-600', value: 'text-red-600' },
  default: { icon: 'bg-gray-100 text-gray-600', value: 'text-gray-600' },
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = 'default',
}: StatsCardProps) {
  const colors = colorMap[color];

  const TrendIcon =
    trend === undefined
      ? null
      : trend.value > 0
        ? TrendingUp
        : trend.value < 0
          ? TrendingDown
          : Minus;

  const trendColor =
    trend === undefined
      ? ''
      : trend.value > 0
        ? 'text-green-600'
        : trend.value < 0
          ? 'text-red-600'
          : 'text-gray-500';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100 truncate">
            {value}
          </p>
          {subtitle && (
            <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500 truncate">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            'flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl',
            colors.icon,
          )}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>
      {trend && TrendIcon && (
        <div className={cn('mt-3 flex items-center gap-1 text-xs font-medium', trendColor)}>
          <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {Math.abs(trend.value).toFixed(1)}% {trend.label}
          </span>
        </div>
      )}
    </div>
  );
}
