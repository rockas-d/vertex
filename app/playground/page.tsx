"use client";

import { useState, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout";
import { OnboardingModal, HelpButton } from "@/components/onboarding";
import { EquationEditor } from "@/components/ui/equation-editor";
import { ParameterPanel, Parameter } from "@/components/ui/parameter-panel";
import { Button } from "@/components/ui/button";
import {
  VisualizationCanvas,
  ParametricSurface,
  MatrixTransform,
  StrangeAttractor,
  Matrix2D,
  Matrix3D,
} from "@/components/visualizations";
import { TangentPlane, GradientVector, SurfaceNormal } from "@/components/visualizations/calculus";
import { getPresetById, VisualizationType, Preset, CATEGORY_LABELS } from "@/lib/presets";

const VISUALIZATION_TYPES: { value: VisualizationType; label: string }[] = [
  { value: "parametric-surface", label: "Parametric Surface" },
  { value: "matrix-transform", label: "Matrix Transform" },
  { value: "strange-attractor", label: "Strange Attractor" },
  { value: "tangent-plane", label: "Tangent Plane" },
  { value: "gradient-vector", label: "Gradient Vector" },
  { value: "surface-normal", label: "Surface Normal" },
];

const DEFAULT_EQUATIONS: Record<VisualizationType, string> = {
  "parametric-surface": "sin(u) * cos(v)",
  "matrix-transform": "",
  "strange-attractor": "",
  "tangent-plane": "x*x + y*y",
  "gradient-vector": "x*x + y*y",
  "surface-normal": "sin(x) * cos(y)",
};

const DEFAULT_MATRIX: Matrix2D = [
  [1, 0],
  [0, 1],
];

function getInitialStateFromPreset(presetId: string | null) {
  const preset = presetId ? getPresetById(presetId) : null;
  return {
    visualizationType: preset?.visualizationType || "parametric-surface" as VisualizationType,
    equation: preset?.equation || DEFAULT_EQUATIONS[preset?.visualizationType || "parametric-surface"],
    matrix: (preset?.matrix as Matrix2D | Matrix3D) || DEFAULT_MATRIX,
    attractorType: (preset?.attractorType || "lorenz") as "lorenz" | "rossler",
    parameters: preset?.parameters?.map(p => ({
      name: p.name,
      value: p.value,
      min: p.min,
      max: p.max,
      step: p.step,
    })) || [],
    loadedPreset: preset || null,
  };
}

export default function PlaygroundPage() {
  const searchParams = useSearchParams();
  const presetId = searchParams.get("preset");
  
  const initialState = useMemo(() => getInitialStateFromPreset(presetId), [presetId]);

  const [visualizationType, setVisualizationType] = useState<VisualizationType>(initialState.visualizationType);
  const [equation, setEquation] = useState(initialState.equation);
  const [matrix, setMatrix] = useState<Matrix2D | Matrix3D>(initialState.matrix);
  const [attractorType, setAttractorType] = useState<"lorenz" | "rossler">(initialState.attractorType);
  const [parameters, setParameters] = useState<Parameter[]>(initialState.parameters);
  const [error, setError] = useState<string | null>(null);
  const [loadedPreset, setLoadedPreset] = useState<Preset | null>(initialState.loadedPreset);

  const handleTypeChange = useCallback((type: VisualizationType) => {
    setVisualizationType(type);
    setEquation(DEFAULT_EQUATIONS[type]);
    setError(null);
    setLoadedPreset(null);
    setParameters([]);
    if (type === "matrix-transform") {
      setMatrix(DEFAULT_MATRIX);
    }
  }, []);

  const handleParameterChange = useCallback((name: string, value: number) => {
    setParameters(prev => prev.map(p => 
      p.name === name ? { ...p, value } : p
    ));
  }, []);

  const handleError = useCallback((err: Error) => {
    setError(err.message);
  }, []);

  const cameraPosition = useMemo((): [number, number, number] => {
    if (loadedPreset?.cameraPosition) {
      return loadedPreset.cameraPosition;
    }
    switch (visualizationType) {
      case "strange-attractor":
        return [0, 0, 80];
      case "matrix-transform":
        return [0, 0, 8];
      default:
        return [4, 4, 4];
    }
  }, [visualizationType, loadedPreset]);

  const renderVisualization = () => {
    switch (visualizationType) {
      case "parametric-surface":
        return (
          <ParametricSurface
            equation={equation}
            wireframe
            color="#d4ff00"
            onError={handleError}
          />
        );
      case "matrix-transform":
        return (
          <MatrixTransform
            matrix={matrix}
            showGrid
            animated
          />
        );
      case "strange-attractor":
        return (
          <StrangeAttractor
            type={attractorType}
            color="#d4ff00"
            maxPoints={5000}
            onError={handleError}
          />
        );
      case "tangent-plane":
        return (
          <TangentPlane
            equation={equation}
            point={[0.5, 0.5]}
          />
        );
      case "gradient-vector":
        return (
          <GradientVector
            equation={equation}
            gridCount={5}
          />
        );
      case "surface-normal":
        return (
          <SurfaceNormal
            equation={equation}
            gridCount={5}
          />
        );
      default:
        return null;
    }
  };

  const showEquationEditor = visualizationType !== "matrix-transform" && visualizationType !== "strange-attractor";
  const showAttractorSelector = visualizationType === "strange-attractor";

  return (
    <>
      <Header />
      <main className="h-screen pt-16 overflow-hidden">
        <div className="h-full flex flex-col lg:flex-row">
          <div className="w-full lg:w-96 border-b lg:border-b-0 lg:border-r border-border bg-background/50 backdrop-blur-sm flex flex-col order-2 lg:order-1">
            <div className="p-4 border-b border-border">
              <label className="text-xs text-muted-foreground font-mono mb-2 block">
                Visualization Type
              </label>
              <div className="flex flex-wrap gap-1">
                {VISUALIZATION_TYPES.map(({ value, label }) => (
                  <Button
                    key={value}
                    variant={visualizationType === value ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleTypeChange(value)}
                    className="text-xs"
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {showEquationEditor && (
                <div>
                  <label className="text-xs text-muted-foreground font-mono mb-2 block">
                    Equation
                  </label>
                  <EquationEditor
                    value={equation}
                    onChange={setEquation}
                    error={error}
                    placeholder="Enter equation (e.g., sin(u) * cos(v))"
                    variables={visualizationType === "parametric-surface" ? ["u", "v"] : ["x", "y"]}
                  />
                </div>
              )}

              {showAttractorSelector && (
                <div>
                  <label className="text-xs text-muted-foreground font-mono mb-2 block">
                    Attractor Type
                  </label>
                  <div className="flex gap-2">
                    <Button
                      variant={attractorType === "lorenz" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAttractorType("lorenz")}
                    >
                      Lorenz
                    </Button>
                    <Button
                      variant={attractorType === "rossler" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAttractorType("rossler")}
                    >
                      Rössler
                    </Button>
                  </div>
                </div>
              )}

              {parameters.length > 0 && (
                <ParameterPanel
                  parameters={parameters}
                  onChange={handleParameterChange}
                  title="Parameters"
                />
              )}

              {loadedPreset && (
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground font-mono mb-2">About</p>
                  <p className="text-sm text-foreground/80">{loadedPreset.description}</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-border">
              <p className="text-xs text-muted-foreground font-mono mb-2">Controls</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span><kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Scroll</kbd> Zoom</span>
                <span><kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Left Click</kbd> Rotate</span>
                <span><kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Right Click</kbd> Pan</span>
              </div>
            </div>
          </div>

          <div className="flex-1 relative min-h-[50vh] lg:min-h-0 order-1 lg:order-2">
            <VisualizationCanvas
              className="w-full h-full"
              cameraPosition={cameraPosition}
              showGrid
              autoRotate={false}
              enableZoom
              enablePan
              onError={handleError}
            >
              {renderVisualization()}
            </VisualizationCanvas>

            {loadedPreset && (
              <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm rounded-lg px-4 py-2 border border-border">
                <p className="text-xs text-primary font-mono mb-1">
                  {CATEGORY_LABELS[loadedPreset.category]}
                </p>
                <p className="text-sm font-medium">{loadedPreset.name}</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <OnboardingModal />
      <HelpButton />
    </>
  );
}
