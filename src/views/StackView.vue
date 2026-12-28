<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterLink } from "vue-router";
import { useCatalogStore } from "@/stores/catalog";
import { STARTER_KITS, useStackStore } from "@/stores/stack";
import { useToast } from "@/composables/useToast";
import { useSEO } from "@/composables/useSEO";
import AppIcon from "@/components/common/AppIcon.vue";
import type { Tool } from "@/types";

const catalog = useCatalogStore();

// SEO meta tags for the My Swap Stack page.
useSEO({
  title: "My Swap Stack — open-source tools to replace proprietary apps | SwapFOSS",
  description:
    "Track the proprietary apps you've replaced, assemble your personal FOSS toolkit, and export your migration checklist.",
  url: "https://prit-007.github.io/SwapFOSS/stack",
});

onMounted(() => {
  if (!catalog.tools.length) catalog.load();
});
const stack = useStackStore();
const toast = useToast();

const savedTools = computed<Tool[]>(() => {
  const map = new Map(catalog.tools.map((t) => [t.id, t]));
  return stack.ids.map((id) => map.get(id)).filter((t): t is Tool => Boolean(t));
});

const replacedApps = computed(() => {
  const set = new Set<string>();
  savedTools.value.forEach((t) => {
    t.insteadOf
      .split(" / ")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((s) => set.add(s));
  });
  return [...set];
});

const difficultyStats = computed(() => {
  const counts = { easy: 0, medium: 0, hard: 0 };
  savedTools.value.forEach((t) => {
    counts[t.difficulty] = (counts[t.difficulty] || 0) + 1;
  });
  return counts;
});

function loadKit(kitId: string) {
  const kit = STARTER_KITS.find((k) => k.id === kitId);
  if (!kit) return;
  stack.addMany(kit.toolIds);
  toast.show(`Loaded ${kit.name}`, { icon: "tick-04" });
}

function removeTool(id: string, name: string) {
  stack.toggle(id);
  toast.show(`Removed ${name} from stack`, { icon: "delete-02" });
}

async function exportMarkdown() {
  if (!savedTools.value.length) return;
  const lines = [
    "# My SwapFOSS Stack",
    "",
    `Replacing **${replacedApps.value.length}** proprietary apps with **${savedTools.value.length}** open-source tools:`,
    "",
    ...savedTools.value.map(
      (t) => `- **${t.name}** (replaces ${t.insteadOf}) — ${t.hook} ([link](${t.link}))`,
    ),
    "",
    "_Generated with SwapFOSS_",
  ];
  try {
    await navigator.clipboard.writeText(lines.join("\n"));
    toast.show("Stack copied to clipboard as Markdown", { icon: "copy-01" });
  } catch {
    toast.show("Clipboard blocked", { tone: "error" });
  }
}

onMounted(() => {
  if (!catalog.tools.length) catalog.load();
});
</script>

