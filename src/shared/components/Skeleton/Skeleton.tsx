import { cn } from '@/shared/utils/cn';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div className={cn('animate-pulse rounded-md bg-gray-200', className)} aria-hidden="true" />
  );
}

export function SkeletonCard() {
  return (
    <div
      className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-3"
      aria-hidden="true"
    >
      <div className="flex items-start justify-between">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
      <Skeleton className="h-5 w-36" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="flex gap-2 pt-1">
        <Skeleton className="h-6 w-8 rounded-md" />
        <Skeleton className="h-6 w-8 rounded-md" />
        <Skeleton className="h-6 w-8 rounded-md" />
      </div>
      <div className="flex justify-between items-center pt-2 border-t border-gray-100">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
    </div>
  );
}
