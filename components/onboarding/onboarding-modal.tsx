"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  PenLine,
  SlidersHorizontal,
  LayoutGrid,
  Save,
} from "lucide-react";
import { useOnboarding } from "@/lib/hooks/use-onboarding";

interface StepContent {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const steps: StepContent[] = [
  {
    icon: <Sparkles className="h-8 w-8" />,
    title: "Welcome to Vertex",
    description:
      "Explore mathematics visually. Watch equations come alive as 3D surfaces, strange attractors, and matrix transformations.",
  },
  {
    icon: <PenLine className="h-8 w-8" />,
    title: "Write Equations",
    description:
      "Type mathematical expressions like sin(u) * cos(v) and see them rendered instantly. Use standard math notation with variables u and v.",
  },
  {
    icon: <SlidersHorizontal className="h-8 w-8" />,
    title: "Adjust Parameters",
    description:
      "Use sliders to tweak parameters in real-time. Watch how changing values transforms the visualization before your eyes.",
  },
  {
    icon: <LayoutGrid className="h-8 w-8" />,
    title: "Explore Presets",
    description:
      "Browse our collection of curated visualizations. From Lorenz attractors to Möbius strips, discover the beauty of mathematics.",
  },
  {
    icon: <Save className="h-8 w-8" />,
    title: "Save & Share",
    description:
      "Sign in to save your creations and share them with others. Your visualizations get a unique URL you can share anywhere.",
  },
];

export function OnboardingModal() {
  const {
    isOpen,
    isLoaded,
    currentStep,
    totalSteps,
    nextStep,
    prevStep,
    skipOnboarding,
    closeModal,
  } = useOnboarding();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (e.key === "Escape") {
        skipOnboarding();
      } else if (e.key === "ArrowRight" || e.key === "Enter") {
        nextStep();
      } else if (e.key === "ArrowLeft") {
        prevStep();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, nextStep, prevStep, skipOnboarding]);

  if (!isLoaded) return null;

  const step = steps[currentStep];
  const isLastStep = currentStep === totalSteps - 1;
  const isFirstStep = currentStep === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={skipOnboarding}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl"
          >
            <button
              onClick={skipOnboarding}
              className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="Close onboarding"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-6 flex justify-center gap-2">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => {}}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === currentStep
                      ? "w-8 bg-primary"
                      : i < currentStep
                        ? "w-2 bg-primary/50"
                        : "w-2 bg-border"
                  }`}
                  aria-label={`Step ${i + 1}`}
                />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="text-center"
              >
                <div className="mb-4 flex justify-center">
                  <div className="rounded-full bg-primary/10 p-4 text-primary">
                    {step.icon}
                  </div>
                </div>

                <h2 className="mb-3 text-xl font-semibold text-foreground">
                  {step.title}
                </h2>

                <p className="mb-8 text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between">
              <button
                onClick={prevStep}
                disabled={isFirstStep}
                className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm transition-colors ${
                  isFirstStep
                    ? "cursor-not-allowed text-muted-foreground/50"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>

              <button
                onClick={skipOnboarding}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Skip
              </button>

              <button
                onClick={nextStep}
                className="flex items-center gap-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {isLastStep ? (
                  "Get Started"
                ) : (
                  <>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
