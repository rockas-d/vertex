"use client";

import { cn } from "@/lib/utils";

interface WebGLFallbackProps {
  className?: string;
}

export function WebGLFallback({ className }: WebGLFallbackProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center h-full bg-card text-card-foreground p-8 text-center", className)}>
      <div className="text-4xl mb-4">⚠️</div>
      <h2 className="heading-lg mb-2">WebGL Not Available</h2>
      <p className="body-md text-muted-foreground max-w-md">
        Your browser doesn&apos;t support WebGL, which is required for 3D
        visualizations. Please try a modern browser like Chrome, Firefox, or
        Safari.
      </p>
    </div>
  );
}
