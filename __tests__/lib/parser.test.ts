import { describe, expect, it } from "vitest";
import { extractExpression } from "@/lib/math/parser";

describe("extractExpression", () => {
  it("pulls the body and variables out of a function definition", () => {
    expect(extractExpression("f(x) = x^2")).toEqual({
      expression: "x^2",
      variables: ["x"],
    });
  });

  it("handles several variables and surrounding whitespace", () => {
    expect(extractExpression("  g(u, v) = sin(u) * cos(v)  ")).toEqual({
      expression: "sin(u) * cos(v)",
      variables: ["u", "v"],
    });
  });

  it("treats an empty parameter list as no variables", () => {
    expect(extractExpression("c() = 42")).toEqual({
      expression: "42",
      variables: [],
    });
  });

  it("returns null when the input is not a function definition", () => {
    expect(extractExpression("x^2 + 1")).toBeNull();
    expect(extractExpression("")).toBeNull();
  });
});
