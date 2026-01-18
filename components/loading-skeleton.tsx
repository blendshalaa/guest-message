export function MessageCardSkeleton() {
  return (
    <div className="border rounded-lg p-6 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-6 bg-muted rounded w-1/3"></div>
        <div className="h-6 bg-muted rounded w-20"></div>
      </div>
      <div className="h-20 bg-muted rounded"></div>
      <div className="h-24 bg-muted rounded"></div>
      <div className="flex gap-2">
        <div className="h-9 bg-muted rounded w-32"></div>
        <div className="h-9 bg-muted rounded w-24"></div>
      </div>
    </div>
  );
}

export function StatsCardSkeleton() {
  return (
    <div className="border rounded-lg p-6 animate-pulse">
      <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
      <div className="h-8 bg-muted rounded w-1/3"></div>
    </div>
  );
}
