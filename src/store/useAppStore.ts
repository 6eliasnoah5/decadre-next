import { create } from "zustand";

// Globaler UI-Zustand, der zwischen unabhaengigen Komponenten geteilt wird.
// Scroll-Position und andere Werte, die sich pro Frame aendern, gehoeren
// NICHT hierher (siehe Scroll-Abstraktion in providers/SmoothScroll.tsx).

type AppState = {
  /** Seite geladen und eingeblendet */
  isReady: boolean;
  setReady: (ready: boolean) => void;

  /** Mobiles Menue offen */
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
};

export const useAppStore = create<AppState>()((set) => ({
  isReady: false,
  setReady: (isReady) => set({ isReady }),

  menuOpen: false,
  setMenuOpen: (menuOpen) => set({ menuOpen }),
}));
