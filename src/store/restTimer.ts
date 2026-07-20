import { create } from "zustand";

const STORAGE_KEY = "flowforge.restSeconds";
export const REST_OPTIONS = [60, 90, 120, 150, 180];

function loadDuration(): number {
  const stored = Number(localStorage.getItem(STORAGE_KEY));
  return REST_OPTIONS.includes(stored) ? stored : 90;
}

interface RestTimerState {
  endsAt: number | null;
  durationSec: number;
  start: () => void;
  stop: () => void;
  addSeconds: (s: number) => void;
  cycleDuration: () => void;
}

export const useRestTimer = create<RestTimerState>((set, get) => ({
  endsAt: null,
  durationSec: loadDuration(),

  start: () => set({ endsAt: Date.now() + get().durationSec * 1000 }),

  stop: () => set({ endsAt: null }),

  addSeconds: (s) => {
    const { endsAt } = get();
    if (endsAt != null) set({ endsAt: endsAt + s * 1000 });
  },

  cycleDuration: () => {
    const next =
      REST_OPTIONS[(REST_OPTIONS.indexOf(get().durationSec) + 1) % REST_OPTIONS.length];
    localStorage.setItem(STORAGE_KEY, String(next));
    set({ durationSec: next });
  },
}));
