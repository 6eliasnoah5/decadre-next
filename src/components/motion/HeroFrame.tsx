"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionCapability } from "@/hooks/useMotionCapability";
import { useAppStore } from "@/store/useAppStore";

gsap.registerPlugin(ScrollTrigger);

// Foto hinter den grossen Woertern im Hero. Es ist immer ganz zu sehen
// (Seitenverhaeltnis fest, kein Beschnitt) und wird nie ueber seine
// Aufloesung hinaus vergroessert, damit es scharf bleibt.
//
// Ziehen verschiebt, jede der vier Ecken aendert die Groesse, ein Klick
// wechselt das Foto ([data-photo]). Tastatur: Pfeile verschieben, mit
// Umschalttaste aendern sie die Groesse, Enter wechselt.
//
// Hier nur Schwarz-Weiss-Fotos: Die Schrift mischt sich mit dem Foto
// (difference) und wuerde auf Farbe fremde Farben ergeben.
//
// Startlage und -groesse stehen nur im CSS (.frame). Ziehen schreibt left und
// top, erst eine Groessenaenderung auch width; nach einem Wechsel des Layouts
// gilt wieder das CSS.

type Box = { x: number; y: number; w: number };

const MIN_W = 140;
const STEP = 32; // px je Tastendruck
// Auf hochaufloesenden Displays hat ein CSS-Pixel mehrere Bildpunkte. Mehr
// als diese Dehnung ist sichtbar weich, siehe --photo-scale in globals.css.
const MAX_STRETCH = 1.5;

const clamp = gsap.utils.clamp;
const two = (n: number) => String(Math.round(n * 100)).padStart(2, "0");

