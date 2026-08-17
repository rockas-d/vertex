import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ParameterSlider } from "@/components/ui/parameter-slider";

describe("ParameterSlider", () => {
  it("shows the incoming value formatted to two decimals", () => {
    render(<ParameterSlider name="amplitude" value={1.5} onChange={() => {}} />);

    expect(screen.getByLabelText("amplitude value input")).toHaveValue("1.50");
  });

  it("follows the value prop when no edit is in flight", () => {
    const { rerender } = render(
      <ParameterSlider name="amplitude" value={1} onChange={() => {}} />
    );
    rerender(<ParameterSlider name="amplitude" value={2.25} onChange={() => {}} />);

    expect(screen.getByLabelText("amplitude value input")).toHaveValue("2.25");
  });

  it("clamps a typed value to the allowed range on blur", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ParameterSlider
        name="amplitude"
        value={1}
        min={0}
        max={5}
        onChange={onChange}
      />
    );

    const input = screen.getByLabelText("amplitude value input");
    await user.clear(input);
    await user.type(input, "99");
    await user.tab();

    expect(onChange).toHaveBeenCalledWith(5);
  });

  it("ignores unparseable input and falls back to the value prop", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ParameterSlider name="amplitude" value={3} onChange={onChange} />);

    const input = screen.getByLabelText("amplitude value input");
    await user.clear(input);
    await user.type(input, "abc");
    await user.tab();

    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("3.00");
  });
});
