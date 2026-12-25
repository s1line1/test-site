import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InlineText } from "@/components/InlineText";

describe("InlineText", () => {
  it("renders only backtick code and double-star emphasis", () => {
    render(<p><InlineText text={"Use `turn_lock` and **never** a script."} /></p>);
    expect(screen.getByText("turn_lock").tagName).toBe("CODE");
    expect(screen.getByText("never").tagName).toBe("STRONG");
    expect(screen.getByText(/Use/)).toBeInTheDocument();
  });

  it("leaves unmatched markup literal rather than injecting HTML", () => {
    const { container } = render(<p><InlineText text={"<script>x</script> `open"} /></p>);
    expect(container.querySelector("script")).toBeNull();
    expect(container.textContent).toContain("<script>x</script> `open");
  });
});