export default function HeroFrame({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  /** Fotos mit [data-photo], width und height; das erste mit data-active */
  children: ReactNode;
}) {
  const { reducedMotion } = useMotionCapability();
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLButtonElement>(null);
  const posRef = useRef<HTMLSpanElement>(null);

  // ---------- Ziehen, Groesse, Tastatur ----------
  useEffect(() => {
    const root = rootRef.current;
    const frame = frameRef.current;
    if (!root || !frame) return;
    const narrow = window.matchMedia("(max-width: 700px), (max-aspect-ratio: 1/1)");
    const photos = Array.from(root.querySelectorAll<HTMLImageElement>("[data-photo]"));
    let photo = 0;
    // von Hand gewaehlte Breite, bleibt ueber einen Fotowechsel erhalten
    let wanted: number | null = null;

    const pixels = () => Number(photos[photo].getAttribute("width"));
    const ratio = () => pixels() / Number(photos[photo].getAttribute("height"));
    const read = (): Box => ({ x: frame.offsetLeft, y: frame.offsetTop, w: frame.offsetWidth });
    const top = () => document.getElementById("header")?.offsetHeight ?? 0;
    const maxWidth = () =>
      Math.min(
        (pixels() * MAX_STRETCH) / Math.max(MAX_STRETCH, window.devicePixelRatio),
        root.clientWidth,
        (root.clientHeight - top()) * ratio(),
      );

    const note = () => {
      const b = read();
      if (posRef.current) {
        posRef.current.textContent = `x ${two(b.x / root.clientWidth)} y ${two(b.y / root.clientHeight)}`;
      }
      // Schildchen nach innen, wenn neben dem Rahmen kein Platz ist (schmal
      // steht es darueber, sonst darunter)
      const tight = narrow.matches ? b.y < top() + 28 : b.y + b.w / ratio() > root.clientHeight - 32;
      root.dataset.flip = String(tight);
    };
    const place = (b: Box) => {
      const w = clamp(MIN_W, maxWidth(), b.w);
      if (wanted !== null) frame.style.width = `${w}px`;
      frame.style.left = `${clamp(0, root.clientWidth - w, b.x)}px`;
      frame.style.top = `${clamp(top(), Math.max(top(), root.clientHeight - w / ratio()), b.y)}px`;
      note();
    };
    const resize = (b: Box) => {
      wanted = b.w;
      place(b);
    };
    const home = () => {
      wanted = null;
      ["left", "top", "width"].forEach((p) => frame.style.removeProperty(p));
      note();
    };
    const onResize = () => 
      frame.style.left ? place({ ...read(), w: wanted ?? frame.offsetWidth }) : note();

    let drag: { id: number; px: number; py: number; from: Box; sx: number; sy: number } | null = null;
    let moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || drag) return;
      // sx/sy: welche Ecke gezogen wird (-1 links/oben, 1 rechts/unten), 0 = Flaeche
      const grip = (e.target as Element).closest<HTMLElement>("[data-grip]")?.dataset.grip ?? "";
      drag = {
        id: e.pointerId,
        px: e.clientX,
        py: e.clientY,
        from: read(),
        sx: grip ? (grip.includes("w") ? -1 : 1) : 0,
        sy: grip ? (grip.includes("n") ? -1 : 1) : 0,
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
      const { from, sx, sy } = drag;
      if (!sx) {
        place({ x: from.x + dx, y: from.y + dy, w: from.w });
        return;
      }
      // Die gegenueberliegende Ecke bleibt stehen. Der Zeiger wird auf die
      // Diagonale projiziert, so folgt die Ecke in beide Richtungen.
      const r = ratio();
      const h = from.w / r;
      const right = from.x + from.w;
      const bottom = from.y + h;
      const roomX = sx < 0 ? right : root.clientWidth - from.x;
      const roomY = sy < 0 ? bottom - top() : root.clientHeight - from.y;
      const grow = (dx * sx * r + dy * sy) / (r + 1 / r);
      const w = clamp(MIN_W, Math.max(MIN_W, Math.min(maxWidth(), roomX, roomY * r)), from.w + grow);
      resize({ x: sx < 0 ? right - w : from.x, y: sy < 0 ? bottom - w / r : from.y, w });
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
      photo = (photo + 1) % photos.length;
      photos.forEach((el, i) => el.toggleAttribute("data-active", i === photo));
      root.style.setProperty("--photo-px", `${pixels()}px`);
      onResize();
    };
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
      const b = read();
      if (e.shiftKey) {
        // rechts und hoch groesser, um die Mitte
        const w = clamp(MIN_W, maxWidth(), b.w + 2 * (d[0] - d[1]));
        resize({ x: b.x - (w - b.w) / 2, y: b.y - (w - b.w) / ratio() / 2, w });
      } else {
        place({ x: b.x + d[0], y: b.y + d[1], w: b.w });
      }
    };

    note();
    narrow.addEventListener("change", home);
    window.addEventListener("resize", onResize);
    frame.addEventListener("pointerdown", onDown);
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerup", onUp);
    frame.addEventListener("pointercancel", onUp);
    frame.addEventListener("click", onClick);
    frame.addEventListener("keydown", onKey);
    return () => {
      narrow.removeEventListener("change", home);
      window.removeEventListener("resize", onResize);
      frame.removeEventListener("pointerdown", onDown);
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerup", onUp);
      frame.removeEventListener("pointercancel", onUp);
      frame.removeEventListener("click", onClick);
      frame.removeEventListener("keydown", onKey);
    };
  }, []);

  // ---------- Auftritt und Scrollen ----------
  useEffect(() => {
    const root = rootRef.current;
    const under = root?.querySelector(".frame__photos");
    if (!root || !under || reducedMotion) return;
    // Das Foto oeffnet sich aus der Mitte, das Motiv bleibt stehen
    const enter = gsap.fromTo(
      under,
      { clipPath: "inset(0% 50% 0% 50%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, delay: 0.4, ease: "expo.inOut", clearProps: "clipPath", paused: true },
    );
    let stopReady = () => {};
    if (useAppStore.getState().isReady) enter.play();
    else {
      stopReady = useAppStore.subscribe((s) => {
        if (!s.isReady) return;
        stopReady();
        enter.play();
      });
    }
    // Beim Scrollen verschieben sich Foto und Schrift gegeneinander
    const shift = gsap.to(root, {
      y: () => root.clientHeight * 0.16,
      ease: "none",
      scrollTrigger: {
        trigger: root.parentElement,
        start: "top top",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    return () => {
      stopReady();
      enter.revert();
      shift.scrollTrigger?.kill();
      shift.revert();
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="hero__lens">
      <button ref={frameRef} type="button" className="frame" aria-label={label} data-cursor="none">
        <span className="frame__photos" aria-hidden="true">{children}</span>
        <span className="frame__grips" aria-hidden="true">
          <i data-grip="nw" /><i data-grip="ne" /><i data-grip="se" /><i data-grip="sw" />
        </span>
        <span className="frame__label" aria-hidden="true">
          <span>{hint}</span>
          <span ref={posRef} className="frame__pos" />
        </span>
      </button>
    </div>
  );
}
