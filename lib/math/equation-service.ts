import { SecureEquationParser } from './parser';
import { LIMITS } from '../constants';

export interface EquationState {
  expression: string;
  isValid: boolean;
  isCompiling: boolean;
  error: string | null;
  lastValidExpression: string;
}

export class EquationService {
  private parser: SecureEquationParser;
  private debounceTimeout: ReturnType<typeof setTimeout> | null = null;
  private state: EquationState;
  private onStateChange: ((state: EquationState) => void) | null = null;

  constructor(variables: string[] = ['x', 'y']) {
    this.parser = new SecureEquationParser(variables);
    this.state = {
      expression: '',
      isValid: false,
      isCompiling: false,
      error: null,
      lastValidExpression: '',
    };
  }

  setStateChangeCallback(callback: (state: EquationState) => void): void {
    this.onStateChange = callback;
  }

  private updateState(partial: Partial<EquationState>): void {
    this.state = { ...this.state, ...partial };
    this.onStateChange?.(this.state);
  }

  setExpression(expression: string, immediate = false): void {
    this.updateState({ expression, isCompiling: true });

    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
    }

    if (immediate) {
      this.compileExpression(expression);
      return;
    }

    this.debounceTimeout = setTimeout(() => {
      this.compileExpression(expression);
    }, LIMITS.EQUATION_DEBOUNCE_MS);
  }

  private compileExpression(expression: string): void {
    if (!expression || expression.trim() === '') {
      this.updateState({
        isValid: false,
        isCompiling: false,
        error: 'Expression cannot be empty',
      });
      return;
    }

    const success = this.parser.setExpression(expression);

    if (success) {
      this.updateState({
        isValid: true,
        isCompiling: false,
        error: null,
        lastValidExpression: expression,
      });
    } else {
      this.updateState({
        isValid: false,
        isCompiling: false,
        error: this.parser.getLastError(),
      });
    }
  }

  evaluate(scope: Record<string, number>): number {
    const result = this.parser.evaluate(scope);

    if (!Number.isFinite(result) && result !== Infinity && result !== -Infinity) {
      return NaN;
    }

    return result;
  }

  getState(): EquationState {
    return { ...this.state };
  }

  isReady(): boolean {
    return this.parser.isReady();
  }

  getVariables(): string[] {
    return this.parser.getVariables();
  }

  dispose(): void {
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = null;
    }
    this.onStateChange = null;
  }
}
