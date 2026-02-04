export default function ExploreLoading() {
  return (
    <div className="min-h-screen pt-16 bg-background">
      <div className="container-full section-padding">
        <div className="animate-pulse">
          <div className="h-12 bg-muted rounded w-1/3 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
