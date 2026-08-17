import { describe, expect, it } from "vitest";
import {
  applyMatrix2D,
  applyMatrix3D,
  isMatrix3D,
  type Matrix2D,
  type Matrix3D,
} from "@/lib/math/matrices";

const identity2D: Matrix2D = [
  [1, 0],
  [0, 1],
];

const rotate90: Matrix2D = [
  [0, -1],
  [1, 0],
];

const scale3D: Matrix3D = [
  [2, 0, 0],
  [0, 3, 0],
  [0, 0, 4],
];

describe("isMatrix3D", () => {
  it("distinguishes 3x3 from 2x2", () => {
    expect(isMatrix3D(scale3D)).toBe(true);
    expect(isMatrix3D(identity2D)).toBe(false);
  });
});

describe("applyMatrix2D", () => {
  it("leaves vectors untouched under the identity", () => {
    expect(applyMatrix2D(identity2D, [3, -7])).toEqual([3, -7]);
  });

  it("rotates a quarter turn counter-clockwise", () => {
    expect(applyMatrix2D(rotate90, [1, 0])).toEqual([0, 1]);
    expect(applyMatrix2D(rotate90, [0, 1])).toEqual([-1, 0]);
  });
});

describe("applyMatrix3D", () => {
  it("scales each axis independently", () => {
    expect(applyMatrix3D(scale3D, [1, 1, 1])).toEqual([2, 3, 4]);
  });

  it("sums contributions across a row", () => {
    const shear: Matrix3D = [
      [1, 1, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
    expect(applyMatrix3D(shear, [1, 2, 3])).toEqual([3, 2, 3]);
  });
});
