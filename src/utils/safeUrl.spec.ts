import { describe, it, expect } from "vitest";
import { isSafeUrl, safeHref } from "@/utils/safeUrl";

describe("isSafeUrl", () => {
  it.each([
    "https://example.com",
    "http://localhost:5173",
    "mailto:hello@example.com",
  ])("allows %s", (url) => {
    expect(isSafeUrl(url)).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "",
    "not-a-url",
  ])("rejects %s", (url) => {
    expect(isSafeUrl(url)).toBe(false);
  });
});

describe("safeHref", () => {
  it("returns the url when safe", () => {
    expect(safeHref("https://example.com")).toBe("https://example.com");
  });

  it("returns undefined when unsafe", () => {
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
  });
});
