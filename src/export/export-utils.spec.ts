import { describe, it, expect } from "vitest";
import { PRESETS, typeScale } from "./presets";
import { highlightHtml } from "./highlight";
import { generateCaption, generateNarrative, getPlatformMeta } from "./caption";
import type { Post, Tool } from "@/types";

describe("PRESETS", () => {
  it("exposes the three platform presets with pixel sizes", () => {
    expect(Object.keys(PRESETS).sort()).toEqual(["instagram", "linkedin", "twitter"]);
    expect(PRESETS.linkedin).toEqual({ width: 1080, height: 1350, label: "LinkedIn" });
    expect(PRESETS.instagram).toEqual({ width: 1080, height: 1080, label: "Instagram" });
    expect(PRESETS.twitter).toEqual({ width: 1200, height: 675, label: "Twitter / X" });
  });

  it("has no entry for an unknown key", () => {
    expect((PRESETS as Record<string, unknown>).nope).toBeUndefined();
  });
});

describe("typeScale", () => {
  it("is 1:1 for a 1350-tall preset", () => {
    expect(typeScale(PRESETS.linkedin)).toEqual({ h1: 80, sub: 26, wm: 320, cta: 19 });
  });

  it("scales down for instagram (1080)", () => {
    expect(typeScale(PRESETS.instagram)).toEqual({ h1: 64, sub: 21, wm: 256, cta: 15 });
  });

  it("clamps the scale to a 0.62 floor", () => {
    expect(typeScale(PRESETS.twitter)).toEqual({ h1: 50, sub: 16, wm: 198, cta: 15 });
  });
});

describe("highlightHtml", () => {
  const gradient =
    "background:linear-gradient(135deg,#FF5A5F,#FFC857);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;";

  it("wraps an explicit highlight word with a custom colour", () => {
    expect(highlightHtml("Own your media", "#FF5A5F", "#FFC857", { word: "media", color: "#6BCB77" })).toBe(
      'Own your <span style="color:#6BCB77;-webkit-text-fill-color:#6BCB77;">media</span>',
    );
  });

  it("wraps an explicit highlight word with the gradient when no colour is set", () => {
    expect(highlightHtml("Own your media", "#FF5A5F", "#FFC857", { word: "media" })).toBe(
      `Own your <span style="${gradient}">media</span>`,
    );
  });

  it("falls back to the last word with the gradient", () => {
    expect(highlightHtml("Own your media", "#FF5A5F", "#FFC857")).toBe(
      `Own your <span style="${gradient}">media</span>`,
    );
  });

  it("returns the text unchanged when there is no space and no highlight", () => {
    expect(highlightHtml("Media", "#FF5A5F", "#FFC857")).toBe("Media");
  });

  it("ignores a highlight word that is not present", () => {
    expect(highlightHtml("Own your media", "#FF5A5F", "#FFC857", { word: "cloud" })).toBe(
      `Own your <span style="${gradient}">media</span>`,
    );
  });
});

