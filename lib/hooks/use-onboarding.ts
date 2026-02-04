"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "vertex-onboarding-completed";
const TOTAL_STEPS = 5;

interface OnboardingState {
  completed: boolean;
  completedAt: string | null;
}

export function useOnboarding() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const state: OnboardingState = JSON.parse(stored);
        if (!state.completed) {
          setIsOpen(true);
        }
      } catch {
        setIsOpen(true);
      }
    } else {
      setIsOpen(true);
    }
    setIsLoaded(true);
  }, []);

  const completeOnboarding = useCallback(() => {
    const state: OnboardingState = {
      completed: true,
      completedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    setIsOpen(false);
    setCurrentStep(0);
  }, []);

  const skipOnboarding = useCallback(() => {
    completeOnboarding();
  }, [completeOnboarding]);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setCurrentStep(0);
    setIsOpen(true);
  }, []);

  const nextStep = useCallback(() => {
    if (currentStep < TOTAL_STEPS - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      completeOnboarding();
    }
  }, [currentStep, completeOnboarding]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const openModal = useCallback(() => {
    setCurrentStep(0);
    setIsOpen(true);
  }, []);

  return {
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
  };
}
