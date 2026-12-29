<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { useCatalogStore } from "@/stores/catalog";
import { useBatchStore } from "@/stores/batch";
import { CARD_STYLES, PRESETS, type CardStyle } from "@/export/presets";
import { toolCardHTML } from "@/export/cards";
import { capturePng } from "@/export/capture";
import { downloadBlob } from "@/export/render";
import StageLoader from "@/components/common/StageLoader.vue";
import LoadError from "@/components/common/LoadError.vue";
import AppIcon from "@/components/common/AppIcon.vue";
import { usePreviewScale } from "@/composables/usePreviewScale";
import { useSEO } from "@/composables/useSEO";
import type { IconName } from "@/icons";

type StatusKey = "idle" | "rendering" | "saved" | "failed";
const STATUS: Record<StatusKey, { icon: IconName; label: string }> = {
  idle: { icon: "download-01", label: "Download PNG" },
  rendering: { icon: "refresh-01", label: "Rendering…" },
  saved: { icon: "tick-04", label: "Saved" },
  failed: { icon: "cancel-01", label: "Failed — retry" },
};

const route = useRoute();
const catalog = useCatalogStore();
const batch = useBatchStore();

const { stage, frameStyle, stageStyle } = usePreviewScale();
const busy = ref(false);
const statusKey = ref<StatusKey>("idle");
const status = computed(() => STATUS[statusKey.value]);
const cardStyle = ref<CardStyle>("editorial");
const lightTheme = ref(false);

const toolId = computed(() => (route.query.tool as string) || "");
const tool = computed(() => catalog.tools.find((t) => t.id === toolId.value) || null);
const cat = computed(() =>
  tool.value
    ? catalog.categories[tool.value.category] || { label: tool.value.category, color: "#888" }
    : null,
);
const html = computed(() =>
  tool.value && cat.value
    ? toolCardHTML(
        tool.value,
        cat.value,
        PRESETS.linkedin,
        lightTheme.value,
        undefined,
        cardStyle.value,
        batch.brandHandle,
      )
    : "",
);

onMounted(() => {
  useSEO({
    title: tool.value
      ? `${tool.value.name} swap card — open-source alternative | SwapFOSS`
      : "Swap Card Generator — post-ready FOSS swap cards | SwapFOSS",
    description:
      tool.value?.hook ||
      "Generate a 1080×1350 post-ready swap card for any open-source tool. Perfect for LinkedIn, Instagram, and X.",
    url: "https://prit-007.github.io/SwapFOSS/card",
    image: tool.value?.screenshot || tool.value?.logo,
  });
  if (!catalog.tools.length) catalog.load();
});
watch(
  () => route.query.tool,
  () => {
    if (!catalog.tools.length) catalog.load();
  },
);

async function download() {
  const node = stage.value?.querySelector(".export-card") as HTMLElement | null;
  if (!node || !tool.value) return;
  busy.value = true;
  statusKey.value = "rendering";
  try {
    const blob = await capturePng(node, 2);
    downloadBlob(blob, `swapfoss-${tool.value.id}.png`);
    statusKey.value = "saved";
  } catch {
    statusKey.value = "failed";
  } finally {
    busy.value = false;
    setTimeout(() => (statusKey.value = "idle"), 1600);
  }
}
</script>

<template>
  <div id="toolbar">
    <RouterLink id="toolbar-back" to="/"><AppIcon name="arrow-left-01" /> Home</RouterLink>
    <select v-model="cardStyle" class="card-tb-select" aria-label="Card look">
      <option v-for="(s, key) in CARD_STYLES" :key="key" :value="key">Look: {{ s.label }}</option>
    </select>
    <button
      type="button"
      class="card-tb-theme"
      :class="{ active: lightTheme }"
      :aria-pressed="lightTheme"
      @click="lightTheme = !lightTheme"
    >
      <AppIcon :name="lightTheme ? 'moon-01' : 'sun-01'" :size="15" />
      <span>{{ lightTheme ? "Light" : "Dark" }}</span>
    </button>
    <button
      id="download-btn"
      :class="`dl-state-${statusKey}`"
      :disabled="busy || !html"
      @click="download"
    >
      <AppIcon
        :name="status.icon"
        :class="{
          'dl-spin': statusKey === 'rendering',
          'dl-check-pop': statusKey === 'saved',
        }"
      />
      {{ status.label }}
    </button>
    <span class="hint">1080×1350 — ready for LinkedIn or Instagram</span>
  </div>
  <div id="stage" ref="stage" tabindex="-1" :style="stageStyle()">
    <LoadError v-if="catalog.error" what="card" @retry="catalog.load()" />
    <StageLoader v-else-if="!html" text="Loading card…" />
    <div v-else class="stage-frame" :style="frameStyle()" v-html="html"></div>
  </div>
</template>

<style>
body:has(#stage) {
  padding: 32px;
}
#toolbar {
  margin-bottom: 24px;
  display: flex;
  gap: 12px;
  align-items: center;
}
#toolbar-back {
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 14px;
  color: var(--text-muted);
  text-decoration: none;
  padding: 10px 6px;
}
#toolbar-back:hover {
  color: var(--text);
}
#download-btn {
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 14px;
  background: var(--text);
  color: var(--bg);
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
}
.hint {
  color: var(--text-faint);
  font-size: 13px;
}
</style>
