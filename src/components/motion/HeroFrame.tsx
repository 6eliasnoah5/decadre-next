"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionCapability } from "@/hooks/useMotionCapability";
import { useAppStore } from "@/store/useAppStore";

gsap.registerPlugin(ScrollTrigger);

// Foto im Rahmen, das vor den grossen Woertern im Hero liegt. Das Foto
// haengt am Rahmen und wandert beim Ziehen mit. Technisch liegt es
// buehnengross hinter clip-path, damit der Rahmen beim Scrollen ohne Sprung
// aufgehen kann. Die Lage steht als --fx/--fy/--fw/--fh (Prozent der Buehne)
// am Rahmen-Elternelement. Startwerte stehen im CSS, ohne JS ist es also
// einfach ein festes Bild.
//
// Ziehen verschiebt, die Ecke unten rechts aendert die Groesse, ein Klick
// wechselt das Foto ([data-photo]). Tastatur: Pfeile verschieben, mit
// Umschalttaste aendern sie die Groesse. Beim Scrollen waechst der Rahmen
// auf die volle Buehne und zeigt das ganze Foto (nicht bei reduced motion).

type Rect = { x: number; y: number; w: number; h: number };

type Point = { x: number; y: number };

// Startlage des Rahmens, entspricht den Startwerten in globals.css.
const WIDE: Rect = { x: 0.5, y: 0.13, w: 0.46, h: 0.47 };
const NARROW: Rect = { x: 0.2, y: 0.12, w: 0.75, h: 0.36 };
// Welche Stelle des Fotos im Rahmen steht (linke obere Ecke, Anteil der
// Buehne), je Foto in der Reihenfolge von [data-photo].
const WIDE_CROPS: Point[] = [{ x: 0.5, y: 0.33 }, { x: 0.2, y: 0.1 }];
const NARROW_CROPS: Point[] = [{ x: 0.14, y: 0.36 }, { x: 0.1, y: 0.12 }];
const MIN_W = 0.14;
const MIN_H = 0.12;
const STEP = 0.03;
const HANDLE = 36; // Griffflaeche der Ecke in px
const OPEN_AT = 0.75; // Anteil des Scrollwegs, nach dem der Rahmen ganz offen ist

const clamp = gsap.utils.clamp;
const two = (n: number) => String(Math.round(n * 100)).padStart(2, "0");

