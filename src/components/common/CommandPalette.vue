<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useCatalogStore } from "@/stores/catalog";
import { useStackStore } from "@/stores/stack";
import AppIcon from "@/components/common/AppIcon.vue";
import type { IconName } from "@/icons";

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ close: [] }>();

const router = useRouter();
const catalog = useCatalogStore();
const stack = useStackStore();

const query = ref("");
const activeIndex = ref(0);
const inputRef = ref<HTMLInputElement | null>(null);

interface PaletteItem {
  id: string;
  section: "Pages" | "Tools" | "Categories";
  label: string;
  sublabel: string;
  icon?: IconName;
  logo?: string;
  accent?: string;
  badge?: string;
  action: () => void;
}

const pageItems = computed<PaletteItem[]>(() => [
  {
    id: "page-browse",
    section: "Pages",
    label: "Browse Directory",
    sublabel: "All open-source swaps and filters",
    icon: "grid-view",
    action: () => router.push("/"),
  },
  {
    id: "page-stack",
    section: "Pages",
    label: "My Swap Stack",
    sublabel: `${stack.count} saved tool${stack.count === 1 ? "" : "s"} & migration progress`,
    icon: "star",
    badge: stack.count > 0 ? String(stack.count) : undefined,
    action: () => router.push("/stack"),
  },
  {
    id: "page-batch",
    section: "Pages",
    label: "Batch Export & Post Studio",
    sublabel: "Download carousel ZIPs and multi-platform copy",
    icon: "download-01",
    action: () => router.push("/batch"),
  },
  {
    id: "page-create",
    section: "Pages",
    label: "Create Post",
    sublabel: "Build custom comparison or deep-dive posts",
    icon: "add-01",
    action: () => router.push("/create"),
  },
]);

const results = computed<PaletteItem[]>(() => {
  const q = query.value.trim().toLowerCase();
  const items: PaletteItem[] = [];

  if (!q) {
    items.push(...pageItems.value);
    const featured = catalog.tools.slice(0, 6);
    featured.forEach((t) => {
      const cat = catalog.categories[t.category];
      items.push({
        id: `tool-${t.id}`,
        section: "Tools",
        label: t.name,
        sublabel: `Replaces ${t.insteadOf}`,
        logo: t.logo,
        accent: cat?.color,
        badge: cat?.label || t.category,
        action: () => router.push(`/tool/${t.id}`),
      });
    });
    return items;
  }

  pageItems.value.forEach((p) => {
    if (p.label.toLowerCase().includes(q) || p.sublabel.toLowerCase().includes(q)) {
      items.push(p);
    }
  });

  catalog.tools
    .filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.insteadOf.toLowerCase().includes(q) ||
        t.hook.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q),
    )
    .slice(0, 12)
    .forEach((t) => {
      const cat = catalog.categories[t.category];
      items.push({
        id: `tool-${t.id}`,
        section: "Tools",
        label: t.name,
        sublabel: `Replaces ${t.insteadOf} — ${t.hook}`,
        logo: t.logo,
        accent: cat?.color,
        badge: cat?.label || t.category,
        action: () => router.push(`/tool/${t.id}`),
      });
    });

  catalog.categoryIds.forEach((id) => {
    const cat = catalog.categories[id];
    if (cat && (cat.label.toLowerCase().includes(q) || id.includes(q))) {
      items.push({
        id: `cat-${id}`,
        section: "Categories",
        label: cat.label,
        sublabel: `Filter directory by ${cat.label}`,
        icon: "list-view",
        accent: cat.color,
        action: () => router.push({ path: "/", query: { category: id } }),
      });
    }
  });

  return items;
});

watch(
  () => props.open,
  async (val) => {
    document.body.style.overflow = val ? "hidden" : "";
    if (val) {
      if (!catalog.tools.length) catalog.load();
      query.value = "";
      activeIndex.value = 0;
      await nextTick();
      inputRef.value?.focus();
    }
  },
);

watch(results, () => {
  activeIndex.value = 0;
});

function runItem(item: PaletteItem) {
  item.action();
  emit("close");
}

function onKeydown(e: KeyboardEvent) {
  if (!props.open) return;
  if (e.key === "Escape") {
    e.preventDefault();
    emit("close");
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    if (results.value.length) {
      activeIndex.value = (activeIndex.value + 1) % results.value.length;
    }
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    if (results.value.length) {
      activeIndex.value = (activeIndex.value - 1 + results.value.length) % results.value.length;
    }
  } else if (e.key === "Enter") {
    const item = results.value[activeIndex.value];
    if (item) {
      e.preventDefault();
      runItem(item);
    }
  }
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = "";
});
</script>

<template>
  <Teleport to="body">
    <Transition name="cmd-fade">
      <div
        v-if="open"
        class="cmd-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Quick command palette"
        @click.self="emit('close')"
      >
        <div class="cmd-panel">
          <div class="cmd-input-row">
            <AppIcon name="search-01" :size="16" class="cmd-search-icon" />
            <input
              ref="inputRef"
              v-model="query"
              type="search"
              class="cmd-input"
              placeholder="Jump to a tool, proprietary app, category, or page…"
              aria-label="Command palette search"
              autocomplete="off"
            />
            <kbd class="cmd-kbd">ESC</kbd>
          </div>
          <div class="cmd-list" role="listbox">
            <div v-if="!results.length" class="cmd-empty">
              No matching tools or pages for “{{ query }}”
            </div>
            <button
              v-for="(item, idx) in results"
              :key="item.id"
              type="button"
              role="option"
              :aria-selected="idx === activeIndex"
              class="cmd-item"
              :class="{ active: idx === activeIndex }"
              @mouseenter="activeIndex = idx"
              @click="runItem(item)"
            >
              <span class="cmd-item-leading">
                <img v-if="item.logo" :src="item.logo" alt="" class="cmd-item-logo" />
                <AppIcon v-else-if="item.icon" :name="item.icon" :size="15" />
              </span>
              <span class="cmd-item-text">
                <span class="cmd-item-label">{{ item.label }}</span>
                <span class="cmd-item-sub">{{ item.sublabel }}</span>
              </span>
              <span
                v-if="item.badge"
                class="cmd-item-badge"
                :style="item.accent ? { '--badge-accent': item.accent } : undefined"
              >
                {{ item.badge }}
              </span>
              <span class="cmd-item-section">{{ item.section }}</span>
            </button>
          </div>
          <div class="cmd-footer">
            <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
            <span><kbd>↵</kbd> open</span>
            <span><kbd>esc</kbd> close</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
