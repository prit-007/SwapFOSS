/** Allow-list of URL schemes safe to render in an `href`. */
const SAFE_PROTOCOLS = ["https:", "http:", "mailto:"];

/** Returns true only if `url` uses an allow-listed scheme and is not a script/data URI. */
export function isSafeUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return SAFE_PROTOCOLS.includes(u.protocol);
  } catch {
    return false;
  }
}

/** Returns the URL if safe to render as a link, otherwise undefined. */
export function safeHref(url: string): string | undefined {
  return isSafeUrl(url) ? url : undefined;
}
