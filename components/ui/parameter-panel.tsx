"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ParameterSlider } from "./parameter-slider";
import { LIMITS } from "@/lib/constants";

export interface Parameter {
  name: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
}

export interface ParameterPanelProps {
  parameters: Parameter[];
  onChange: (name: string, value: number) => void;
  disabled?: boolean;
  className?: string;
  title?: string;
}

export function ParameterPanel({
  parameters,
  onChange,
  disabled = false,
  className,
  title = "Parameters",
}: ParameterPanelProps) {
  const visibleParameters = parameters.slice(0, LIMITS.PARAMETER_SLIDERS_MAX);
  const hasOverflow = parameters.length > LIMITS.PARAMETER_SLIDERS_MAX;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {title && (
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">{title}</h3>
          {hasOverflow && (
            <span className="text-xs text-muted-foreground">
              Showing {LIMITS.PARAMETER_SLIDERS_MAX} of {parameters.length}
            </span>
          )}
        </div>
      )}

      {visibleParameters.length === 0 ? (
        <p className="text-sm text-muted-foreground">No parameters defined</p>
      ) : (
        <div className="flex flex-col gap-4">
          {visibleParameters.map((param) => (
            <ParameterSlider
              key={param.name}
              name={param.name}
              value={param.value}
              onChange={(value) => onChange(param.name, value)}
              min={param.min}
              max={param.max}
              step={param.step}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </div>
  );
}
