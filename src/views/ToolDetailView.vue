<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { useCatalogStore } from "@/stores/catalog";
import { useStackStore } from "@/stores/stack";
import { useToast } from "@/composables/useToast";
import { formatStars } from "@/utils/formatStars";
import { PRIMARY_TAG_MAP } from "@/data/tags";
import AppIcon from "@/components/common/AppIcon.vue";
import LoadError from "@/components/common/LoadError.vue";
import Lightbox from "@/components/browse/Lightbox.vue";
import { toolSEO, useSEO } from "@/composables/useSEO";
import { safeHref } from "@/utils/safeUrl";
import type { Tool } from "@/types";

const route = useRoute();
const catalog = useCatalogStore();
const stack = useStackStore();
const toast = useToast();

const toolId = computed(() => (route.params.id as string) || "");
const tool = computed<Tool | null>(
  () => catalog.tools.find((t) => t.id === toolId.value) || null,
);
const safeLink = computed(() => (tool.value ? safeHref(tool.value.link) : undefined));
const safeRepo = computed(() => (tool.value && tool.value.repo ? safeHref(tool.value.repo) : undefined));
const cat = computed(() =>
  tool.value
    ? catalog.categories[tool.value.category] || { label: tool.value.category, color: "#FF5A5F" }
    : { label: "", color: "#FF5A5F" },
);

const inStack = computed(() => (tool.value ? stack.has(tool.value.id) : false));
const completedSteps = reactive<Record<number, boolean>>({});
const lightboxTool = ref<Tool | null>(null);

const setupSteps = computed(() => {
  if (!tool.value) return [];
  if (tool.value.setupSteps?.length) return tool.value.setupSteps;
  return [
    `Visit ${tool.value.link.replace(/^https?:\/\//, "")}`,
    tool.value.setup || "Follow the official installation guide",
  ];
});

const relatedTools = computed(() => {
  if (!tool.value) return [];
  return catalog.tools
    .filter((t) => t.category === tool.value!.category && t.id !== tool.value!.id)
    .slice(0, 3);
});

const tags = computed(() =>
  (tool.value?.tags || [])
    .map((id) => PRIMARY_TAG_MAP[id])
    .filter((m): m is NonNullable<typeof m> => Boolean(m)),
);

function toggleStep(idx: number) {
  completedSteps[idx] = !completedSteps[idx];
}

function toggleStack() {
  if (!tool.value) return;
  const added = stack.toggle(tool.value.id);
  toast.show(
    added ? `${tool.value.name} added to My Stack` : `${tool.value.name} removed from My Stack`,
    { icon: added ? "tick-04" : "delete-02" },
  );
}

async function copySummary() {
  if (!tool.value) return;
  const text = `${tool.value.name} (replaces ${tool.value.insteadOf}) — ${tool.value.hook}\n${tool.value.link}`;
  try {
    await navigator.clipboard.writeText(text);
    toast.show("Swap summary copied", { icon: "copy-01" });
  } catch {
    toast.show("Clipboard blocked", { tone: "error" });
  }
}

watch(toolId, () => {
  Object.keys(completedSteps).forEach((k) => delete completedSteps[Number(k)]);
});

// Per-page SEO meta tags for the tool dossier.
watch(
  tool,
  (t) => {
    if (t) useSEO(toolSEO(t));
  },
  { immediate: true },
);

onMounted(() => {
  if (!catalog.tools.length) catalog.load();
});
</script>