export default function HeroFrame({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  /** Fotos mit [data-photo], das erste mit data-active */
  children: ReactNode;
}) {
  const { reducedMotion } = useMotionCapability();
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLButtonElement>(null);
  const posRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const frame = frameRef.current;
    if (!root || !frame) return;
    const narrow = window.matchMedia("(max-width: 700px), (max-aspect-ratio: 1/1)");
    const home = () => (narrow.matches ? NARROW : WIDE);
    const crops = () => (narrow.matches ? NARROW_CROPS : WIDE_CROPS);
    const photos = Array.from(root.querySelectorAll<HTMLElement>("[data-photo]"));

    const rect: Rect = { ...home() };
    let photo = 0;
    let open = 0;

    const showPhoto = (index: number) => {
      photo = index;
      photos.forEach((el, i) => el.toggleAttribute("data-active", i === index));
    };

    const render = () => {
      const x = rect.x * (1 - open);
      const y = rect.y * (1 - open);
      const w = rect.w + (1 - rect.w) * open;
      const h = rect.h + (1 - rect.h) * open;
      root.style.setProperty("--fx", `${x * 100}%`);
      root.style.setProperty("--fy", `${y * 100}%`);
      root.style.setProperty("--fw", `${w * 100}%`);
      root.style.setProperty("--fh", `${h * 100}%`);
      // Foto mitfuehren: der Ausschnitt im Rahmen bleibt gleich. Rechts und
      // unten nie ueber das Foto hinaus (nach Groessenaenderung).
      const crop = crops()[photo] ?? { x: 0, y: 0 };
      const dx = (rect.x - Math.min(crop.x, 1 - rect.w)) * (1 - open);
      const dy = (rect.y - Math.min(crop.y, 1 - rect.h)) * (1 - open);
      root.style.setProperty("--px", `${dx * 100}%`);
      root.style.setProperty("--py", `${dy * 100}%`);
      root.dataset.flip = y + h > 0.94 ? "true" : "false";
      if (posRef.current) posRef.current.textContent = `x ${two(x)} y ${two(y)}`;
    };
    const fit = () => {
      rect.w = clamp(MIN_W, 1, rect.w);
      rect.h = clamp(MIN_H, 1, rect.h);
      rect.x = clamp(0, 1 - rect.w, rect.x);
      // nicht unter den Header schieben
      const stageH = (frame.offsetParent as HTMLElement | null)?.clientHeight ?? 0;
      const headerH = document.getElementById("header")?.offsetHeight ?? 0;
      const top = stageH ? headerH / stageH : 0;
      rect.h = Math.min(rect.h, 1 - top);
      rect.y = clamp(top, 1 - rect.h, rect.y);
      render();
    };
    const onBreakpoint = () => {
      gsap.killTweensOf(rect);
      Object.assign(rect, home());
      render();
    };
    narrow.addEventListener("change", onBreakpoint);

    // ---------- Zeiger ----------
    let drag: { id: number; px: number; py: number; from: Rect; resize: boolean } | null = null;
    let moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || drag) return;
      gsap.killTweensOf(rect);
      const r = frame.getBoundingClientRect();
      drag = {
        id: e.pointerId,
        px: e.clientX,
        py: e.clientY,
        from: { ...rect },
        resize: r.right - e.clientX < HANDLE && r.bottom - e.clientY < HANDLE,
      };
      moved = false;
      frame.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.px;
      const dy = e.clientY - drag.py;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      // Bezug ist die Buehne; .hero__lens selbst hat keine eigene Hoehe
      const stage = frame.offsetParent;
      if (!stage) return;
      const fx = dx / stage.clientWidth;
      const fy = dy / stage.clientHeight;
      if (drag.resize) {
        rect.w = clamp(MIN_W, 1 - rect.x, drag.from.w + fx);
        rect.h = clamp(MIN_H, 1 - rect.y, drag.from.h + fy);
      } else {
        rect.x = drag.from.x + fx;
        rect.y = drag.from.y + fy;
      }
      fit();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === drag?.id) drag = null;
    };
    // Klick ohne Ziehen (auch Enter und Leertaste): naechstes Foto
    const onClick = () => {
      if (moved) {
        moved = false;
        return;
      }
      showPhoto((photo + 1) % photos.length);
      render();
    };

    // ---------- Tastatur ----------
    const onKey = (e: KeyboardEvent) => {
      const dir: Record<string, [number, number]> = {
        ArrowLeft: [-STEP, 0],
        ArrowRight: [STEP, 0],
        ArrowUp: [0, -STEP],
        ArrowDown: [0, STEP],
      };
      const d = dir[e.key];
      moved = false;
      if (!d || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      gsap.killTweensOf(rect);
      if (e.shiftKey) {
        rect.w = Math.min(rect.w + d[0], 1 - rect.x);
        rect.h = Math.min(rect.h + d[1], 1 - rect.y);
      } else {
        rect.x += d[0];
        rect.y += d[1];
      }
      fit();
    };

    frame.addEventListener("pointerdown", onDown);
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerup", onUp);
    frame.addEventListener("pointercancel", onUp);
    frame.addEventListener("click", onClick);
    frame.addEventListener("keydown", onKey);

    // ---------- Oeffnen beim Scrollen, Auftritt ----------
    let trigger: ScrollTrigger | null = null;
    let stopReady = () => {};
    if (!reducedMotion) {
      const ease = gsap.parseEase("power2.inOut");
      const update = (progress: number) => {
        open = ease(Math.min(1, progress / OPEN_AT));
        root.dataset.open = open > 0.02 ? "true" : "false";
        render();
      };
      trigger = ScrollTrigger.create({
        trigger: root.closest("section"),
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => update(self.progress),
        onRefresh: (self) => update(self.progress),
      });

      const enter = () => {
        const to = { ...home() };
        Object.assign(rect, { x: to.x + to.w / 2, y: to.y, w: 0, h: to.h });
        gsap.to(rect, { ...to, duration: 1.2, delay: 0.5, ease: "expo.inOut", onUpdate: render });
      };
      render();
      if (useAppStore.getState().isReady) enter();
      else {
        rect.w = 0;
        render();
        stopReady = useAppStore.subscribe((s) => {
          if (!s.isReady) return;
          stopReady();
          enter();
        });
      }
    } else {
      render();
    }

    return () => {
      stopReady();
      trigger?.kill();
      gsap.killTweensOf(rect);
      narrow.removeEventListener("change", onBreakpoint);
      frame.removeEventListener("pointerdown", onDown);
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerup", onUp);
      frame.removeEventListener("pointercancel", onUp);
      frame.removeEventListener("click", onClick);
      frame.removeEventListener("keydown", onKey);
      delete root.dataset.open;
      delete root.dataset.flip;
      ["--fx", "--fy", "--fw", "--fh", "--px", "--py"].forEach((v) => root.style.removeProperty(v));
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="hero__lens">
      <div className="hero__under" aria-hidden="true">{children}</div>
      <button ref={frameRef} type="button" className="frame" aria-label={label} data-cursor="none">
        <span className="frame__corners" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="frame__label" aria-hidden="true">
          <span>{hint}</span>
          <span ref={posRef} className="frame__pos" />
        </span>
      </button>
    </div>
  );
}
