"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Slider } from "./slider";
import { Input } from "./input";
import { Label } from "./label";

export interface ParameterSliderProps {
  name: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
}

export function ParameterSlider({
  name,
  value,
  onChange,
  min = 0,
  max = 10,
  step = 0.1,
  disabled = false,
  className,
}: ParameterSliderProps) {
  // While the field is being edited the draft wins; clearing it hands display
  // back to the incoming value, so no effect has to sync the two.
  const [draft, setDraft] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const inputValue = draft ?? value.toFixed(2);

  const handleSliderChange = (values: number[]) => {
    const newValue = values[0];
    setDraft(null);
    onChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDraft(e.target.value);
  };

  const handleInputBlur = () => {
    const parsed = parseFloat(inputValue);
    setDraft(null);
    if (!isNaN(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      onChange(clamped);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleInputBlur();
      inputRef.current?.blur();
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const newValue = Math.min(max, value + step);
      onChange(newValue);
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const newValue = Math.max(min, value - step);
      onChange(newValue);
    }
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between">
        <Label className="text-sm text-muted-foreground">{name}</Label>
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          onKeyDown={handleInputKeyDown}
          disabled={disabled}
          aria-label={`${name} value input`}
          className="h-7 w-20 text-right font-mono text-xs"
        />
      </div>
      <Slider
        value={[value]}
        onValueChange={handleSliderChange}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-label={`${name} slider`}
      />
      <div className="flex justify-between text-xs text-muted-foreground font-mono">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}
