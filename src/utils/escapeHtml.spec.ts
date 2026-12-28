import { describe, it, expect } from "vitest";
import { escapeHtml, escapeCssString } from "@/utils/escapeHtml";

describe("escapeHtml", () => {
  it("escapes HTML special characters", () => {
    expect(escapeHtml("<script>alert(1)</script>")).toBe(
      "&lt;script&gt;alert(1)&lt;/script&gt;",
    );
  });

  it("escapes ampersands and quotes", () => {
    expect(escapeHtml('a&b "c" d\'e')).toBe(
      "a&amp;b &quot;c&quot; d&#039;e",
    );
  });

  it("leaves safe text unchanged", () => {
    expect(escapeHtml("SwapFOSS — FOSS tools")).toBe("SwapFOSS — FOSS tools");
  });

  it("handles empty string", () => {
    expect(escapeHtml("")).toBe("");
  });
});

describe("escapeCssString", () => {
  it("escapes characters that break out of CSS string values", () => {
    expect(escapeCssString(`red; background: url(javascript:alert(1))`)).toBe(
      `red\\;\\ background:\\ url(javascript:alert(1))`,
    );
  });

  it("leaves normal hex colors unchanged", () => {
    expect(escapeCssString("#FF5A5F")).toBe("#FF5A5F");
  });
});
