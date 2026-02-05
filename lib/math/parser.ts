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

interface ParsedExpression {
  variables: string[];
  expression: string;
  functionName: string | null;
}

export function extractExpression(input: string): { expression: string; variables: string[] } | null {
  const trimmed = input.trim();
  const funcMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*=\s*(.+)$/);
  if (funcMatch) {
    const variables = funcMatch[2].split(',').map(v => v.trim()).filter(v => v.length > 0);
    return { expression: funcMatch[3], variables };
  }
  return null;
}

export class SecureEquationParser {
  private variables: string[];
  private compiledExpression: EvalFunction | null = null;
  private lastValidExpression: string = '';
  private lastError: string | null = null;
  private detectedVariables: string[] = [];

  constructor(defaultVariables: string[] = ['x', 'y']) {
    this.variables = defaultVariables;
  }

  private parseDeclaration(expression: string): ParsedExpression {
    const trimmed = expression.trim();
    
    // Match: f(x,y,z) = expression
    const funcMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*=\s*(.+)$/);
    if (funcMatch) {
      const functionName = funcMatch[1];
      const varList = funcMatch[2];
      const expr = funcMatch[3];
      const variables = varList.split(',').map(v => v.trim()).filter(v => v.length > 0);
      return { variables, expression: expr, functionName };
    }
    
    // Match: z = expression (single variable assignment)
    const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
    if (assignMatch) {
      return { variables: this.variables, expression: assignMatch[2], functionName: null };
    }
    
    // Raw expression - use default variables
    return { variables: this.variables, expression: trimmed, functionName: null };
  }

  private normalizeExpression(expression: string): string {
    let normalized = expression;
    
    // Implicit multiplication (careful not to break function calls)
    normalized = normalized.replace(/(\d)([a-zA-Z])/g, '$1*$2');     // 2x → 2*x
    normalized = normalized.replace(/(\d)(\()/g, '$1*(');            // 2( → 2*(
    normalized = normalized.replace(/\)(\()/g, ')*(');               // )( → )*(
    normalized = normalized.replace(/\)(\d)/g, ')*$1');              // )2 → )*2
    
    return normalized;
  }

  setExpression(expression: string): boolean {
    if (!expression || expression.trim() === '') {
      this.lastError = null;
      this.compiledExpression = null;
      this.detectedVariables = [];
      return false;
    }

    if (expression.length > LIMITS.EQUATION_MAX_LENGTH) {
      this.lastError = `Equation is too long (max ${LIMITS.EQUATION_MAX_LENGTH} characters)`;
      return false;
    }

    const forbidden = containsForbiddenPattern(expression);
    if (forbidden) {
      this.lastError = 'This expression contains invalid syntax';
      return false;
    }

    const trimmed = expression.trim();
    const hasFunctionDeclaration = /^[a-zA-Z_]\w*\s*\([^)]+\)\s*=/.test(trimmed);
    
    if (!hasFunctionDeclaration) {
      this.lastError = 'Define your function first, e.g. f(x, y) = x^2 + y^2';
      this.compiledExpression = null;
      this.detectedVariables = [];
      return false;
    }

    try {
      const parsed = this.parseDeclaration(expression);
      
      if (parsed.variables.length < 2) {
        this.lastError = 'Function needs at least 2 variables, e.g. f(x, y) = ...';
        this.compiledExpression = null;
        return false;
      }
      
      if (!parsed.expression || parsed.expression.trim() === '') {
        this.lastError = 'Add an expression after the equals sign';
        this.compiledExpression = null;
        return false;
      }
      
      this.detectedVariables = parsed.variables;
      
      const normalized = this.normalizeExpression(parsed.expression);
      const startTime = Date.now();
      this.compiledExpression = math.compile(normalized);
      const compileTime = Date.now() - startTime;

      if (compileTime > LIMITS.EQUATION_COMPILE_TIMEOUT_MS) {
        this.lastError = 'Expression is too complex to process';
        this.compiledExpression = null;
        return false;
      }

      this.lastValidExpression = expression;
      this.lastError = null;
      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg.includes('Unexpected end of expression')) {
        this.lastError = 'Expression is incomplete';
      } else if (msg.includes('Undefined symbol')) {
        const match = msg.match(/Undefined symbol (\w+)/);
        this.lastError = match ? `Unknown variable or function: ${match[1]}` : 'Unknown variable in expression';
      } else if (msg.includes('Unexpected operator')) {
        this.lastError = 'Check your operators (* / + - ^)';
      } else {
        this.lastError = 'Invalid expression syntax';
      }
      this.compiledExpression = null;
      return false;
    }
  }

  getDetectedVariables(): string[] {
    return [...this.detectedVariables];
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