<template>
  <main id="main" class="wrap dossier-page" tabindex="-1">
    <LoadError v-if="catalog.error" what="tool dossier" @retry="catalog.load()" />

    <div v-else-if="catalog.loading" class="dossier-loading">
      <div class="skel-card" style="height: 360px"></div>
    </div>

    <div v-else-if="!tool" class="empty-state">
      <p class="empty-state-title">Tool not found</p>
      <p class="empty-state-sub">We couldn't find an open-source tool with id “{{ toolId }}”.</p>
      <RouterLink to="/" class="filter-btn" style="--pill-color: var(--text)">
        <AppIcon name="arrow-left-01" :size="14" /> Back to directory
      </RouterLink>
    </div>

    <template v-else>
      <nav class="dossier-breadcrumb" aria-label="Breadcrumb">
        <RouterLink to="/" class="dossier-crumb-link">
          <AppIcon name="arrow-left-01" :size="14" /> Directory
        </RouterLink>
        <span class="dossier-crumb-sep">/</span>
        <RouterLink
          :to="{ path: '/', query: { category: tool.category } }"
          class="dossier-crumb-link"
          :style="{ color: cat.color }"
        >
          {{ cat.label }}
        </RouterLink>
        <span class="dossier-crumb-sep">/</span>
        <span class="dossier-crumb-current">{{ tool.name }}</span>
      </nav>

      <section class="dossier-hero" :style="{ '--cat-color': cat.color }">
        <div class="dossier-hero-info">
          <div class="dossier-identity">
            <img v-if="tool.logo" :src="tool.logo" :alt="`${tool.name} logo`" class="dossier-logo" />
            <div>
              <div class="dossier-instead">
                <span class="strike">{{ tool.insteadOf }}</span>
                <AppIcon name="arrow-right-01" :size="15" />
                <span class="dossier-cat-pill" :style="{ color: cat.color }">{{ cat.label }}</span>
              </div>
              <h1 class="dossier-title">{{ tool.name }}</h1>
            </div>
          </div>

          <p class="dossier-hook">{{ tool.hook }}</p>
          <p v-if="tool.details" class="dossier-details">{{ tool.details }}</p>

          <div class="dossier-actions">
            <button
              type="button"
              class="dossier-stack-btn"
              :class="{ active: inStack }"
              @click="toggleStack"
            >
              <AppIcon :name="inStack ? 'tick-04' : 'add-01'" :size="15" />
              {{ inStack ? "In My Stack" : "Add to My Stack" }}
            </button>
            <a
              v-if="safeLink"
              :href="safeLink"
              target="_blank"
              rel="noopener"
              class="dossier-action-btn primary"
            >
              <AppIcon name="external-link" :size="15" /> Visit Site
            </a>
            <a
              v-if="safeRepo"
              :href="safeRepo"
              target="_blank"
              rel="noopener"
              class="dossier-action-btn"
            >
              <AppIcon name="github-01" :size="15" /> Source
            </a>
            <RouterLink
              :to="{ path: '/card', query: { tool: tool.id } }"
              class="dossier-action-btn"
            >
              <AppIcon name="download-01" :size="15" /> PNG Card
            </RouterLink>
            <button type="button" class="dossier-action-btn" @click="copySummary">
              <AppIcon name="copy-01" :size="15" /> Copy
            </button>
          </div>

          <div class="dossier-specs">
            <div class="dossier-spec">
              <span class="dossier-spec-k">Difficulty</span>
              <span class="dossier-spec-v" style="text-transform: capitalize">{{ tool.difficulty }}</span>
            </div>
            <div class="dossier-spec">
              <span class="dossier-spec-k">Setup</span>
              <span class="dossier-spec-v">{{ tool.setup }}</span>
            </div>
            <div v-if="tool.stars" class="dossier-spec">
              <span class="dossier-spec-k">GitHub Stars</span>
              <span class="dossier-spec-v">★ {{ formatStars(tool.stars) }}</span>
            </div>
            <div v-if="tags.length" class="dossier-spec">
              <span class="dossier-spec-k">Architecture</span>
              <span class="dossier-spec-v">{{ tags.map((t) => t.label).join(" · ") }}</span>
            </div>
          </div>
        </div>

        <div class="dossier-media-frame">
          <div class="dossier-chrome">
            <span></span><span></span><span></span>
            <span class="dossier-chrome-url">{{ tool.link.replace(/^https?:\/\//, "") }}</span>
          </div>
          <div
            v-if="tool.screenshot"
            class="dossier-shot-wrap"
            role="button"
            tabindex="0"
            :aria-label="`Zoom ${tool.name} screenshot`"
            @click="lightboxTool = tool"
            @keydown.enter="lightboxTool = tool"
          >
            <img :src="tool.screenshot" :alt="`${tool.name} screenshot`" class="dossier-shot" />
            <span class="dossier-zoom-hint"><AppIcon name="eye" :size="14" /> Expand</span>
          </div>
          <div v-else class="dossier-shot-empty">
            <span>{{ tool.name }}</span>
          </div>
        </div>
      </section>

      <section class="dossier-grid">
        <div v-if="tool.features?.length || tool.bullets?.length" class="dossier-panel">
          <h2 class="dossier-panel-title">Capabilities</h2>
          <ul v-if="tool.bullets?.length" class="dossier-list">
            <li v-for="(b, i) in tool.bullets" :key="i">
              <AppIcon name="tick-04" :size="15" class="dossier-list-icon" />
              <span>{{ b }}</span>
            </li>
          </ul>
          <div v-if="tool.features?.length" class="dossier-pill-wrap">
            <span v-for="f in tool.features" :key="f" class="feature-pill">{{ f }}</span>
          </div>
        </div>

        <div class="dossier-panel">
          <h2 class="dossier-panel-title">Interactive Setup Checklist</h2>
          <p class="dossier-panel-sub">Click steps as you configure {{ tool.name }}:</p>
          <ol class="dossier-steps">
            <li
              v-for="(step, idx) in setupSteps"
              :key="idx"
              class="dossier-step"
              :class="{ completed: completedSteps[idx] }"
              role="button"
              tabindex="0"
              @click="toggleStep(idx)"
              @keydown.enter="toggleStep(idx)"
              @keydown.space.prevent="toggleStep(idx)"
            >
              <span class="dossier-step-box">
                <AppIcon v-if="completedSteps[idx]" name="tick-04" :size="12" />
                <span v-else>{{ idx + 1 }}</span>
              </span>
              <span class="dossier-step-text">{{ step }}</span>
            </li>
          </ol>
        </div>
      </section>

      <section v-if="relatedTools.length" class="dossier-related">
        <h2 class="dossier-panel-title">More in {{ cat.label }}</h2>
        <div class="dossier-related-grid">
          <RouterLink
            v-for="rel in relatedTools"
            :key="rel.id"
            :to="`/tool/${rel.id}`"
            class="dossier-related-card"
          >
            <img v-if="rel.logo" :src="rel.logo" :alt="rel.name" class="dossier-related-logo" />
            <div>
              <div class="dossier-related-name">{{ rel.name }}</div>
              <div class="dossier-related-sub">Replaces {{ rel.insteadOf }}</div>
            </div>
            <AppIcon name="arrow-right-01" :size="15" class="dossier-related-arrow" />
          </RouterLink>
        </div>
      </section>
    </template>

    <Lightbox
      v-if="lightboxTool"
      :tool="lightboxTool"
      @close="lightboxTool = null"
    />
  </main>
</template>
