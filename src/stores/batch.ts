import { defineStore } from "pinia";
import type { CardStyle, PresetKey } from "@/export/presets";

export const PIN = "swapfoss2026";
export const PIN_FILL_KEY = "swapfoss-fill-pin";
const BRAND_KEY = "swapfoss-brand-handle";

function loadBrand(): string {
  try {
    return localStorage.getItem(BRAND_KEY) || "SwapFOSS";
  } catch {
    return "SwapFOSS";
  }
}

export const useBatchStore = defineStore("batch", {
  state: () => ({
    presets: {} as Record<string, PresetKey>,
    themes: {} as Record<string, boolean>,
    styles: {} as Record<string, CardStyle>,
    bulkPreset: "linkedin" as PresetKey,
    bulkTheme: false,
    bulkStyle: "editorial" as CardStyle,
    brandHandle: loadBrand(),
    pinRemember: false,
  }),
  getters: {
    presetFor: (s) => (id: string): PresetKey => s.presets[id] ?? "linkedin",
    themeFor: (s) => (id: string): boolean => s.themes[id] ?? false,
    styleFor: (s) => (id: string): CardStyle => s.styles[id] ?? "editorial",
  },
  actions: {
    setBrandHandle(val: string) {
      this.brandHandle = val.trim() || "SwapFOSS";
      try {
        localStorage.setItem(BRAND_KEY, this.brandHandle);
      } catch {
        // Ignore storage errors
      }
    },
    setPreset(id: string, key: PresetKey) {
      this.presets[id] = key;
    },
    toggleTheme(id: string) {
      this.themes[id] = !this.themes[id];
    },
    setStyle(id: string, style: CardStyle) {
      this.styles[id] = style;
    },
    setBulkPreset(key: PresetKey, ids: string[]) {
      this.bulkPreset = key;
      ids.forEach((id) => (this.presets[id] = key));
    },
    setBulkTheme(on: boolean, ids: string[]) {
      this.bulkTheme = on;
      ids.forEach((id) => (this.themes[id] = on));
    },
    setBulkStyle(style: CardStyle, ids: string[]) {
      this.bulkStyle = style;
      ids.forEach((id) => (this.styles[id] = style));
    },
    setPinRemember(on: boolean) {
      this.pinRemember = on;
      sessionStorage.setItem(PIN_FILL_KEY, on ? "1" : "0");
    },
    restorePinRemember() {
      this.pinRemember = sessionStorage.getItem(PIN_FILL_KEY) === "1";
    },
  },
});
