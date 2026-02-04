export default function PlaygroundLoading() {
  return (
    <div className="min-h-screen pt-16 flex items-center justify-center bg-background">
      <div className="text-center">
        <div className="animate-spin h-12 w-12 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-muted-foreground">Loading playground...</p>
      </div>
    </div>
  );
}
