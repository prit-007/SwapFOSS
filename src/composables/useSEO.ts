const BASE = "https://prit-007.github.io/SwapFOSS";
const DEFAULT_IMAGE = `${BASE}/assets/og-image.png`;
const DEFAULT_TITLE =
  "SwapFOSS — free, open-source alternatives to the apps you use";
const DEFAULT_DESCRIPTION =
  "A growing collection of free, open-source alternatives to the apps everyone already uses — one swap at a time.";

/** Set (or create-and-set) a single meta tag, identified by `attr`=`name`. */
function setMeta(name: string, value: string, attr: "name" | "property" = "name") {
  let el = document.querySelector<HTMLElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

/** Apply page-level SEO meta tags (title, description, Open Graph, Twitter card). */
export function useSEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  url = `${BASE}/`,
  image = DEFAULT_IMAGE,
  type = "website",
}: {
  title?: string;
  description?: string;
  url?: string;
  image?: string;
  type?: "website" | "article";
} = {}) {
  document.title = title;

  setMeta("description", description);
  setMeta("robots", "index, follow");

  setMeta("og:type", type, "property");
  setMeta("og:site_name", "SwapFOSS", "property");
  setMeta("og:title", title, "property");
  setMeta("og:description", description, "property");
  setMeta("og:url", url, "property");
  setMeta("og:image", image, "property");
  setMeta("og:image:width", "1200", "property");
  setMeta("og:image:height", "630", "property");
  setMeta("og:image:alt", title, "property");

  setMeta("twitter:card", "summary_large_image");
  setMeta("twitter:title", title);
  setMeta("twitter:description", description);
  setMeta("twitter:image", image);
}

/** Convenience: build a tool-detail SEO config from a Tool record. */
export function toolSEO(tool: {
  name: string;
  insteadOf: string;
  hook: string;
  details?: string;
  link: string;
  logo?: string;
  screenshot?: string;
  id: string;
}) {
  const title = `${tool.name} — open-source alternative to ${tool.insteadOf} | SwapFOSS`;
  const description = tool.details || tool.hook;
  const url = `${BASE}/tool/${tool.id}`;
  const image = tool.screenshot || tool.logo || DEFAULT_IMAGE;
  return { title, description, url, image };
}
