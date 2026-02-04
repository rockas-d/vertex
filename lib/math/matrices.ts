export type Matrix2D = [[number, number], [number, number]];
export type Matrix3D = [
  [number, number, number],
  [number, number, number],
  [number, number, number]
];

export function isMatrix3D(matrix: Matrix2D | Matrix3D): matrix is Matrix3D {
  return matrix.length === 3 && matrix[0].length === 3;
}

export function applyMatrix2D(
  matrix: Matrix2D,
  v: [number, number]
): [number, number] {
  return [
    matrix[0][0] * v[0] + matrix[0][1] * v[1],
    matrix[1][0] * v[0] + matrix[1][1] * v[1],
  ];
}

export function applyMatrix3D(
  matrix: Matrix3D,
  v: [number, number, number]
): [number, number, number] {
  return [
    matrix[0][0] * v[0] + matrix[0][1] * v[1] + matrix[0][2] * v[2],
    matrix[1][0] * v[0] + matrix[1][1] * v[1] + matrix[1][2] * v[2],
    matrix[2][0] * v[0] + matrix[2][1] * v[1] + matrix[2][2] * v[2],
  ];
}
