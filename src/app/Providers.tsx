"use client";

import { useEffect, type ReactNode } from "react";
import SmoothScroll from "@/providers/SmoothScroll";
import { useMotionCapability } from "@/hooks/useMotionCapability";
import { useAppStore } from "@/store/useAppStore";
import Cursor from "@/components/Cursor";
import PageViews from "@/components/PageViews";

// Gemeinsamer Client-Rahmen fuer beide Root-Layouts (site) und (legal).
// Alles, was seitenweit laeuft (Scroll, Cursor, globaler State), haengt
// hier und nicht doppelt in den Layouts. Das WebGL-Canvas ist derzeit nicht
// eingebunden, siehe src/components/canvas/Scene.tsx.
export default function Providers({ children }: { children: ReactNode }) {
  const { reducedMotion } = useMotionCapability();
  const setReady = useAppStore((s) => s.setReady);

  // Seite nach dem load-Event einblenden (body.is-loaded) und isReady setzen.
  useEffect(() => {
    const reveal = () => {
      document.body.classList.add("is-loaded");
      setReady(true);
    };
    if (document.readyState === "complete") reveal();
    else window.addEventListener("load", reveal);
    return () => window.removeEventListener("load", reveal);
  }, [setReady]);

  return (
    <>
      {/* Bei reduced motion kein Lenis, nativer Scroll */}
      <SmoothScroll enabled={!reducedMotion} />
      {children}
      {/* Custom-Cursor, nur feiner Zeiger ohne reduced motion */}
      <Cursor />
      {/* Anonyme Aufrufstatistik, ohne Cookies */}
      <PageViews />
    </>
  );
}
