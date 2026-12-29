import type { Category, Post, Tool } from "@/types";
import { type CardStyle, type Preset, PRESETS } from "./presets";
import { iconSvg } from "./icon";
import { escapeHtml } from "@/utils/escapeHtml";

/** The fixed body slides of a deep-dive carousel (between intro and outro). */
export const DEEP_PARTS = ["hero", "features", "benefits", "setup"] as const;
export type DeepPart = (typeof DEEP_PARTS)[number];

export type PostSlide =
  | { type: "intro" }
  | { type: "tool"; tool: string }
  | { type: "deep"; part: DeepPart; tool: string }
  | { type: "outro" };

export function isDeepDive(post: Post): boolean {
  return post.format === "deep-dive";
}

/** Ordered slide descriptors for a post: intro → content → outro. */
export function buildSlides(post: Post): PostSlide[] {
  if (isDeepDive(post)) {
    const tool = post.tools[0];
    return [
      { type: "intro" },
      ...DEEP_PARTS.map((part): PostSlide => ({ type: "deep", part, tool })),
      { type: "outro" },
    ];
  }
  return [
    { type: "intro" },
    ...post.tools.map((id): PostSlide => ({ type: "tool", tool: id })),
    { type: "outro" },
  ];
}

export function slideFilename(slide: PostSlide, index: number, total: number): string {
  const n = String(index).padStart(2, "0");
  void total;
  if (slide.type === "intro") return `${n}-intro.png`;
  if (slide.type === "outro") return `${n}-outro.png`;
  if (slide.type === "deep") return `${n}-${slide.tool}-${slide.part}.png`;
  return `${n}-${slide.tool}.png`;
}

function host(link: string): string {
  return (link || "").replace(/^https?:\/\//, "");
}

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: "Easy setup",
  medium: "Medium setup",
  hard: "Advanced setup",
};

function kickerFor(part: DeepPart): string {
  return { hero: "Deep dive", features: "Features", benefits: "Benefits", setup: "Setup" }[part];
}

function deepBodyHTML(part: DeepPart, tool: Tool): string {
  const name = tool.name;
  if (part === "hero") {
    const hasLogo = !!tool.logo;
    const hasScreenshot = !!tool.screenshot;
    const isPortrait = tool.screenshotType === "portrait";
    return `
      <div class="deep-hero-head">
        ${hasLogo ? `<img class="deep-hero-logo" src="${tool.logo}" alt="${escapeHtml(name)} logo" />` : ""}
        <div class="deep-hero-text">
          <span class="deep-hero-name">${escapeHtml(name)}</span>
          <span class="deep-hero-swap"><span class="strike">${escapeHtml(tool.insteadOf)}</span> ${iconSvg("arrow-right-01", { size: 16 })} ${escapeHtml(name)}</span>
        </div>
      </div>
      <p class="deep-hero-hook">${escapeHtml(tool.hook)}</p>
      <div class="device-frame ${isPortrait ? "portrait" : "landscape"}">
        <div class="chrome-bar"><span></span><span></span><span></span></div>
        <div class="screenshot-area ${hasScreenshot ? "" : "no-screenshot"}">
          ${hasScreenshot ? `<img src="${tool.screenshot}" alt="${escapeHtml(name)} screenshot" />` : escapeHtml(name)}
        </div>
      </div>
    `;
  }
  if (part === "features") {
    const bullets = tool.bullets?.length ? tool.bullets : [tool.hook];
    const pills = tool.features?.length ? tool.features : [];
    return `
      <div class="deep-body">
        <h2 class="deep-title">Everything ${escapeHtml(name)} does</h2>
        <ul class="deep-list">
          ${bullets.map((b) => `<li><span class="deep-mark">${iconSvg("tick-04", { size: 22, stroke: 2 })}</span><span>${escapeHtml(b)}</span></li>`).join("")}
        </ul>
        ${pills.length ? `<div class="deep-pills">${pills.map((f) => `<span class="deep-pill">${escapeHtml(f)}</span>`).join("")}</div>` : ""}
      </div>
    `;
  }
  if (part === "benefits") {
    const benefits = tool.benefits?.length ? tool.benefits : tool.bullets?.length ? tool.bullets : [tool.hook];
    return `
      <div class="deep-body">
        <h2 class="deep-title">Why ${escapeHtml(name)} is worth it</h2>
        <ul class="deep-list deep-benefits">
          ${benefits
            .map((b, i) => `<li><span class="deep-num">${String(i + 1).padStart(2, "0")}</span><span>${escapeHtml(b)}</span></li>`)
            .join("")}
        </ul>
      </div>
    `;
  }
  const steps = tool.setupSteps?.length
    ? tool.setupSteps
    : [
        `Follow the install guide at ${escapeHtml(host(tool.link))}`,
        `${escapeHtml(tool.setup)} — ${DIFFICULTY_LABEL[tool.difficulty] || "setup"}`,
      ];
  return `
    <div class="deep-body">
      <h2 class="deep-title">Set up ${escapeHtml(name)} in ${steps.length} steps</h2>
      <ul class="deep-list deep-steps">
        ${steps.map((s, i) => `<li><span class="deep-num">${i + 1}</span><span>${escapeHtml(s)}</span></li>`).join("")}
      </ul>
      <div class="deep-meta">
        <span class="deep-pill">${escapeHtml(tool.setup)}</span>
        ${DIFFICULTY_LABEL[tool.difficulty] ? `<span class="deep-pill">${DIFFICULTY_LABEL[tool.difficulty]}</span>` : ""}
      </div>
    </div>
  `;
}

