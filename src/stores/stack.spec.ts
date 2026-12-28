import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { STARTER_KITS, useStackStore } from "./stack";

describe("useStackStore", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it("toggles tools in and out of the stack and persists to localStorage", () => {
    const store = useStackStore();
    expect(store.count).toBe(0);
    expect(store.has("jellyfin")).toBe(false);

    const added = store.toggle("jellyfin");
    expect(added).toBe(true);
    expect(store.count).toBe(1);
    expect(store.has("jellyfin")).toBe(true);

    // Re-create pinia to verify localStorage persistence
    setActivePinia(createPinia());
    const reloaded = useStackStore();
    expect(reloaded.has("jellyfin")).toBe(true);

    const removed = reloaded.toggle("jellyfin");
    expect(removed).toBe(false);
    expect(reloaded.count).toBe(0);
  });

  it("adds starter kits without duplicating existing tools and clears cleanly", () => {
    const store = useStackStore();
    store.toggle("jellyfin");
    store.addMany(STARTER_KITS[0].toolIds);

    expect(store.has("jellyfin")).toBe(true);
    expect(store.has("metrolist")).toBe(true);
    expect(new Set(store.ids).size).toBe(store.count);

    store.clear();
    expect(store.count).toBe(0);
    expect(localStorage.getItem("swapfoss-my-stack-v1")).toBe("[]");
  });
});
