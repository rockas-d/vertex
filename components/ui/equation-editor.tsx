"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface EquationEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  error?: string | null;
  isCompiling?: boolean;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  showVariables?: boolean;
  variables?: string[];
}

export function EquationEditor({
  value,
  onChange,
  onSubmit,
  error,
  isCompiling = false,
  placeholder = "f(x, y) = ...",
  disabled = false,
  className,
  showVariables = false,
  variables,
}: EquationEditorProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit?.();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    let newValue = e.target.value;
    newValue = newValue.replace(/×/g, "*");
    newValue = newValue.replace(/÷/g, "/");
    newValue = newValue.replace(/−/g, "-");
    onChange(newValue);
  };

  return (
    <div className={cn("relative w-full", className)}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={2}
        aria-label="Mathematical equation input"
        className={cn(
          "w-full h-16 resize-none overflow-x-auto rounded-md border px-3 font-mono text-sm transition-all flex items-center",
          "bg-muted/50 border-border",
          "placeholder:text-muted-foreground/50",
          "focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary focus:bg-background",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "pt-5",
          error && "border-destructive focus:ring-destructive/50"
        )}
        aria-invalid={!!error}
        aria-describedby={error ? "equation-error" : undefined}
      />

      {isCompiling && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <span className="text-xs text-muted-foreground animate-pulse">...</span>
        </div>
      )}

      {showVariables && variables && variables.length > 0 && (
        <div className="mt-2 text-xs text-muted-foreground">
          Variables: {variables.join(", ")}
        </div>
      )}

      {error && (
        <div
          id="equation-error"
          role="alert"
          className="mt-2 text-xs text-destructive"
        >
          {error}
        </div>
      )}
    </div>
  );
}
