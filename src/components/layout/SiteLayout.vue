<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { RouterView } from "vue-router";
import SiteHeader from "./SiteHeader.vue";
import CommandPalette from "@/components/common/CommandPalette.vue";

const paletteOpen = ref(false);

function onGlobalKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    paletteOpen.value = !paletteOpen.value;
  }
}

onMounted(() => window.addEventListener("keydown", onGlobalKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onGlobalKey));
</script>

<template>
  <SiteHeader @open-palette="paletteOpen = true" />
  <RouterView v-slot="{ Component, route }">
    <Transition name="page-glide" mode="out-in">
      <component :is="Component" :key="route.path" />
    </Transition>
  </RouterView>
  <CommandPalette :open="paletteOpen" @close="paletteOpen = false" />
</template>
