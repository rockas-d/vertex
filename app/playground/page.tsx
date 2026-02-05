"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout";
import { useAuth } from "@/components/auth";
import { createClient } from "@/lib/supabase/client";
import { OnboardingModal, HelpButton } from "@/components/onboarding";
import { Logo3D } from "@/components/ui/logo-3d";
import { getPresetById } from "@/lib/presets";
import { SecureEquationParser } from "@/lib/math/parser";
import type { Matrix2D, Matrix3D, AttractorType } from "@/components/visualizations";
import {
  ModeSelector,
  SurfacePanel,
  MatrixPanel,
  AttractorPanel,
  ControlsPanel,
  SaveSection,
  SaveDialog,
  ExampleErrorToast,
  VisualizationArea,
  STORAGE_KEY,
  SURFACE_EXAMPLES,
  MATRIX_EXAMPLES,
  ATTRACTOR_EXAMPLES,
  type VisualizationMode,
  type EquationLine,
  type AttractorExample,
} from "@/components/playground";

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

export default function PlaygroundPage() {
  const searchParams = useSearchParams();
  const presetId = searchParams.get("preset");
  const router = useRouter();
  const { user, profile } = useAuth();
  const supabase = createClient();

  const presetState = useMemo(() => {
    if (!presetId) return null;
    const preset = getPresetById(presetId);
    if (!preset) return null;

    if (preset.visualizationType === "matrix-transform" && preset.matrix) {
      return {
        mode: "matrix" as VisualizationMode,
        equation: "",
        matrix: preset.matrix as Matrix2D | Matrix3D,
        matrixDimension: (preset.matrix.length === 3 ? 3 : 2) as 2 | 3,
      };
    }
    if (preset.visualizationType === "strange-attractor") {
      const params = preset.parameters.reduce(
        (acc, p) => ({ ...acc, [p.name]: p.value }),
        {} as Record<string, number>,
      );
      return {
        mode: "attractor" as VisualizationMode,
        equation: "",
        lorenzParams: {
          sigma: params.sigma ?? 10,
          rho: params.rho ?? 28,
          beta: params.beta ?? 2.667,
        },
      };
    }
    if (preset.equation) {
      return {
        mode: "surface" as VisualizationMode,
        equation: preset.equation,
      };
    }
    return null;
  }, [presetId]);

  const [mode, setMode] = useState<VisualizationMode>(presetState?.mode ?? "surface");
  const [equations, setEquations] = useState<EquationLine[]>([
    {
      id: generateId(),
      value: presetState?.equation ?? "",
      error: null,
      isValid: !!presetState?.equation,
      offset: [0, 0, 0],
    },
  ]);
  const [matrix, setMatrix] = useState<Matrix2D | Matrix3D>(
    presetState?.matrix ?? [[1, 0], [0, 1]],
  );
  const [matrixDimension, setMatrixDimension] = useState<2 | 3>(
    presetState?.matrixDimension ?? 2,
  );
  const [attractorType, setAttractorType] = useState<AttractorType>("lorenz");
  const [lorenzParams, setLorenzParams] = useState(
    presetState?.lorenzParams ?? { sigma: 10, rho: 28, beta: 2.667 },
  );
  const [rosslerParams, setRosslerParams] = useState({ a: 0.2, b: 0.2, c: 5.7 });
  const [attractorKey, setAttractorKey] = useState(0);
  const [showTangentPlane, setShowTangentPlane] = useState(false);
  const [tangentPoint, setTangentPoint] = useState<[number, number]>([1, 1]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDraggingPoint, setIsDraggingPoint] = useState(false);
  const [selectedExample, setSelectedExample] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [showExampleError, setShowExampleError] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");
  const [saveVisibility, setSaveVisibility] = useState<"public" | "private">("public");

  useEffect(() => {
    const hydrateFromStorage = () => {
      if (presetId) {
        setIsHydrated(true);
        return;
      }

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.mode) setMode(parsed.mode);
          if (parsed.equations && Array.isArray(parsed.equations)) {
            const restoredEqs = parsed.equations.map(
              (item: { value: string; offset?: [number, number, number] } | string) => {
                const value = typeof item === "string" ? item : item.value;
                const offset: [number, number, number] =
                  typeof item === "object" && item.offset ? item.offset : [0, 0, 0];
                const trimmed = value.trim();
                let isValid = false;
                let error: string | null = null;
                if (trimmed.length > 0) {
                  const parser = new SecureEquationParser();
                  isValid = parser.setExpression(trimmed);
                  if (!isValid) error = parser.getLastError();
                }
                return { id: generateId(), value, error, isValid, offset };
              },
            );
            if (restoredEqs.length > 0) setEquations(restoredEqs);
          } else if (parsed.equation) {
            setEquations([
              { id: generateId(), value: parsed.equation, error: null, isValid: true, offset: [0, 0, 0] },
            ]);
          }
          if (parsed.matrix) setMatrix(parsed.matrix);
          if (parsed.matrixDimension) setMatrixDimension(parsed.matrixDimension);
          if (parsed.attractorType) setAttractorType(parsed.attractorType);
          if (parsed.lorenzParams) setLorenzParams(parsed.lorenzParams);
          if (parsed.rosslerParams) setRosslerParams(parsed.rosslerParams);
          if (parsed.showTangentPlane !== undefined) setShowTangentPlane(parsed.showTangentPlane);
          if (parsed.tangentPoint) setTangentPoint(parsed.tangentPoint);
        }
      } catch {}

      setIsHydrated(true);
    };

    queueMicrotask(hydrateFromStorage);
  }, [presetId]);

  useEffect(() => {
    if (!isHydrated || presetId) return;

    const state = {
      mode,
      equations: equations.map((eq) => ({ value: eq.value, offset: eq.offset })),
      matrix,
      matrixDimension,
      attractorType,
      lorenzParams,
      rosslerParams,
      showTangentPlane,
      tangentPoint,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [isHydrated, presetId, mode, equations, matrix, matrixDimension, attractorType, lorenzParams, rosslerParams, showTangentPlane, tangentPoint]);

  const validEquations = useMemo(
    () => equations.filter((eq) => eq.isValid && eq.value.trim().length > 0),
    [equations],
  );

  const isValidVisualization = useMemo(
    () => (mode === "surface" ? validEquations.length > 0 : true),
    [mode, validEquations],
  );

  const isExampleOrPreset = useMemo(
    () => presetId !== null || selectedExample !== null,
    [presetId, selectedExample],
  );

  const handleModeChange = useCallback((newMode: VisualizationMode) => {
    setMode(newMode);
    setSelectedExample(null);
    setShowTangentPlane(false);
    setEquations((prev) => prev.map((eq) => ({ ...eq, error: null })));
  }, []);

  const handleEquationChange = useCallback((id: string, value: string) => {
    const trimmed = value.trim();
    let isValid = false;
    let error: string | null = null;

    if (trimmed.length > 0) {
      const parser = new SecureEquationParser();
      isValid = parser.setExpression(trimmed);
      if (!isValid) error = parser.getLastError();
    }

    setEquations((prev) => prev.map((eq) => (eq.id === id ? { ...eq, value, isValid, error } : eq)));
    const matchingExample = SURFACE_EXAMPLES.find((ex) => ex.equation === value);
    setSelectedExample(matchingExample?.name ?? null);
  }, []);

  const handleAddEquation = useCallback(() => {
    setEquations((prev) => {
      if (prev.length >= 8) return prev;
      return [...prev, { id: generateId(), value: "", error: null, isValid: false, offset: [0, 0, 0] }];
    });
  }, []);

  const handleRemoveEquation = useCallback((id: string) => {
    setEquations((prev) => (prev.length <= 1 ? prev : prev.filter((eq) => eq.id !== id)));
  }, []);

  const handleSurfacePositionChange = useCallback((id: string, position: [number, number, number]) => {
    setEquations((prev) => prev.map((eq) => (eq.id === id ? { ...eq, offset: position } : eq)));
  }, []);

  const handleSurfaceExampleClick = useCallback((equation: string, name: string) => {
    setEquations([{ id: generateId(), value: equation, error: null, isValid: true, offset: [0, 0, 0] }]);
    setSelectedExample(name);
  }, []);

  const handleMatrixChange = useCallback((row: number, col: number, value: string) => {
    const num = parseFloat(value) || 0;
    setMatrix((prev) => {
      const newMatrix = prev.map((r) => [...r]);
      newMatrix[row][col] = num;
      if (newMatrix.length === 2) {
        const matchingExample = MATRIX_EXAMPLES.find(
          (ex) =>
            ex.matrix[0][0] === newMatrix[0][0] &&
            ex.matrix[0][1] === newMatrix[0][1] &&
            ex.matrix[1][0] === newMatrix[1][0] &&
            ex.matrix[1][1] === newMatrix[1][1],
        );
        setSelectedExample(matchingExample?.name ?? null);
      } else {
        setSelectedExample(null);
      }
      return newMatrix as Matrix2D | Matrix3D;
    });
  }, []);

  const handleDimensionChange = useCallback((dim: 2 | 3) => {
    setMatrixDimension(dim);
    if (dim === 2) {
      setMatrix([[1, 0], [0, 1]]);
      setSelectedExample("Identity");
    } else {
      setMatrix([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
      setSelectedExample(null);
    }
  }, []);

  const handleMatrixExampleClick = useCallback((m: Matrix2D, name: string) => {
    setMatrix(m);
    setMatrixDimension(2);
    setSelectedExample(name);
  }, []);

  const handleAttractorTypeChange = useCallback((type: AttractorType) => {
    setAttractorType(type);
    setAttractorKey((k) => k + 1);
    setSelectedExample(null);
  }, []);

  const handleLorenzChange = useCallback((param: "sigma" | "rho" | "beta", value: number) => {
    setLorenzParams((prev) => {
      const newParams = { ...prev, [param]: value };
      const matchingExample = ATTRACTOR_EXAMPLES.find(
        (ex) => ex.type === "lorenz" && ex.sigma === newParams.sigma && ex.rho === newParams.rho && ex.beta === newParams.beta,
      );
      setSelectedExample(matchingExample?.name ?? null);
      return newParams;
    });
    setAttractorKey((k) => k + 1);
  }, []);

  const handleRosslerChange = useCallback((param: "a" | "b" | "c", value: number) => {
    setRosslerParams((prev) => {
      const newParams = { ...prev, [param]: value };
      const matchingExample = ATTRACTOR_EXAMPLES.find(
        (ex) => ex.type === "rossler" && ex.a === newParams.a && ex.b === newParams.b && ex.c === newParams.c,
      );
      setSelectedExample(matchingExample?.name ?? null);
      return newParams;
    });
    setAttractorKey((k) => k + 1);
  }, []);

  const handleAttractorExampleClick = useCallback((example: AttractorExample) => {
    if (example.type === "lorenz") {
      setAttractorType("lorenz");
      setLorenzParams({ sigma: example.sigma, rho: example.rho, beta: example.beta });
    } else {
      setAttractorType("rossler");
      setRosslerParams({ a: example.a, b: example.b, c: example.c });
    }
    setAttractorKey((k) => k + 1);
    setSelectedExample(example.name);
  }, []);

  const handleSaveClick = useCallback(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (isExampleOrPreset) {
      setShowExampleError(true);
      setTimeout(() => setShowExampleError(false), 3000);
      return;
    }
    if (!isValidVisualization) {
      setSaveMessage("Fix the errors first!");
      setTimeout(() => setSaveMessage(null), 3000);
      return;
    }
    setSaveTitle("");
    setSaveVisibility("public");
    setShowSaveDialog(true);
  }, [user, router, isExampleOrPreset, isValidVisualization]);

  const handleSaveConfirm = useCallback(async () => {
    if (!user || !saveTitle.trim()) return;

    setIsSaving(true);
    setSaveMessage(null);

    let visualizationType: string;
    let equation: string | null = null;
    let parameters: Record<string, number | string | boolean | number[] | number[][]> = {};
    let eqs: string[] = [];
    let positions: [number, number, number][] = [];

    if (mode === "surface") {
      visualizationType = "parametric-surface";
      eqs = validEquations.map((eq) => eq.value);
      positions = validEquations.map((eq) => eq.offset);
      equation = eqs[0] || null;
      parameters = { showTangentPlane, tangentPoint };
    } else if (mode === "matrix") {
      visualizationType = "matrix-transform";
      parameters = { matrix, dimension: matrixDimension };
    } else {
      visualizationType = "strange-attractor";
      parameters = {
        type: attractorType,
        ...(attractorType === "lorenz" ? lorenzParams : rosslerParams),
      };
    }

    try {
      const { data, error: saveError } = await supabase
        .from("visualizations")
        .insert({
          user_id: user.id,
          title: saveTitle.trim(),
          equation,
          equations: eqs,
          positions,
          visualization_type: visualizationType,
          parameters,
          is_public: saveVisibility === "public",
        })
        .select("id")
        .single();

      if (saveError) {
        console.error("Save error:", saveError);
        setSaveMessage("Failed to save. Try again.");
        setTimeout(() => setSaveMessage(null), 3000);
      } else if (data) {
        setShowSaveDialog(false);
        router.push(`/u/${profile?.username}/v/${data.id}`);
      }
    } catch (err) {
      console.error("Save exception:", err);
      setSaveMessage("Failed to save. Try again.");
      setTimeout(() => setSaveMessage(null), 3000);
    }

    setIsSaving(false);
  }, [user, profile, saveTitle, saveVisibility, mode, validEquations, showTangentPlane, tangentPoint, matrix, matrixDimension, attractorType, lorenzParams, rosslerParams, supabase, router]);

  return (
    <>
      <Header />
      <main className="h-screen overflow-hidden">
        <div className="h-full flex flex-col lg:flex-row">
          <div className="w-full lg:w-96 min-h-0 overflow-y-auto lg:overflow-visible border-b lg:border-b-0 lg:border-r border-border bg-background flex flex-col order-2 lg:order-1">
            <div className="h-16 pt-4 flex items-center justify-between px-4 border-b border-border shrink-0">
              <Link href="/" className="flex items-center gap-3">
                <Logo3D size={28} />
                <span className="text-lg font-black tracking-tight">VERTEX</span>
              </Link>
              <div className="lg:hidden">
                <ModeSelector mode={mode} onModeChange={handleModeChange} compact />
              </div>
            </div>

            <div className="hidden lg:block shrink-0">
              <ModeSelector mode={mode} onModeChange={handleModeChange} />
            </div>

            {mode === "surface" && (
              <SurfacePanel
                equations={equations}
                showTangentPlane={showTangentPlane}
                tangentPoint={tangentPoint}
                selectedExample={selectedExample}
                onEquationChange={handleEquationChange}
                onAddEquation={handleAddEquation}
                onRemoveEquation={handleRemoveEquation}
                onToggleTangentPlane={() => setShowTangentPlane(!showTangentPlane)}
                onTangentPointChange={setTangentPoint}
                onExampleClick={handleSurfaceExampleClick}
              />
            )}

            {mode === "matrix" && (
              <MatrixPanel
                matrix={matrix}
                matrixDimension={matrixDimension}
                selectedExample={selectedExample}
                onMatrixChange={handleMatrixChange}
                onDimensionChange={handleDimensionChange}
                onExampleClick={handleMatrixExampleClick}
              />
            )}

            {mode === "attractor" && (
              <AttractorPanel
                attractorType={attractorType}
                lorenzParams={lorenzParams}
                rosslerParams={rosslerParams}
                selectedExample={selectedExample}
                onTypeChange={handleAttractorTypeChange}
                onLorenzChange={handleLorenzChange}
                onRosslerChange={handleRosslerChange}
                onExampleClick={handleAttractorExampleClick}
              />
            )}

            <ControlsPanel />

            <SaveSection
              isSaving={isSaving}
              isValid={isValidVisualization}
              showError={showExampleError}
              message={saveMessage}
              onSaveClick={handleSaveClick}
              showTangentPlane={mode === "surface" ? showTangentPlane : undefined}
              onToggleTangentPlane={mode === "surface" ? () => setShowTangentPlane(!showTangentPlane) : undefined}
            />
          </div>

          <VisualizationArea
            mode={mode}
            validEquations={validEquations}
            showTangentPlane={showTangentPlane}
            tangentPoint={tangentPoint}
            matrix={matrix}
            attractorType={attractorType}
            attractorKey={attractorKey}
            lorenzParams={lorenzParams}
            rosslerParams={rosslerParams}
            isDraggingPoint={isDraggingPoint}
            onSurfacePositionChange={handleSurfacePositionChange}
            onTangentPointChange={setTangentPoint}
            onDragStart={() => setIsDraggingPoint(true)}
            onDragEnd={() => setIsDraggingPoint(false)}
          />
        </div>
      </main>

      <OnboardingModal />
      <HelpButton />

      {showExampleError && <ExampleErrorToast />}

      <SaveDialog
        open={showSaveDialog}
        onOpenChange={setShowSaveDialog}
        title={saveTitle}
        onTitleChange={setSaveTitle}
        visibility={saveVisibility}
        onVisibilityChange={setSaveVisibility}
        isSaving={isSaving}
        onConfirm={handleSaveConfirm}
      />
    </>
  );
}
