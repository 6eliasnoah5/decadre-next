"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useMotionCapability } from "@/hooks/useMotionCapability";

// Cursor als Sucher: ein Punkt sitzt genau auf dem Zeiger, vier Ecken folgen
// verzoegert. Ueber Links, Buttons und data-cursor="fill" legen sich die
// Ecken um das Element. data-cursor="none" blendet sie aus (Hero-Rahmen, der
// eigene Ecken hat). Eine zentrale Delegation, keine Listener pro Element.
// Alles, was sich pro Frame aendert, wird direkt ans DOM geschrieben.
//
// Nicht gerendert bei Touch oder reduced motion; dann bleibt der native Cursor.

const SIZE = 28;
const PADDING = 6;

export default function Cursor() {
  const { isTouch, reducedMotion } = useMotionCapability();
  if (isTouch || reducedMotion) return null;
  return <CursorFrame />;
}

function CursorFrame() {
  const frameRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Nur mit feinem Zeiger und Hover; sonst bleibt der native Cursor.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const frame = frameRef.current;
    const dot = dotRef.current;
    if (!frame || !dot) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const pointer = { x: 0, y: 0 };
    const cur = { x: 0, y: 0, w: SIZE, h: SIZE };
    let target: Element | null = null;
    let placed = false;

    const setVisible = (visible: boolean) => {
      frame.dataset.visible = dot.dataset.visible = String(visible);
    };
    const tick = (_time: number, delta: number) => {
      if (!placed) return;
      const goal = { x: pointer.x - SIZE / 2, y: pointer.y - SIZE / 2, w: SIZE, h: SIZE };
      if (target?.isConnected) {
        const r = target.getBoundingClientRect();
        goal.x = r.left - PADDING;
        goal.y = r.top - PADDING;
        goal.w = r.width + PADDING * 2;
        goal.h = r.height + PADDING * 2;
      }
      // unabhaengig von der Bildrate
      const k = 1 - Math.exp(-delta / 60);
      cur.x += (goal.x - cur.x) * k;
      cur.y += (goal.y - cur.y) * k;
      cur.w += (goal.w - cur.w) * k;
      cur.h += (goal.h - cur.h) * k;
      frame.style.transform = `translate(${cur.x}px, ${cur.y}px)`;
      frame.style.width = `${cur.w}px`;
      frame.style.height = `${cur.h}px`;
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      if (!placed) {
        cur.x = e.clientX - SIZE / 2;
        cur.y = e.clientY - SIZE / 2;
        placed = true;
      }
      setVisible(true);
    };
    const onOver = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest("[data-cursor], a, button") : null;
      const ink = e.target instanceof Element && e.target.closest(".section--signal") !== null;
      frame.dataset.tone = dot.dataset.tone = ink ? "ink" : "";
      const none = el?.getAttribute("data-cursor") === "none";
      target = none ? null : el;
      frame.dataset.mode = none ? "none" : el ? "fill" : "default";
    };
    // Zeiger verlaesst das Fenster: relatedTarget ist dann null.
    const onOut = (e: PointerEvent) => {
      if (e.relatedTarget) return;
      target = null;
      setVisible(false);
    };

    gsap.ticker.add(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      root.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div ref={frameRef} className="cursor" aria-hidden="true"><i /><i /><i /><i /></div>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
