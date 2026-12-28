import { defineStore } from "pinia";

const STACK_STORAGE_KEY = "swapfoss-my-stack-v1";

export interface StarterKit {
  id: string;
  name: string;
  tagline: string;
  toolIds: string[];
}

export const STARTER_KITS: StarterKit[] = [
  {
    id: "cord-cutter",
    name: "Cord-Cutter Media Kit",
    tagline: "Ditch Netflix, Spotify, and YouTube tracking in one weekend.",
    toolIds: ["jellyfin", "streamio", "metrolist", "freetube", "newpipe"],
  },
  {
    id: "privacy-shield",
    name: "Zero-Trust Privacy Shield",
    tagline: "Passwords, 2FA, encrypted notes, and email aliases under your control.",
    toolIds: ["bitwarden", "ente-auth", "simplelogin", "notesnook", "session"],
  },
  {
    id: "self-host-home",
    name: "Weekend Homelab Starter",
    tagline: "Photos, cloud drive, smart home, and network-wide ad blocking.",
    toolIds: ["umbrel", "immich", "nextcloud", "home-assistant", "pihole"],
  },
];

function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(STACK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function saveIds(ids: string[]) {
  try {
    localStorage.setItem(STACK_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export const useStackStore = defineStore("stack", {
  state: () => ({
    ids: loadSavedIds() as string[],
  }),
  getters: {
    count: (s) => s.ids.length,
    has: (s) => (id: string) => s.ids.includes(id),
  },
  actions: {
    toggle(id: string): boolean {
      const idx = this.ids.indexOf(id);
      if (idx >= 0) {
        this.ids.splice(idx, 1);
        saveIds(this.ids);
        return false;
      }
      this.ids.push(id);
      saveIds(this.ids);
      return true;
    },
    addMany(toolIds: string[]) {
      const set = new Set(this.ids);
      toolIds.forEach((id) => set.add(id));
      this.ids = [...set];
      saveIds(this.ids);
    },
    clear() {
      this.ids = [];
      saveIds(this.ids);
    },
  },
});
