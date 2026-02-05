"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";

const STORAGE_KEY = "vertex-onboarding-completed";
const TOTAL_STEPS = 5;

interface OnboardingState {
  completed: boolean;
  completedAt: string | null;
}

function getStoredOnboardingState(): OnboardingState | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OnboardingState;
  } catch {
    return null;
  }
}

interface OnboardingContextType {
  isOpen: boolean;
  isLoaded: boolean;
  currentStep: number;
  totalSteps: number;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  completeOnboarding: () => void;
  skipOnboarding: () => void;
  resetOnboarding: () => void;
  closeModal: () => void;
  openModal: () => void;
}

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStepState] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = getStoredOnboardingState();
    /* eslint-disable react-hooks/set-state-in-effect -- Required for hydration initialization */
    if (!stored?.completed) {
      setIsOpen(true);
    }
    setIsLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const completeOnboarding = useCallback(() => {
    const state: OnboardingState = {
      completed: true,
      completedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    setIsOpen(false);
    setCurrentStepState(0);
  }, []);

  const skipOnboarding = useCallback(() => {
    completeOnboarding();
  }, [completeOnboarding]);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setCurrentStepState(0);
    setIsOpen(true);
  }, []);

  const nextStep = useCallback(() => {
    if (currentStep < TOTAL_STEPS - 1) {
      setCurrentStepState((prev) => prev + 1);
    } else {
      completeOnboarding();
    }
  }, [currentStep, completeOnboarding]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStepState((prev) => prev - 1);
    }
  }, [currentStep]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const openModal = useCallback(() => {
    setCurrentStepState(0);
    setIsOpen(true);
  }, []);

  const setCurrentStep = useCallback((step: number) => {
    setCurrentStepState(step);
  }, []);

  const contextValue = useMemo(
    () => ({
      isOpen,
      isLoaded,
      currentStep,
      totalSteps: TOTAL_STEPS,
      setCurrentStep,
      nextStep,
      prevStep,
      completeOnboarding,
      skipOnboarding,
      resetOnboarding,
      closeModal,
      openModal,
    }),
    [
      isOpen,
      isLoaded,
      currentStep,
      setCurrentStep,
      nextStep,
      prevStep,
      completeOnboarding,
      skipOnboarding,
      resetOnboarding,
      closeModal,
      openModal,
    ]
  );

  return (
    <OnboardingContext.Provider value={contextValue}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboarding must be used within OnboardingProvider");
  }
  return context;
}