export interface DeepCardOptions {
  index: number;
  total: number;
  preset?: Preset;
  light?: boolean;
  cardStyle?: CardStyle;
  brandHandle?: string;
}

/**
 * Renders one deep-dive slide as an .export-card. Every slide is derived from
 * the tool's own data, so any catalog app can get a deep-dive post.
 */
export function deepCardHTML(
  part: DeepPart,
  tool: Tool,
  cat: Category | undefined,
  { index, total, preset = PRESETS.linkedin, light = false, cardStyle = "editorial", brandHandle = "SwapFOSS" }: DeepCardOptions,
): string {
  const counter = `${String(index).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  const catColor = cat?.color ?? "#FF5A5F";
  const accent = cardStyle === "terminal" ? (light ? "#059669" : "#34D399") : catColor;
  const safeBrand = escapeHtml(brandHandle.trim() || "SwapFOSS");
  const bg =
    cardStyle === "terminal"
      ? light
        ? "#EFECE4"
        : "#07090B"
      : light
        ? "#F6F4EE"
        : "#0B0C0E";
  const text = light ? "#0B0C0E" : "#F5F3ED";
  const border = light ? "rgba(11,12,14,0.10)" : "rgba(245,243,237,0.09)";
  const panel = light ? "#ECE9E0" : "#13151A";
  const gridLine =
    cardStyle === "terminal"
      ? light
        ? "radial-gradient(rgba(11,12,14,0.10) 1px, transparent 1px)"
        : "radial-gradient(rgba(52,211,153,0.10) 1px, transparent 1px)"
      : cardStyle === "bold"
        ? "none"
        : light
          ? "linear-gradient(to right, rgba(11,12,14,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,12,14,0.04) 1px, transparent 1px)"
          : "linear-gradient(to right, rgba(245,243,237,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,243,237,0.025) 1px, transparent 1px)";
  const bgGrid =
    gridLine !== "none"
      ? `<div style="position:absolute;inset:0;background-image:${gridLine};background-size:${cardStyle === "terminal" ? "24px 24px" : "44px 44px"};pointer-events:none;z-index:0;"></div>`
      : "";
  return `
    <div class="export-card deep deep-${part}" data-theme="${light ? "light" : "dark"}" data-card-style="${cardStyle}" style="--cat-color:${accent}; background-color:${bg}; color:${text}; width:${preset.width}px; height:${preset.height}px; position:relative; overflow:hidden; border-radius:24px; border:1px solid ${border};">
      <div style="position:absolute;top:0;left:0;right:0;height:${cardStyle === "bold" ? 12 : 4}px;background:${accent};z-index:4;"></div>
      ${bgGrid}
      <div class="deep-topbar" style="position:relative;z-index:2;padding-bottom:16px;border-bottom:1px solid ${border};">
        <span class="deep-kicker" style="background:${panel};border:1px solid ${border};color:${accent};font-weight:600;border-radius:6px;">${cardStyle === "terminal" ? `$ cat ${part}.md` : kickerFor(part)}</span>
        <span class="deep-counter">${cardStyle === "terminal" ? `[${counter}]` : counter}</span>
      </div>
      <div style="position:relative;z-index:2;display:flex;flex-direction:column;flex:1;min-height:0;">
        ${deepBodyHTML(part, tool)}
      </div>
      <div class="export-footer" style="position:relative;z-index:2;border-color:${border};font-family:var(--font-mono);">
        <span class="meta">${escapeHtml(host(tool.link))}</span>
        <span class="meta" style="display:inline-flex;align-items:center;gap:6px;"><span style="width:7px;height:7px;border-radius:2px;background:${accent};"></span>${safeBrand}</span>
      </div>
    </div>
  `;
}
