"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { EquationService, EquationState } from '../math/equation-service';

interface UseEquationOptions {
  variables?: string[];
  initialExpression?: string;
}

interface UseEquationReturn {
  state: EquationState;
  setExpression: (expression: string, immediate?: boolean) => void;
  evaluate: (scope: Record<string, number>) => number;
  isReady: boolean;
}

export function useEquation(options: UseEquationOptions = {}): UseEquationReturn {
  const { variables = ['u', 'v'], initialExpression = '' } = options;

  const serviceRef = useRef<EquationService | null>(null);

  const [state, setState] = useState<EquationState>({
    expression: initialExpression,
    isValid: false,
    isCompiling: false,
    error: null,
    lastValidExpression: '',
  });

  const variablesKey = variables.join(',');
  
  useEffect(() => {
    const service = new EquationService(variables);
    service.setStateChangeCallback(setState);
    serviceRef.current = service;

    if (initialExpression) {
      service.setExpression(initialExpression, true);
    }

    return () => {
      service.dispose();
      serviceRef.current = null;
    };
  }, [variablesKey, initialExpression, variables]);

  const setExpression = useCallback((expression: string, immediate = false) => {
    serviceRef.current?.setExpression(expression, immediate);
  }, []);

  const evaluate = useCallback((scope: Record<string, number>): number => {
    return serviceRef.current?.evaluate(scope) ?? NaN;
  }, []);

  const isReady = state.isValid && !state.isCompiling;

  return {
    state,
    setExpression,
    evaluate,
    isReady,
  };
}
