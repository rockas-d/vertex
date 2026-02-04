import { create, all, MathJsInstance, EvalFunction } from 'mathjs';
import { LIMITS } from '../constants';

const math: MathJsInstance = create(all);

const FORBIDDEN_PATTERNS = [
  /\bimport\s*\(/i,
  /\brequire\s*\(/i,
  /\beval\s*\(/i,
  /\bFunction\s*\(/i,
  /\b__proto__\b/i,
  /\bconstructor\s*\[/i,
];

function containsForbiddenPattern(expression: string): string | null {
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(expression)) {
      return `Expression contains forbidden pattern: ${pattern.source}`;
    }
  }
  return null;
}

export class SecureEquationParser {
  private variables: string[];
  private compiledExpression: EvalFunction | null = null;
  private lastValidExpression: string = '';
  private lastError: string | null = null;

  constructor(variables: string[] = ['x', 'y']) {
    this.variables = variables;
  }

  setExpression(expression: string): boolean {
    if (!expression || expression.trim() === '') {
      this.lastError = 'Expression cannot be empty';
      return false;
    }

    if (expression.length > LIMITS.EQUATION_MAX_LENGTH) {
      this.lastError = `Expression exceeds maximum length of ${LIMITS.EQUATION_MAX_LENGTH} characters`;
      return false;
    }

    const forbidden = containsForbiddenPattern(expression);
    if (forbidden) {
      this.lastError = forbidden;
      return false;
    }

    try {
      const startTime = Date.now();
      this.compiledExpression = math.compile(expression);
      const compileTime = Date.now() - startTime;

      if (compileTime > LIMITS.EQUATION_COMPILE_TIMEOUT_MS) {
        this.lastError = 'Expression compilation timed out';
        this.compiledExpression = null;
        return false;
      }

      this.lastValidExpression = expression;
      this.lastError = null;
      return true;
    } catch (error) {
      this.lastError = error instanceof Error ? error.message : 'Unknown compilation error';
      return false;
    }
  }

  evaluate(scope: Record<string, number>): number {
    if (!this.compiledExpression) {
      return NaN;
    }

    try {
      const result = this.compiledExpression.evaluate(scope);

      if (typeof result !== 'number') {
        return NaN;
      }

      return result;
    } catch {
      return NaN;
    }
  }

  getLastError(): string | null {
    return this.lastError;
  }

  getLastValidExpression(): string {
    return this.lastValidExpression;
  }

  getVariables(): string[] {
    return [...this.variables];
  }

  isReady(): boolean {
    return this.compiledExpression !== null;
  }
}

export const safeCompile = math.compile.bind(math);
export const safeMath = math;
