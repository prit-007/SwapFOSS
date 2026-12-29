<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { PRESETS, type CardStyle, type PresetKey } from "@/export/presets";
import { introCardHTML, outroCardHTML, toolCardHTML } from "@/export/cards";
import { buildSlides, deepCardHTML, type PostSlide } from "@/export/deep-cards";
import AppIcon from "@/components/common/AppIcon.vue";
import type { Categories, Post, Tool } from "@/types";

const props = defineProps<{
  post: Post;
  tools: Tool[];
  categories: Categories;
  presetKey: PresetKey;
  lightTheme: boolean;
  cardStyle: CardStyle;
  brandHandle: string;
}>();

const slideIdx = ref(0);
const boxRef = ref<HTMLElement | null>(null);
const boxWidth = ref(340);

const slides = computed<PostSlide[]>(() => buildSlides(props.post));
const currentSlide = computed(() => slides.value[slideIdx.value] || slides.value[0]);
const preset = computed(() => PRESETS[props.presetKey] ?? PRESETS.linkedin);
const scale = computed(() => Math.min(1, boxWidth.value / preset.value.width));
const stageHeight = computed(() => Math.round(preset.value.height * scale.value));

const toolMap = computed(() => new Map(props.tools.map((t) => [t.id, t])));

const html = computed(() => {
  const s = currentSlide.value;
  if (!s) return "";
  const total = slides.value.length;
  const index = slideIdx.value + 1;

  if (s.type === "intro") {
    return introCardHTML(
      props.post,
      preset.value,
      props.lightTheme,
      total,
      props.tools,
      props.cardStyle,
      props.brandHandle,
    );
  }
  if (s.type === "outro") {
    return outroCardHTML(
      props.post,
      preset.value,
      props.lightTheme,
      total,
      props.cardStyle,
      props.brandHandle,
    );
  }
  const tool = toolMap.value.get(s.tool);
  if (!tool) return "";
  const cat = props.categories[tool.category] || { label: tool.category, color: "#FF5A5F" };
  if (s.type === "deep") {
    return deepCardHTML(s.part, tool, cat, {
      index,
      total,
      preset: preset.value,
      light: props.lightTheme,
      cardStyle: props.cardStyle,
      brandHandle: props.brandHandle,
    });
  }
  return toolCardHTML(
    tool,
    cat,
    preset.value,
    props.lightTheme,
    { index, total },
    props.cardStyle,
    props.brandHandle,
  );
});

function prevSlide() {
  slideIdx.value = (slideIdx.value - 1 + slides.value.length) % slides.value.length;
}
function nextSlide() {
  slideIdx.value = (slideIdx.value + 1) % slides.value.length;
}

let observer: ResizeObserver | null = null;
function measure() {
  if (boxRef.value && boxRef.value.clientWidth > 0) {
    boxWidth.value = boxRef.value.clientWidth;
  }
}

watch(() => props.post.id, () => {
  slideIdx.value = 0;
});

onMounted(() => {
  measure();
  if (typeof ResizeObserver !== "undefined" && boxRef.value) {
    observer = new ResizeObserver(measure);
    observer.observe(boxRef.value);
  }
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="batch-live-preview">
    <div class="batch-live-bar">
      <span class="batch-live-tag">Live render · {{ cardStyle }}</span>
      <div class="batch-live-nav">
        <button
          type="button"
          class="batch-live-btn"
          aria-label="Previous slide preview"
          @click="prevSlide"
        >
          <AppIcon name="arrow-left-01" :size="13" />
        </button>
        <span class="batch-live-counter">{{ slideIdx + 1 }} / {{ slides.length }}</span>
        <button
          type="button"
          class="batch-live-btn"
          aria-label="Next slide preview"
          @click="nextSlide"
        >
          <AppIcon name="arrow-right-01" :size="13" />
        </button>
      </div>
    </div>
    <div
      ref="boxRef"
      class="batch-live-viewport"
      :style="{ height: `${stageHeight}px` }"
    >
      <div
        class="batch-live-scaler"
        :style="{
          width: `${preset.width}px`,
          height: `${preset.height}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }"
        v-html="html"
      ></div>
    </div>
  </div>
</template>
