export default function Skeleton({ className = 'h-4 w-full' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] ${className}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="card-premium p-6">
      <Skeleton className="mb-3 h-3 w-24" />
      <Skeleton className="h-10 w-20" />
    </div>
  );
}
