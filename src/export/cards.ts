import type { Category, Post, Tool } from "@/types";
import { typeScale, type CardStyle, type Preset } from "./presets";
import { iconSvg } from "./icon";
import { formatStars } from "@/utils/formatStars";
import { escapeHtml } from "@/utils/escapeHtml";

interface CardPalette {
  bg: string;
  panel: string;
  panelAlt: string;
  text: string;
  muted: string;
  faint: string;
  border: string;
  borderStrong: string;
  accent: string;
  gridPattern: string;
}

function getPalette(
  lightTheme: boolean,
  cardStyle: CardStyle,
  catColor = "#FF5A5F",
): CardPalette {
  if (cardStyle === "terminal") {
    return lightTheme
      ? {
          bg: "#EFECE4",
          panel: "#E5E1D6",
          panelAlt: "#DCD7CA",
          text: "#0B0C0E",
          muted: "#4B5563",
          faint: "#6B7280",
          border: "rgba(11,12,14,0.12)",
          borderStrong: "rgba(11,12,14,0.22)",
          accent: "#059669",
          gridPattern: "radial-gradient(rgba(11,12,14,0.10) 1px, transparent 1px)",
        }
      : {
          bg: "#07090B",
          panel: "#0E1217",
          panelAlt: "#141A21",
          text: "#E6EDF3",
          muted: "#8B949E",
          faint: "#6E7681",
          border: "rgba(230,237,243,0.10)",
          borderStrong: "rgba(230,237,243,0.18)",
          accent: "#34D399",
          gridPattern: "radial-gradient(rgba(52,211,153,0.10) 1px, transparent 1px)",
        };
  }

  if (cardStyle === "bold") {
    return lightTheme
      ? {
          bg: "#F8F7F2",
          panel: "#FFFFFF",
          panelAlt: "#EFECE4",
          text: "#0B0C0E",
          muted: "#3F4551",
          faint: "#6B7280",
          border: "rgba(11,12,14,0.14)",
          borderStrong: "rgba(11,12,14,0.28)",
          accent: catColor,
          gridPattern: "none",
        }
      : {
          bg: "#09090B",
          panel: "#121216",
          panelAlt: "#19191F",
          text: "#FAFAFA",
          muted: "#A1A1AA",
          faint: "#71717A",
          border: "rgba(255,255,255,0.12)",
          borderStrong: "rgba(255,255,255,0.24)",
          accent: catColor,
          gridPattern: "none",
        };
  }

  return lightTheme
    ? {
        bg: "#F6F4EE",
        panel: "#ECE9E0",
        panelAlt: "#E3DFD3",
        text: "#0B0C0E",
        muted: "#4B5563",
        faint: "#6B7280",
        border: "rgba(11,12,14,0.10)",
        borderStrong: "rgba(11,12,14,0.18)",
        accent: catColor,
        gridPattern:
          "linear-gradient(to right, rgba(11,12,14,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,12,14,0.04) 1px, transparent 1px)",
      }
    : {
        bg: "#0B0C0E",
        panel: "#13151A",
        panelAlt: "#1A1D24",
        text: "#F5F3ED",
        muted: "#9CA3AF",
        faint: "#6B7280",
        border: "rgba(245,243,237,0.09)",
        borderStrong: "rgba(245,243,237,0.18)",
        accent: catColor,
        gridPattern:
          "linear-gradient(to right, rgba(245,243,237,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,243,237,0.025) 1px, transparent 1px)",
      };
}

function cornerMarks(color: string): string {
  const s = `position:absolute;font-family:var(--font-mono);font-size:16px;line-height:1;color:${color};pointer-events:none;z-index:2;opacity:0.55;`;
  return `
    <span style="${s}top:24px;left:28px;">+</span>
    <span style="${s}top:24px;right:28px;">+</span>
    <span style="${s}bottom:24px;left:28px;">+</span>
    <span style="${s}bottom:24px;right:28px;">+</span>
  `;
}

