import { type ReactNode } from 'react';
import { PackageOpen } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center text-center py-16 px-4', className)}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mb-4">
        {icon ?? <PackageOpen className="h-8 w-8 text-gray-400" aria-hidden="true" />}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 max-w-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}
