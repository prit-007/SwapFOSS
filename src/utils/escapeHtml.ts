/** Escape HTML special characters so untrusted text can be rendered as text. */
export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Escape text for safe insertion into a CSS string value (e.g. `color: "$color"`). */
export function escapeCssString(unsafe: string): string {
  return unsafe.replace(/[\\"';<>{}]/g, "\\$&").replace(/\s/g, "\\ ");
}