function hlHeadline(
  rawText: string,
  accent: string,
  hl?: { word: string; color?: string },
): string {
  const safe = escapeHtml(rawText);
  if (hl && hl.word) {
    const safeWord = escapeHtml(hl.word);
    if (safe.includes(safeWord)) {
      const c = hl.color || accent;
      return safe.replace(
        safeWord,
        `<span style="color:${c};text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:8px;">${safeWord}</span>`,
      );
    }
  }
  return safe;
}

function formatTagShort(tag: string): string {
  switch (tag) {
    case "self-hosted":
      return "Self-Hosted";
    case "install-and-use":
      return "Install & Use";
    case "plug-and-play":
      return "Plug & Play";
    case "offline-first":
      return "Offline-First";
    case "e2e-encrypted":
      return "E2E Encrypted";
    case "local-first":
      return "Local-First";
    case "p2p":
      return "P2P";
    default:
      return tag;
  }
}

function renderBrandLabel(brandHandle: string, accent: string, cardStyle: CardStyle): string {
  const safeBrand = escapeHtml(brandHandle.trim() || "SwapFOSS");
  if (cardStyle === "terminal") {
    return `<span style="font-family:var(--font-mono);font-size:15px;color:${accent};">~/${safeBrand.toLowerCase().replace(/[^a-z0-9_-]/g, "")} $</span>`;
  }
  if (safeBrand === "SwapFOSS") {
    return `<span>Swap<span style="color:${accent}">FOSS</span></span>`;
  }
  return `<span>${safeBrand}</span>`;
}

