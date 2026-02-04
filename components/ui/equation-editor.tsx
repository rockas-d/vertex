"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { LIMITS } from "@/lib/constants";

export interface EquationEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  error?: string | null;
  isCompiling?: boolean;
  maxLength?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  variables?: string[];
}

export function EquationEditor({
  value,
  onChange,
  onSubmit,
  error,
  isCompiling = false,
  maxLength = LIMITS.EQUATION_MAX_LENGTH,
  placeholder = "Enter equation...",
  disabled = false,
  className,
  variables,
}: EquationEditorProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const charCount = value.length;
  const isNearLimit = charCount >= maxLength * 0.8;
  const isAtLimit = charCount >= maxLength;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit?.();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= maxLength) {
      onChange(newValue);
    }
  };

  return (
    <div className={cn("relative w-full", className)}>
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          aria-label="Mathematical equation input"
          className={cn(
            "w-full resize-none overflow-x-auto whitespace-nowrap rounded-md border px-3 py-2 font-mono text-sm shadow-xs transition-all",
            "bg-[oklch(0.1_0_0)] border-[oklch(0.2_0_0)]",
            "placeholder:text-muted-foreground",
            "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive focus:ring-destructive/50",
            "pr-16"
          )}
          aria-invalid={!!error}
          aria-describedby={error ? "equation-error" : undefined}
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {isCompiling && (
            <span className="text-xs text-muted-foreground animate-pulse">
              ...
            </span>
          )}
          <span
            className={cn(
              "text-xs font-mono tabular-nums",
              isAtLimit && "text-destructive",
              isNearLimit && !isAtLimit && "text-yellow-500",
              !isNearLimit && "text-muted-foreground"
            )}
          >
            {charCount}/{maxLength}
          </span>
        </div>
      </div>

      {variables && variables.length > 0 && (
        <div className="mt-1 text-xs text-muted-foreground">
          Variables: {variables.join(", ")}
        </div>
      )}

      {error && (
        <div
          id="equation-error"
          role="alert"
          className="mt-1 text-xs text-destructive"
        >
          {error}
        </div>
      )}
    </div>
  );
}