<template>
  <div class="page-shell">
  <section class="hero hero-compact">
    <div class="wrap">
      <h1>My Swap Stack</h1>
      <p>
        Track the proprietary apps you've replaced, assemble your personal FOSS toolkit, and export
        your migration checklist.
      </p>
    </div>
  </section>

  <main id="main" class="wrap stack-page" tabindex="-1">
    <div v-if="!savedTools.length" class="stack-empty">
      <div class="stack-empty-head">
        <h2>Your stack is empty</h2>
        <p>
          Bookmark tools from the directory, or load a curated starter kit below to begin your
          migration.
        </p>
      </div>

      <div class="starter-kits-grid">
        <button
          v-for="kit in STARTER_KITS"
          :key="kit.id"
          type="button"
          class="starter-kit-btn"
          @click="loadKit(kit.id)"
        >
          <div class="starter-kit-top">
            <span class="starter-kit-name">{{ kit.name }}</span>
            <span class="starter-kit-count">{{ kit.toolIds.length }} apps</span>
          </div>
          <p class="starter-kit-desc">{{ kit.tagline }}</p>
          <span class="starter-kit-cta">
            <AppIcon name="add-01" :size="14" /> Load kit
          </span>
        </button>
      </div>

      <div class="stack-browse-cta">
        <RouterLink to="/" class="filter-btn" style="--pill-color: var(--text)">
          <AppIcon name="grid-view" :size="14" /> Browse all {{ catalog.tools.length ? `${catalog.tools.length} ` : "" }}tools
        </RouterLink>
      </div>
    </div>

    <template v-else>
      <div class="stack-summary-grid">
        <div class="stack-stat-card">
          <span class="stack-stat-label">Open-Source Tools</span>
          <span class="stack-stat-value">{{ savedTools.length }}</span>
        </div>
        <div class="stack-stat-card">
          <span class="stack-stat-label">Proprietary Apps Replaced</span>
          <span class="stack-stat-value stack-replaced-count">{{ replacedApps.length }}</span>
        </div>
        <div class="stack-stat-card">
          <span class="stack-stat-label">Setup Mix</span>
          <span class="stack-stat-sub">
            {{ difficultyStats.easy }} easy · {{ difficultyStats.medium }} medium ·
            {{ difficultyStats.hard }} hard
          </span>
        </div>
      </div>

      <div class="stack-toolbar">
        <div class="stack-replaced-chips">
          <span class="stack-replaced-label">Ditched:</span>
          <span v-for="app in replacedApps.slice(0, 8)" :key="app" class="stack-ditched-chip">
            {{ app }}
          </span>
          <span v-if="replacedApps.length > 8" class="stack-ditched-more">
            +{{ replacedApps.length - 8 }} more
          </span>
        </div>
        <div class="stack-toolbar-actions">
          <button type="button" class="stack-export-md-btn" @click="exportMarkdown">
            <AppIcon name="copy-01" :size="14" /> Export Markdown
          </button>
          <button type="button" class="stack-clear-btn" @click="stack.clear()">
            <AppIcon name="delete-02" :size="14" /> Clear
          </button>
        </div>
      </div>

      <TransitionGroup name="stack-list" tag="div" class="stack-list">
        <div v-for="tool in savedTools" :key="tool.id" class="stack-tool-row">
          <RouterLink :to="`/tool/${tool.id}`" class="stack-tool-main">
            <img v-if="tool.logo" :src="tool.logo" :alt="tool.name" class="stack-tool-logo" />
            <div class="stack-tool-info">
              <div class="stack-tool-title-row">
                <span class="stack-tool-name">{{ tool.name }}</span>
                <span class="stack-tool-swap">
                  <span class="strike">{{ tool.insteadOf }}</span>
                  <AppIcon name="arrow-right-01" :size="12" />
                  <span>{{ tool.name }}</span>
                </span>
              </div>
              <p class="stack-tool-hook">{{ tool.hook }}</p>
            </div>
          </RouterLink>
          <div class="stack-tool-actions">
            <span
              class="stack-tool-cat"
              :style="{ '--pill-color': catalog.categories[tool.category]?.color || '#888' }"
            >
              {{ catalog.categories[tool.category]?.label || tool.category }}
            </span>
            <button
              type="button"
              class="stack-remove-btn"
              :aria-label="`Remove ${tool.name} from stack`"
              @click="removeTool(tool.id, tool.name)"
            >
              <AppIcon name="cancel-01" :size="14" />
            </button>
          </div>
        </div>
      </TransitionGroup>

      <div class="stack-kits-footer">
        <span class="stack-kits-footer-label">Add more with a starter kit:</span>
        <button
          v-for="kit in STARTER_KITS"
          :key="kit.id"
          type="button"
          class="starter-kit-pill"
          @click="loadKit(kit.id)"
        >
          <AppIcon name="add-01" :size="12" /> {{ kit.name }}
        </button>
      </div>
    </template>
  </main>
  </div>
</template>
