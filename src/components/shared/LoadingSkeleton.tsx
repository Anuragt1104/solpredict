export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-800 bg-gray-900/50 p-5">
      <div className="mb-3 h-4 w-3/4 rounded bg-gray-800" />
      <div className="mb-4 h-3 w-1/2 rounded bg-gray-800" />
      <div className="flex gap-4">
        <div className="h-8 flex-1 rounded bg-gray-800" />
        <div className="h-8 flex-1 rounded bg-gray-800" />
      </div>
    </div>
  );
}

export function MarketGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4 rounded-lg bg-gray-900/50 p-4">
          <div className="h-4 w-1/4 rounded bg-gray-800" />
          <div className="h-4 flex-1 rounded bg-gray-800" />
          <div className="h-4 w-20 rounded bg-gray-800" />
        </div>
      ))}
    </div>
  );
}
