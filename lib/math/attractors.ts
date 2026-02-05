export type AttractorType = "lorenz" | "rossler" | "custom";

export interface LorenzParams {
  sigma: number;
  rho: number;
  beta: number;
}

export interface RosslerParams {
  a: number;
  b: number;
  c: number;
}

export interface CustomParams {
  dx: string;
  dy: string;
  dz: string;
}

export interface AttractorParams {
  lorenz: LorenzParams;
  rossler: RosslerParams;
  custom: CustomParams;
}

export type DerivativeFunction = (
  x: number,
  y: number,
  z: number
) => [number, number, number];

export const ATTRACTOR_LIMITS = {
  MAX_POINTS_LIMIT: 100000,
  DEFAULT_MAX_POINTS: 50000,
  DEFAULT_DT: 0.01,
} as const;

export const DEFAULT_LORENZ_PARAMS: LorenzParams = {
  sigma: 10,
  rho: 28,
  beta: 8 / 3,
};

export const DEFAULT_ROSSLER_PARAMS: RosslerParams = {
  a: 0.2,
  b: 0.2,
  c: 5.7,
};

export const DEFAULT_INITIAL_POINTS: Record<AttractorType, [number, number, number]> = {
  lorenz: [0.1, 0, 0],
  rossler: [0.1, 0, 0],
  custom: [0.1, 0, 0],
};

export function rk4Step(
  x: number,
  y: number,
  z: number,
  dt: number,
  derivatives: DerivativeFunction
): [number, number, number] {
  const [dx1, dy1, dz1] = derivatives(x, y, z);
  const [dx2, dy2, dz2] = derivatives(
    x + (dx1 * dt) / 2,
    y + (dy1 * dt) / 2,
    z + (dz1 * dt) / 2
  );
  const [dx3, dy3, dz3] = derivatives(
    x + (dx2 * dt) / 2,
    y + (dy2 * dt) / 2,
    z + (dz2 * dt) / 2
  );
  const [dx4, dy4, dz4] = derivatives(
    x + dx3 * dt,
    y + dy3 * dt,
    z + dz3 * dt
  );

  return [
    x + ((dx1 + 2 * dx2 + 2 * dx3 + dx4) * dt) / 6,
    y + ((dy1 + 2 * dy2 + 2 * dy3 + dy4) * dt) / 6,
    z + ((dz1 + 2 * dz2 + 2 * dz3 + dz4) * dt) / 6,
  ];
}

export function lorenzDerivatives(params: LorenzParams): DerivativeFunction {
  const { sigma, rho, beta } = params;
  return (x: number, y: number, z: number): [number, number, number] => [
    sigma * (y - x),
    x * (rho - z) - y,
    x * y - beta * z,
  ];
}

export function rosslerDerivatives(params: RosslerParams): DerivativeFunction {
  const { a, b, c } = params;
  return (x: number, y: number, z: number): [number, number, number] => [
    -y - z,
    x + a * y,
    b + z * (x - c),
  ];
}
