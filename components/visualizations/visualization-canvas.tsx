"use client";

import React, { Component, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { WebGLFallback } from "./webgl-fallback";
import {
  BaseVisualization,
  BaseVisualizationProps,
} from "./base-visualization";
import { cn } from "@/lib/utils";

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;

  try {
    const canvas = document.createElement("canvas");
    return (
      !!window.WebGLRenderingContext &&
      (canvas.getContext("webgl") !== null ||
        canvas.getContext("webgl2") !== null)
    );
  } catch {
    return false;
  }
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class VisualizationErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error("Visualization error:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="flex flex-col items-center justify-center h-full bg-card text-card-foreground p-8 text-center">
            <div className="text-4xl mb-4">💥</div>
            <h2 className="heading-lg mb-2">Rendering Error</h2>
            <p className="body-md text-muted-foreground max-w-md">
              Something went wrong while rendering the visualization.
            </p>
            {this.state.error && (
              <pre className="mt-4 p-4 bg-muted rounded text-xs text-left overflow-auto max-w-full">
                {this.state.error.message}
              </pre>
            )}
          </div>
        )
      );
    }

    return this.props.children;
  }
}

export interface VisualizationCanvasProps extends BaseVisualizationProps {
  className?: string;
  cameraPosition?: [number, number, number];
  cameraFov?: number;
  onError?: (error: Error) => void;
  errorFallback?: React.ReactNode;
}

export function VisualizationCanvas({
  children,
  className,
  cameraPosition = [0, 0, 4],
  cameraFov = 60,
  onError,
  errorFallback,
  showGrid = true,
  showAxes = false,
  autoRotate = false,
  autoRotateSpeed = 0.5,
  enableZoom = true,
  enablePan = true,
}: VisualizationCanvasProps) {
  const [hasWebGL, setHasWebGL] = useState<boolean | null>(null);

  useEffect(() => {
    setHasWebGL(checkWebGLSupport());
  }, []);

  if (hasWebGL === null) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-background",
          className
        )}
      >
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!hasWebGL) {
    return (
      <div className={cn("bg-background", className)}>
        <WebGLFallback />
      </div>
    );
  }

  return (
    <VisualizationErrorBoundary
      fallback={errorFallback}
      onError={onError ? (error) => onError(error) : undefined}
    >
      <Canvas
        camera={{ position: cameraPosition, fov: cameraFov }}
        className={cn("bg-background", className)}
      >
        <BaseVisualization
          showGrid={showGrid}
          showAxes={showAxes}
          autoRotate={autoRotate}
          autoRotateSpeed={autoRotateSpeed}
          enableZoom={enableZoom}
          enablePan={enablePan}
        >
          {children}
        </BaseVisualization>
      </Canvas>
    </VisualizationErrorBoundary>
  );
}
