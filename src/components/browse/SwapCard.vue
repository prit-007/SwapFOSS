<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import AppIcon from "@/components/common/AppIcon.vue";
import { useStackStore } from "@/stores/stack";
import { useToast } from "@/composables/useToast";
import { formatStars } from "@/utils/formatStars";
import { PRIMARY_TAG_MAP } from "@/data/tags";
import { safeHref } from "@/utils/safeUrl";
import type { Category, Difficulty, Tool } from "@/types";

const props = defineProps<{
  tool: Tool;
  cat: Category;
  index: number;
  variant?: "grid" | "list";
}>();
const emit = defineEmits<{
  share: [id: string];
  preview: [tool: Tool];
  selectTag: [tag: string];
}>();

const setupOpen = ref(false);
const detailsOpen = ref(false);
const stack = useStackStore();
const toast = useToast();
const inStack = computed(() => stack.has(props.tool.id));
const safeLink = computed(() => safeHref(props.tool.link));

function toggleStack() {
  const added = stack.toggle(props.tool.id);
  toast.show(
    added ? `${props.tool.name} added to My Stack` : `${props.tool.name} removed from My Stack`,
    { icon: added ? "tick-04" : "delete-02" },
  );
}

const isList = computed(() => props.variant === "list");
const hasScreenshot = computed(() => !!props.tool.screenshot);
const hasLogo = computed(() => !!props.tool.logo);
const hasFeatures = computed(() => !!props.tool.features?.length);
const hasSetupSteps = computed(() => !!props.tool.setupSteps?.length);
const hasStars = computed(() => typeof props.tool.stars === "number" && props.tool.stars > 0);

const primaryTags = computed(() => {
  if (!props.tool.tags?.length) return [];
  return props.tool.tags
    .map((tagId) => PRIMARY_TAG_MAP[tagId])
    .filter((meta): meta is NonNullable<typeof meta> => Boolean(meta));
});

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
const difficultyLabel = computed(() => DIFFICULTY_LABELS[props.tool.difficulty]);
const starsLabel = computed(() => formatStars(props.tool.stars ?? 0));

function onPreviewKey(e: KeyboardEvent) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    emit("preview", props.tool);
  }
}
</script>

<template>
  <article
    class="swap-card group relative flex flex-col overflow-hidden rounded-xl border border-white/[0.09] bg-[#13151A] p-4 transition duration-200 ease-out hover:-translate-y-0.5 hover:border-white/[0.2]"
    :class="isList ? 'sm:flex-row sm:items-stretch' : ''"
    :style="{ '--cat-color': cat.color, '--card-index': index }"
    :data-category="tool.category"
    :data-id="tool.id"
  >
    <div
      class="card-media relative overflow-hidden rounded-xl ring-1 ring-white/10"
      :class="[{ 'no-screenshot': !hasScreenshot }, isList ? 'sm:w-72 sm:shrink-0' : '']"
      :data-fallback-text="!hasScreenshot && !hasLogo ? tool.name : ''"
    >
      <img
        v-if="hasScreenshot"
        :src="tool.screenshot"
        :alt="`${tool.name} screenshot`"
        loading="lazy"
        class="screenshot-img"
        tabindex="0"
        role="button"
        :aria-label="`Preview ${tool.name} screenshot`"
        @click="emit('preview', tool)"
        @keydown="onPreviewKey"
      />
      <div
        v-if="hasScreenshot"
        class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
      ></div>
      <div
        v-if="hasScreenshot"
        class="card-preview-hint"
        aria-hidden="true"
      >
        <AppIcon name="eye" :size="13" />
        <span>Preview</span>
      </div>
      <img
        v-if="hasLogo"
        class="logo-badge ring-1 ring-white/20"
        :src="tool.logo"
        :alt="`${tool.name} logo`"
      />
      <div class="card-badges">
        <span class="card-chip card-chip-diff" :data-diff="tool.difficulty">
          {{ difficultyLabel }}
        </span>
        <span v-if="hasStars" class="card-chip card-chip-stars">
          <AppIcon name="star" :size="11" /> {{ starsLabel }}
        </span>
      </div>
    </div>
    <div class="card-body flex flex-1 flex-col gap-3 pt-3">
      <div class="card-title-row">
        <img
          v-if="hasLogo"
          class="card-logo-inline"
          :src="tool.logo"
          :alt="`${tool.name} logo`"
        />
        <div class="card-title-text">
          <div class="card-tags-row">
            <span class="tag">{{ cat.label || tool.category }}</span>
            <div v-if="primaryTags.length" class="card-tag-chips">
              <button
                v-for="t in primaryTags"
                :key="t.id"
                type="button"
                class="card-tag-chip"
                :style="{ '--tag-color': t.color }"
                :title="t.description"
                @click.stop="emit('selectTag', t.id)"
              >
                <AppIcon :name="t.icon" :size="11" />
                <span>{{ t.label }}</span>
              </button>
            </div>
          </div>
          <div class="swap-row">
            <span class="swap-from">{{ tool.insteadOf }}</span>
            <span class="swap-arrow"><AppIcon name="arrow-right-01" /></span>
            <RouterLink :to="`/tool/${tool.id}`" class="swap-to swap-to-link">{{ tool.name }}</RouterLink>
          </div>
        </div>
      </div>
      <p class="hook">{{ tool.hook }}</p>
      <div v-if="hasFeatures" class="feature-pills">
        <span v-for="f in tool.features" :key="f" class="feature-pill">{{ f }}</span>
      </div>
      <div v-if="hasSetupSteps" class="setup-steps">
        <button
          class="setup-toggle"
          type="button"
          :aria-expanded="setupOpen"
          :aria-controls="`setup-${tool.id}`"
          @click="setupOpen = !setupOpen"
        >
          How to use <AppIcon :name="setupOpen ? 'arrow-up-01' : 'arrow-down-01'" />
        </button>
        <div :id="`setup-${tool.id}`" class="setup-body" :class="{ open: setupOpen }">
          <ol>
            <li v-for="(s, i) in tool.setupSteps" :key="i">{{ s }}</li>
          </ol>
        </div>
      </div>
      <div v-if="tool.details" class="details-expand">
        <button
          class="details-toggle"
          type="button"
          :aria-expanded="detailsOpen"
          :aria-controls="`details-${tool.id}`"
          @click="detailsOpen = !detailsOpen"
        >
          {{ detailsOpen ? "Read less" : "Read more" }}
          <AppIcon :name="detailsOpen ? 'arrow-up-01' : 'arrow-down-01'" />
        </button>
        <div :id="`details-${tool.id}`" class="details-body" :class="{ open: detailsOpen }">
          <p>{{ tool.details }}</p>
        </div>
      </div>
      <div class="card-footer">
        <span class="meta">{{ tool.setup }}</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            type="button"
            class="card-stack-btn"
            :class="{ active: inStack }"
            :aria-pressed="inStack"
            @click="toggleStack"
          >
            <AppIcon :name="inStack ? 'tick-04' : 'add-01'" :size="13" />
            <span>{{ inStack ? "In Stack" : "Stack" }}</span>
          </button>
          <button class="share-btn" @click="emit('share', tool.id)">
            <AppIcon name="share-01" /> Share
          </button>
          <a v-if="safeLink" class="link-btn" :href="safeLink" target="_blank" rel="noopener">
            <AppIcon name="external-link" /> Visit
          </a>
        </div>
      </div>
    </div>
  </article>
</template>