export function introCardHTML(
  post: Post,
  preset: Preset,
  lightTheme: boolean,
  totalSlides: number,
  tools: Tool[],
  cardStyle: CardStyle = "editorial",
  brandHandle = "SwapFOSS",
): string {
  const s = typeScale(preset);
  const p = getPalette(lightTheme, cardStyle, "#FF5A5F");
  const slideCounter = `01 / ${String(totalSlides).padStart(2, "0")}`;
  const isCompact = preset.height <= 720;
  const safeBrand = escapeHtml(brandHandle.trim() || "SwapFOSS");

  const shownTools = (tools || []).slice(0, isCompact ? 3 : 4);
  const useTwoCol = !isCompact && shownTools.length >= 3;

  const swapRows = shownTools
    .map(
      (t) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:${isCompact ? "10px 14px" : "16px 18px"};background:${p.panel};border:1px solid ${p.border};border-radius:12px;">
        <div style="display:flex;align-items:center;gap:12px;min-width:0;">
          ${t.logo ? `<img src="${t.logo}" alt="" style="width:${isCompact ? 26 : 36}px;height:${isCompact ? 26 : 36}px;border-radius:8px;object-fit:contain;background:${p.panelAlt};padding:4px;flex-shrink:0;" />` : ""}
          <div style="display:flex;flex-direction:column;gap:2px;min-width:0;">
            <span style="font-family:var(--font-display);font-weight:700;font-size:${isCompact ? 16 : 19}px;color:${p.text};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t.name)}</span>
            <span style="font-family:${cardStyle === "terminal" ? "var(--font-mono)" : "var(--font-body)"};font-size:13px;color:${p.faint};text-decoration:line-through;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t.insteadOf)}</span>
          </div>
        </div>
        <span style="display:inline-flex;align-items:center;gap:4px;font-family:var(--font-mono);font-size:12px;font-weight:700;color:${p.accent};background:${p.panelAlt};border:1px solid ${p.border};padding:4px 9px;border-radius:6px;flex-shrink:0;">FOSS ${iconSvg("arrow-right-01", { size: 12, color: p.accent })}</span>
      </div>`,
    )
    .join("");

  const swapContainer = swapRows
    ? `<div style="display:grid;grid-template-columns:${useTwoCol ? "1fr 1fr" : "1fr"};gap:12px;">${swapRows}</div>`
    : "";

  const eyebrowStyle =
    cardStyle === "bold"
      ? `font-family:var(--font-mono);font-size:14px;font-weight:700;color:#ffffff;background:${p.accent};padding:6px 14px;border-radius:6px;`
      : `font-family:var(--font-mono);font-size:14px;font-weight:500;color:${p.muted};background:${p.panel};border:1px solid ${p.border};padding:5px 12px;border-radius:6px;`;

  const pillsHTML =
    Array.isArray(post.intro.pills) && post.intro.pills.length
      ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">${post.intro.pills
          .slice(0, 4)
          .map(
            (pill) =>
              `<span style="display:inline-flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:14px;color:${p.muted};background:${p.panel};border:1px solid ${p.border};padding:6px 13px;border-radius:7px;white-space:nowrap;">${iconSvg("tick-04", { size: 14, color: p.accent })}${escapeHtml(pill)}</span>`,
          )
          .join("")}</div>`
      : "";

  const bgGrid =
    p.gridPattern !== "none"
      ? `<div style="position:absolute;inset:0;background-image:${p.gridPattern};background-size:${cardStyle === "terminal" ? "24px 24px" : "44px 44px"};pointer-events:none;z-index:0;"></div>`
      : "";

  const topBar =
    cardStyle === "bold"
      ? `<div style="position:absolute;top:0;left:0;right:0;height:14px;background:${p.accent};z-index:4;"></div>`
      : `<div style="position:absolute;top:0;left:0;right:0;height:4px;background:${p.accent};z-index:4;"></div>`;

  return `
    <div class="export-card intro" data-card-style="${cardStyle}" style="--cat-color:${p.accent};background-color:${p.bg};color:${p.text};width:${preset.width}px;height:${preset.height}px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:${isCompact ? "44px 56px" : "58px 64px"};text-align:left;border-radius:24px;border:1px solid ${p.border};">
      ${topBar}
      ${bgGrid}
      ${cardStyle === "editorial" ? cornerMarks(p.faint) : ""}

      <div style="display:flex;justify-content:space-between;align-items:center;position:relative;z-index:3;padding-bottom:20px;border-bottom:1px solid ${p.border};font-family:var(--font-display);font-weight:700;font-size:22px;letter-spacing:-0.02em;color:${p.text};">
        ${renderBrandLabel(brandHandle, p.accent, cardStyle)}
        <div style="display:flex;align-items:center;gap:12px;">
          <span style="${eyebrowStyle}">${escapeHtml(post.intro.eyebrow)}</span>
          <span style="font-family:var(--font-mono);font-size:15px;font-weight:600;color:${p.faint};">${cardStyle === "terminal" ? `[${slideCounter}]` : slideCounter}</span>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:${isCompact ? 14 : 22}px;position:relative;z-index:3;">
        <div style="display:flex;align-items:center;gap:10px;font-family:var(--font-mono);font-size:13px;color:${p.accent};">
          <span>${cardStyle === "terminal" ? `$ ls ./swaps (${shownTools.length} tools)` : `${shownTools.length} CURATED SWAPS`}</span>
          <span style="color:${p.faint};">·</span>
          <span style="color:${p.muted};">OPEN SOURCE</span>
        </div>
        <h1 style="font-family:var(--font-display);font-weight:700;font-size:${Math.round(s.h1 * (isCompact ? 0.92 : 0.95))}px;line-height:1.06;margin:0;color:${p.text};letter-spacing:-0.03em;max-width:17ch;">${hlHeadline(post.intro.headline, p.accent, post.intro.hl)}</h1>
        <p style="font-family:var(--font-body);font-size:${Math.round(s.sub * 0.92)}px;color:${p.muted};max-width:44ch;margin:0;line-height:1.45;">${escapeHtml(post.intro.subhead)}</p>
        ${pillsHTML}
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;position:relative;z-index:3;">
        ${swapContainer ? `<span style="font-family:var(--font-mono);font-size:12px;color:${p.faint};letter-spacing:0.06em;">INCLUDED IN THIS GUIDE</span>${swapContainer}` : ""}
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;position:relative;z-index:3;padding-top:18px;border-top:1px solid ${p.border};font-family:var(--font-mono);font-size:14px;color:${p.muted};">
        <span>${escapeHtml(post.id.toUpperCase())} · ${safeBrand}</span>
        <span style="display:inline-flex;align-items:center;gap:8px;color:${p.text};font-weight:600;">Swipe through ${iconSvg("arrow-right-01", { size: 16, color: p.accent })}</span>
      </div>
    </div>
  `;
}

export function outroCardHTML(
  post: Post,
  preset: Preset,
  lightTheme: boolean,
  totalSlides: number,
  cardStyle: CardStyle = "editorial",
  brandHandle = "SwapFOSS",
): string {
  const s = typeScale(preset);
  const p = getPalette(lightTheme, cardStyle, "#4EA8DE");
  const slideCounter = `${String(totalSlides).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;
  const isCompact = preset.height <= 720;
  const safeBrand = escapeHtml(brandHandle.trim() || "SwapFOSS");

  const bgGrid =
    p.gridPattern !== "none"
      ? `<div style="position:absolute;inset:0;background-image:${p.gridPattern};background-size:${cardStyle === "terminal" ? "24px 24px" : "44px 44px"};pointer-events:none;z-index:0;"></div>`
      : "";

  const ctaBg = cardStyle === "bold" ? p.accent : p.text;
  const ctaColor = cardStyle === "bold" ? "#FFFFFF" : p.bg;

  const outroPillars = [
    { num: "01", title: "Own your data", desc: "Local-first & self-hosted" },
    { num: "02", title: "Zero subscriptions", desc: "No paywalls or nags" },
    { num: "03", title: "Open source", desc: "Auditable & community built" },
  ];
  const pillarsHTML = !isCompact
    ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:6px;">
        ${outroPillars
          .map(
            (item) => `
          <div style="padding:16px 18px;border-radius:12px;background:${p.panel};border:1px solid ${p.border};display:flex;flex-direction:column;gap:6px;">
            <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:${p.accent};">${item.num}</span>
            <span style="font-family:var(--font-display);font-size:18px;font-weight:700;color:${p.text};">${item.title}</span>
            <span style="font-family:var(--font-body);font-size:14px;color:${p.muted};">${item.desc}</span>
          </div>`,
          )
          .join("")}
      </div>`
    : "";

  return `
    <div class="export-card outro" data-card-style="${cardStyle}" style="--cat-color:${p.accent};background-color:${p.bg};color:${p.text};width:${preset.width}px;height:${preset.height}px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:${isCompact ? "44px 56px" : "58px 64px"};text-align:left;border-radius:24px;border:1px solid ${p.border};">
      <div style="position:absolute;top:0;left:0;right:0;height:${cardStyle === "bold" ? 14 : 4}px;background:${p.accent};z-index:4;"></div>
      ${bgGrid}
      ${cardStyle === "editorial" ? cornerMarks(p.faint) : ""}

      <div style="display:flex;justify-content:space-between;align-items:center;position:relative;z-index:3;padding-bottom:20px;border-bottom:1px solid ${p.border};font-family:var(--font-display);font-weight:700;font-size:22px;letter-spacing:-0.02em;color:${p.text};">
        ${renderBrandLabel(brandHandle, p.accent, cardStyle)}
        <span style="font-family:var(--font-mono);font-size:15px;font-weight:600;color:${p.faint};">${cardStyle === "terminal" ? `[${slideCounter}]` : slideCounter}</span>
      </div>

      <div style="display:flex;flex-direction:column;gap:${isCompact ? 16 : 24}px;position:relative;z-index:3;">
        <span style="font-family:var(--font-mono);font-size:14px;color:${p.accent};display:inline-flex;align-items:center;gap:8px;">
          ${iconSvg("tick-04", { size: 16, color: p.accent })} ${cardStyle === "terminal" ? '$ git commit -m "switched to open source"' : "End of guide · Take back control"}
        </span>
        <h1 style="font-family:var(--font-display);font-weight:700;font-size:${Math.round(s.h1 * 0.94)}px;line-height:1.06;margin:0;color:${p.text};letter-spacing:-0.03em;max-width:16ch;">${hlHeadline(post.outro.headline, p.accent)}</h1>
        <p style="font-family:var(--font-body);font-size:${s.sub}px;color:${p.muted};max-width:42ch;margin:0;line-height:1.5;">${escapeHtml(post.outro.subhead)}</p>
        ${pillarsHTML}

        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:8px;">
          <div style="display:inline-flex;align-items:center;gap:10px;padding:15px 28px;border-radius:10px;font-family:var(--font-display);font-size:${s.cta}px;font-weight:700;color:${ctaColor};background:${ctaBg};white-space:nowrap;">
            Save &amp; build your stack ${iconSvg("arrow-right-01", { size: s.cta, color: ctaColor, stroke: 2 })}
          </div>
          <span style="font-family:var(--font-mono);font-size:15px;color:${p.muted};padding:14px 18px;border-radius:10px;background:${p.panel};border:1px solid ${p.border};">github.com/prit-007/SwapFOSS</span>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;position:relative;z-index:3;padding-top:18px;border-top:1px solid ${p.border};font-family:var(--font-mono);font-size:14px;color:${p.faint};">
        <span>${escapeHtml(post.title)}</span>
        <span>${safeBrand}</span>
      </div>
    </div>
  `;
}

export function toolCardHTML(
  tool: Tool,
  cat: Category,
  preset: Preset,
  lightTheme: boolean,
  slideInfo?: { index: number; total: number },
  cardStyle: CardStyle = "editorial",
  brandHandle = "SwapFOSS",
): string {
  const hasLogo = !!tool.logo;
  const hasScreenshot = !!tool.screenshot;
  const hasFeatures = !!tool.features && tool.features.length > 0;
  const hasSetupSteps = !!tool.setupSteps && tool.setupSteps.length > 0;
  const isPortrait = tool.screenshotType === "portrait" && preset.height >= 900;
  const layoutMode = isPortrait ? "portrait-split" : "landscape";
  const p = getPalette(lightTheme, cardStyle, cat.color);
  const setupColor = lightTheme ? "#334155" : "#d1d5db";
  const safeBrand = escapeHtml(brandHandle.trim() || "SwapFOSS");
  const cleanHost = escapeHtml(tool.link.replace(/^https?:\/\//, ""));

  const bgGrid =
    p.gridPattern !== "none"
      ? `<div style="position:absolute;inset:0;background-image:${p.gridPattern};background-size:${cardStyle === "terminal" ? "24px 24px" : "44px 44px"};pointer-events:none;z-index:0;"></div>`
      : "";

  const slideCounterHTML = slideInfo
    ? `<span style="font-family:var(--font-mono);font-size:14px;font-weight:600;color:${p.faint};white-space:nowrap;padding:4px 10px;border-radius:6px;background:${p.panel};border:1px solid ${p.border};">${String(slideInfo.index).padStart(2, "0")} / ${String(slideInfo.total).padStart(2, "0")}</span>`
    : "";

  const tagLabel = tool.tags && tool.tags[0] ? formatTagShort(tool.tags[0]) : null;
  const tagIconName =
    tool.tags && tool.tags[0] === "self-hosted"
      ? "server-01"
      : tool.tags && tool.tags[0] === "plug-and-play"
        ? "plug-01"
        : "download-01";
  const tagBadgeHTML = tagLabel
    ? `<span style="display:inline-flex;align-items:center;gap:5px;font-family:var(--font-mono);font-size:12px;font-weight:500;padding:5px 11px;border-radius:6px;background:${p.panel};border:1px solid ${p.border};color:${p.muted};white-space:nowrap;">${iconSvg(tagIconName, { size: 12, color: p.muted })}${tagLabel}</span>`
    : "";

  const starsBadgeHTML =
    tool.stars && tool.stars > 0
      ? `<span style="display:inline-flex;align-items:center;gap:4px;font-family:var(--font-mono);font-size:12px;font-weight:600;padding:5px 10px;border-radius:6px;background:rgba(234,179,8,0.10);border:1px solid rgba(234,179,8,0.28);color:#EAB308;white-space:nowrap;">★ ${formatStars(tool.stars)}</span>`
      : "";

  const swapHeaderLine =
    cardStyle === "terminal"
      ? `<span class="swap-line" style="font-family:var(--font-mono);font-size:15px;color:${p.accent};">$ swap --from "${escapeHtml(tool.insteadOf)}" --to "${escapeHtml(tool.name)}"</span>`
      : `<span class="swap-line" style="color:${p.muted};"><span class="strike" style="color:${p.faint};">${escapeHtml(tool.insteadOf)}</span> ${iconSvg("arrow-right-01", { size: 16, color: p.accent })} <strong style="color:${p.text};font-weight:600;">${escapeHtml(tool.name)}</strong></span>`;

  const featuresHTML = hasFeatures
    ? `<div class="export-features" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">${tool
        .features!.map(
          (f) =>
            `<span class="export-feature-pill" style="white-space:nowrap;flex-shrink:0;background:${p.panel};border:1px solid ${p.border};color:${p.text};font-weight:500;padding:6px 13px;border-radius:7px;font-size:13px;">${escapeHtml(f)}</span>`,
        )
        .join("")}</div>`
    : "";

  const setupHTML = hasSetupSteps
    ? `<div style="display:flex;flex-direction:column;gap:10px;margin-top:6px;">
        <span style="color:${p.muted};font-family:var(--font-mono);font-size:12px;letter-spacing:0.06em;">HOW TO SETUP</span>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${tool
            .setupSteps!.slice(0, 4)
            .map(
              (step, idx) =>
                `<div style="display:flex;align-items:flex-start;gap:10px;font-size:16px;line-height:1.45;color:${setupColor};">
                  <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:${p.accent};background:${p.panel};border:1px solid ${p.border};border-radius:5px;padding:2px 7px;margin-top:2px;flex-shrink:0;">0${idx + 1}</span>
                  <span>${escapeHtml(step)}</span>
                </div>`,
            )
            .join("")}
        </div>
      </div>`
    : "";

  const bodyContent = isPortrait
    ? `
      <div style="position:relative;z-index:2;display:grid;grid-template-columns:1.15fr 0.85fr;gap:36px;align-items:center;flex:1;min-height:0;">
        <div style="display:flex;flex-direction:column;gap:20px;justify-content:center;">
          <p class="export-hook" style="color:${p.text};font-size:32px;line-height:1.22;max-width:20ch;margin:0;">${escapeHtml(tool.hook)}</p>
          ${featuresHTML}
          <div style="padding:16px 18px;border-radius:12px;background:${p.panel};border:1px solid ${p.border};">
            ${setupHTML || `<div style="font-size:15px;color:${p.muted};">${escapeHtml(tool.setup)}</div>`}
          </div>
          <div style="display:flex;align-items:center;gap:10px;font-family:var(--font-mono);font-size:13px;color:${p.muted};">
            <span style="padding:4px 10px;border-radius:6px;background:${p.panel};border:1px solid ${p.border};text-transform:capitalize;">${escapeHtml(tool.difficulty)} setup</span>
            <span>·</span>
            <span>${escapeHtml(tool.setup)}</span>
          </div>
        </div>
        <div style="display:flex;justify-content:center;align-items:center;height:100%;min-height:0;">
          <div style="width:370px;height:100%;max-height:820px;border-radius:36px;padding:10px;background:${p.panelAlt};border:2px solid ${p.borderStrong};box-shadow:0 28px 60px rgba(0,0,0,0.45);display:flex;flex-direction:column;position:relative;overflow:hidden;">
            <div style="height:20px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-bottom:6px;">
              <span style="width:56px;height:5px;border-radius:999px;background:${p.faint};opacity:0.45;"></span>
            </div>
            <div class="screenshot-area ${hasScreenshot ? "" : "no-screenshot"}" style="flex:1;min-height:0;border-radius:24px;background:${p.panel};overflow:hidden;border:1px solid ${p.border};">
              ${hasScreenshot ? `<img src="${tool.screenshot}" alt="${escapeHtml(tool.name)} screenshot" style="width:100%;height:100%;object-fit:cover;object-position:top center;display:block;" />` : escapeHtml(tool.name)}
            </div>
            <div style="height:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:6px;">
              <span style="width:76px;height:4px;border-radius:999px;background:${p.faint};opacity:0.35;"></span>
            </div>
          </div>
        </div>
      </div>
    `
    : `
      <div class="device-frame landscape" style="position:relative;z-index:2;box-shadow:0 20px 50px rgba(0,0,0,0.35);border:1px solid ${p.borderStrong};background:${p.panel};">
        <div class="chrome-bar" style="background:${p.panelAlt};border-bottom:1px solid ${p.border};display:flex;align-items:center;justify-content:space-between;padding:0 14px;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="background:${p.faint}"></span><span style="background:${p.faint}"></span><span style="background:${p.faint}"></span>
          </div>
          <span style="font-family:var(--font-mono);font-size:11px;color:${p.faint};">${cleanHost}</span>
          <span style="width:36px;"></span>
        </div>
        <div class="screenshot-area ${hasScreenshot ? "" : "no-screenshot"}" style="background:${p.panel};overflow:hidden;">
          ${hasScreenshot ? `<img src="${tool.screenshot}" alt="${escapeHtml(tool.name)} screenshot" style="width:100%;height:100%;object-fit:cover;object-position:top left;display:block;" />` : escapeHtml(tool.name)}
        </div>
      </div>
      <div class="export-bottom" style="position:relative;z-index:2;margin-top:22px;gap:12px;">
        <p class="export-hook" style="color:${p.text};max-width:34ch;">${escapeHtml(tool.hook)}</p>
        ${featuresHTML}
        ${setupHTML}
      </div>
    `;

  return `
    <div class="export-card" data-card-style="${cardStyle}" data-layout="${layoutMode}" style="--cat-color:${p.accent};background-color:${p.bg};color:${p.text};width:${preset.width}px;height:${preset.height}px;position:relative;overflow:hidden;border-radius:24px;border:1px solid ${p.border};padding:52px 60px;display:flex;flex-direction:column;">
      <div style="position:absolute;top:0;left:0;right:0;height:${cardStyle === "bold" ? 12 : 4}px;background:${p.accent};z-index:4;"></div>
      ${bgGrid}
      <div class="export-top" style="position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid ${p.border};">
        <div style="display:flex;align-items:center;gap:18px;">
          ${hasLogo ? `<img class="export-logo" src="${tool.logo}" alt="${escapeHtml(tool.name)} logo" style="background:${p.panel};border:1px solid ${p.borderStrong};border-radius:14px;" />` : ""}
          <div class="export-top-text">
            <span class="tool-name" style="color:${cardStyle === "bold" ? p.text : p.accent};">${escapeHtml(tool.name)}</span>
            ${swapHeaderLine}
          </div>
        </div>
        <div class="export-top-badges" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
          ${starsBadgeHTML}
          ${tagBadgeHTML}
          <span class="tag" style="white-space:nowrap;background:${p.panel};border:1px solid ${p.borderStrong};color:${p.accent};font-weight:600;font-size:13px;padding:5px 12px;border-radius:6px;">${escapeHtml(cat.label)}</span>
          ${slideCounterHTML}
        </div>
      </div>
      ${bodyContent}
      <div class="export-footer" style="position:relative;z-index:2;border-color:${p.border};margin-top:16px;padding-top:14px;font-family:var(--font-mono);">
        <span class="meta" style="color:${p.muted};font-size:15px;">${cleanHost}</span>
        <span class="meta" style="color:${p.muted};font-size:15px;display:inline-flex;align-items:center;gap:6px;"><span style="width:7px;height:7px;border-radius:2px;background:${p.accent};"></span>${safeBrand}</span>
      </div>
    </div>
  `;
}