describe("generateCaption and narrative generators", () => {
  const tools = [
    {
      id: "jellyfin",
      name: "Jellyfin",
      category: "media",
      insteadOf: "Plex / Netflix",
      hook: "Your own media server",
      bullets: ["Turn your movie library into a personal streaming hub"],
      setup: "Docker or package install",
      difficulty: "medium",
      repo: "https://github.com/jellyfin/jellyfin",
      tags: ["self-hosted", "plug-and-play"],
    },
    {
      id: "streamio",
      name: "Stremio",
      category: "media",
      insteadOf: "Netflix",
      hook: "Stream everything from add-ons",
      bullets: ["Add-on catalog for movies and TV"],
      setup: "App install",
      difficulty: "easy",
      repo: "https://github.com/stremio/stremio",
      tags: ["install-and-use", "plug-and-play"],
    },
  ] as Tool[];

  const post = {
    id: "post-001",
    title: "Media",
    intro: { eyebrow: "Free", headline: "Own your media", subhead: "x" },
    tools: ["jellyfin", "streamio"],
    outro: { headline: "Take control", subhead: "No subscriptions required." },
  } as Post;

  it("builds an authentic human narrative with storytelling context and replacements", () => {
    const caption = generateCaption(post, tools);
    expect(caption).toContain("Own your media");
    expect(caption).toContain("Plex and Netflix");
    expect(caption).toContain("Jellyfin (Replaces Plex / Netflix)");
    expect(caption).toContain("Stremio (Replaces Netflix)");
    expect(caption).toContain("Swipe through the carousel");
    expect(caption).toContain("#OpenSource");
  });

  it("supports tech architecture and quick switcher angles", () => {
    const tech = generateNarrative(post, tools, { platform: "linkedin", angle: "tech" });
    expect(tech).toContain("Software architecture matters");
    expect(tech).toContain("Self-Hosted");
    expect(tech).toContain("https://github.com/jellyfin/jellyfin");

    const quick = generateNarrative(post, tools, { platform: "linkedin", angle: "quick" });
    expect(quick).toContain("Big Tech Swaps Cheat Sheet");
    expect(quick).toContain("1. Jellyfin");
    expect(quick).toContain("Replaces: Plex / Netflix");
  });

  it("generates platform-specific Twitter thread, Reddit markdown, and Instagram captions", () => {
    const twitter = generateNarrative(post, tools, { platform: "twitter" });
    expect(twitter).toContain("1/4");
    expect(twitter).toContain("2/4");
    expect(twitter).toContain("---");

    const reddit = generateNarrative(post, tools, { platform: "reddit" });
    expect(reddit).toContain("# Media");
    expect(reddit).toContain("### 1. [Jellyfin]");
    expect(reddit).toContain("- **Deployment**:");

    const instagram = generateNarrative(post, tools, { platform: "instagram" });
    expect(instagram).toContain("Swipe left for the visual breakdown");
    expect(instagram).toContain("• Jellyfin (swaps Plex / Netflix)");
  });

  it("supports includeLinks and includeHashtags toggles plus deep-dive angles", () => {
    const noTags = generateNarrative(post, tools, {
      platform: "linkedin",
      angle: "story",
      includeHashtags: false,
      includeLinks: false,
    });
    expect(noTags).not.toContain("#OpenSource");
    expect(noTags).not.toContain("https://");

    const withLinks = generateNarrative(post, tools, {
      platform: "linkedin",
      angle: "story",
      includeLinks: true,
    });
    expect(withLinks).toContain("https://github.com/jellyfin/jellyfin");

    const deepPost = {
      ...post,
      format: "deep-dive" as const,
      tools: ["jellyfin"],
    };
    const deepTech = generateNarrative(deepPost, [tools[0]], { platform: "linkedin", angle: "tech" });
    expect(deepTech).toContain("Architecture");
    const deepQuick = generateNarrative(deepPost, [tools[0]], { platform: "linkedin", angle: "quick" });
    expect(deepQuick).toContain("Quick switch");
  });

  it("exposes platform character limits via getPlatformMeta", () => {
    expect(getPlatformMeta("linkedin").limit).toBe(3000);
    expect(getPlatformMeta("twitter").limit).toBe(280);
    expect(getPlatformMeta("instagram").limit).toBe(2200);
  });
});

import { introCardHTML, toolCardHTML, outroCardHTML } from "./cards";

describe("customized card styles", () => {
  const sampleTool = {
    id: "jellyfin",
    name: "Jellyfin",
    category: "media",
    insteadOf: "Plex",
    hook: "Your own streaming server",
    setup: "Docker",
    difficulty: "medium" as const,
    link: "https://jellyfin.org",
    repo: "https://github.com/jellyfin/jellyfin",
    tags: ["self-hosted"],
  };
  const samplePost = {
    id: "post-001",
    title: "Media Swaps",
    intro: { eyebrow: "Part 1", headline: "Own your media", subhead: "No subscriptions" },
    tools: ["jellyfin"],
    outro: { headline: "Switch today", subhead: "Your files, your server" },
  };
  const cat = { label: "Media", color: "#FF5A5F" };

  it("renders distinct editorial, terminal, and bold card looks without AI-slop watermarks", () => {
    const editorial = introCardHTML(samplePost, { width: 1080, height: 1350, label: "LinkedIn" }, false, 3, [sampleTool], "editorial");
    expect(editorial).toContain('data-card-style="editorial"');
    expect(editorial).not.toContain("-webkit-text-stroke");

    const terminal = toolCardHTML(sampleTool, cat, { width: 1080, height: 1350, label: "LinkedIn" }, false, { index: 2, total: 3 }, "terminal");
    expect(terminal).toContain('data-card-style="terminal"');
    expect(terminal).toContain("$ swap --from");

    const bold = outroCardHTML(samplePost, { width: 1080, height: 1350, label: "LinkedIn" }, false, 3, "bold", "@prit_007");
    expect(bold).toContain('data-card-style="bold"');
    expect(bold).toContain("@prit_007");
  });

  it("renders a 2-column split layout for portrait mobile screenshots", () => {
    const mobileTool = {
      ...sampleTool,
      screenshot: "assets/screenshots/lawnchair.jpg",
      screenshotType: "portrait" as const,
      features: ["Material You", "No ads"],
      setupSteps: ["Install APK", "Set as home"],
    };
    const html = toolCardHTML(mobileTool, cat, { width: 1080, height: 1350, label: "LinkedIn" }, false, { index: 2, total: 3 }, "editorial", "@prit_007");
    expect(html).toContain('data-layout="portrait-split"');
    expect(html).toContain("@prit_007");
  });
});
