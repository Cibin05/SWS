export const LoadingSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <div className="space-y-3 p-4">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4">
        <div className="h-10 w-10 animate-pulse rounded-xl bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/4 animate-pulse rounded bg-muted/70" />
        </div>
        <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
      </div>
    ))}
  </div>
);
