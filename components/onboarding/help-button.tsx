"use client";

import { HelpCircle } from "lucide-react";
import { useOnboarding } from "@/lib/providers/onboarding";

export function HelpButton() {
  const { openModal } = useOnboarding();

  return (
    <button
      onClick={openModal}
      className="fixed bottom-6 right-6 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-lg transition-all hover:bg-secondary hover:text-foreground hover:scale-105"
      aria-label="Show help"
      title="Show tutorial"
    >
      <HelpCircle className="h-5 w-5" />
    </button>
  );
}
