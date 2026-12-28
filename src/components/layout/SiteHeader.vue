<script setup lang="ts">
import { RouterLink } from "vue-router";
import { useStackStore } from "@/stores/stack";
import AppIcon from "@/components/common/AppIcon.vue";

const emit = defineEmits<{ openPalette: [] }>();
const stack = useStackStore();
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap">
      <RouterLink class="brand" to="/" aria-label="SwapFOSS home">Swap<span>FOSS</span></RouterLink>
      <nav class="site-nav">
        <button
          type="button"
          class="nav-cmd-btn"
          aria-label="Open quick search (Ctrl+K)"
          @click="emit('openPalette')"
        >
          <AppIcon name="search-01" :size="14" />
          <span class="nav-cmd-label">Search</span>
          <kbd class="nav-cmd-kbd">⌘K</kbd>
        </button>
        <RouterLink to="/">Browse</RouterLink>
        <RouterLink to="/stack" class="nav-stack-link">
          My Stack
          <span v-if="stack.count > 0" class="nav-stack-badge">{{ stack.count }}</span>
        </RouterLink>
        <RouterLink to="/batch">Batch export</RouterLink>
        <RouterLink to="/create">Create</RouterLink>
        <a
          href="https://github.com/prit-007/SwapFOSS"
          target="_blank"
          rel="noopener"
          class="nav-gh-link"
          aria-label="GitHub repository"
        >
          <AppIcon name="github-01" /> <span class="nav-gh-text">GitHub</span>
        </a>
      </nav>
    </div>
  </header>
</template>
