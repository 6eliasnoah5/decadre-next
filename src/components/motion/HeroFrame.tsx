"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionCapability } from "@/hooks/useMotionCapability";
import { getLenis, getScrollY } from "@/providers/SmoothScroll";
import { useAppStore } from "@/store/useAppStore";
import { HERO_PHOTOS, PHOTO_HEIGHT, PHOTO_WIDTH, photoSrc, photoSrcSet } from "@/lib/photos";

gsap.registerPlugin(ScrollTrigger);

// Foto hinter den grossen Woertern im Hero. Es ist immer ganz zu sehen
// (Seitenverhaeltnis fest, kein Beschnitt) und wird nie ueber seine
// Aufloesung hinaus vergroessert, damit es scharf bleibt.
//
// Ziehen verschiebt, jede der vier Ecken (oder zwei Finger) aendert die Groesse, ein Klick
// wechselt das Foto; Balken und Zaehler zeigen, dass es mehrere sind. Daten
// in src/lib/photos.ts, alle im gleichen Format. Tastatur: Pfeile verschieben, mit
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
const RATIO = PHOTO_WIDTH / PHOTO_HEIGHT;
const COUNT = HERO_PHOTOS.length;
const two = (n: number) => String(n).padStart(2, "0");

export default function HeroFrame({
  label,
  hint,
  next,
  alts,
}: {
  label: string;
  hint: string;
  /** Beschriftung des Wechsel-Knopfs */
  next: string;
  /** Beschreibungen in der Reihenfolge von HERO_PHOTOS */
  alts: string[];
}) {
  const { reducedMotion } = useMotionCapability();
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLButtonElement>(null);
  const [photo, setPhoto] = useState(0);
  // Breite des Fotos fuer die Wahl der Datei; undefined = Startlage im CSS
  const [width, setWidth] = useState<number | undefined>();

  // Das naechste Foto schon laden, damit der Wechsel sofort kommt
  useEffect(() => {
    const following = rootRef.current?.querySelectorAll("img")[(photo + 1) % COUNT];
    if (following) following.loading = "eager";
  }, [photo]);

  // ---------- Ziehen, Groesse, Tastatur ----------
  useEffect(() => {
    const root = rootRef.current;
    const frame = frameRef.current;
    if (!root || !frame) return;
    const narrow = window.matchMedia("(max-width: 700px), (max-aspect-ratio: 1/1)");
    const photos = root.querySelectorAll("img");
    let current = 0;
    // von Hand gewaehlte Breite
    let wanted: number | null = null;

    const read = (): Box => ({ x: frame.offsetLeft, y: frame.offsetTop, w: frame.offsetWidth });
    const top = () => document.getElementById("header")?.offsetHeight ?? 0;
    const maxWidth = () =>
      Math.min(
        (PHOTO_WIDTH * MAX_STRETCH) / Math.max(MAX_STRETCH, window.devicePixelRatio),
        root.clientWidth,
        (root.clientHeight - top()) * RATIO,
      );

    const note = () => {
      const b = read();
      // Leiste nach innen, wenn neben dem Rahmen kein Platz ist (schmal steht
      // sie darueber, sonst darunter)
      const tight = narrow.matches ? b.y < top() + 40 : b.y + b.w / RATIO > root.clientHeight - 44;
      root.dataset.flip = String(tight);
    };
    const place = (b: Box) => {
      const w = clamp(MIN_W, maxWidth(), b.w);
      if (wanted !== null) frame.style.width = `${w}px`;
      frame.style.left = `${clamp(0, root.clientWidth - w, b.x)}px`;
      frame.style.top = `${clamp(top(), Math.max(top(), root.clientHeight - w / RATIO), b.y)}px`;
      // waehrend des Ziehens ist die Leiste ausgeblendet, sie soll nicht springen
      if (root.dataset.dragging === undefined) note();
    };
    const resize = (b: Box) => {
      wanted = b.w;
      place(b);
    };
    const home = () => {
      wanted = null;
      setWidth(undefined);
      ["left", "top", "width"].forEach((p) => frame.style.removeProperty(p));
      note();
    };
    const onResize = () => 
      frame.style.left ? place({ ...read(), w: wanted ?? frame.offsetWidth }) : note();

    // ---------- Zeiger ----------
    // Maus und Finger ziehen das Foto immer in jede Richtung; der Browser
    // entscheidet nicht mehr mit, ob gescrollt wird (touch-action: none).
    // Damit das Foto die Seite nicht festhaelt, gibt es das Scrollen weiter:
    // Stoesst es oben oder unten an, scrollt der Rest der Bewegung die Seite,
    // wie bei verschachtelten Scrollflaechen. Zwei Finger aendern die Groesse.
    type Point = { x: number; y: number };
    const points = new Map<number, Point>();
    let mode: "press" | "move" | "corner" | "pinch" | null = null;
    let start: Point = { x: 0, y: 0 }; // Zeiger zu Beginn
    let from: Box = read(); // Rahmen zu Beginn
    let sx = 0; // welche Ecke gezogen wird (-1 links, 1 rechts), 0 = Flaeche
    let sy = 0;
    let spread = 1; // Abstand der Finger zu Beginn
    let scrollFrom = 0;
    let scrolled = 0; // so weit hat diese Geste die Seite gescrollt
    let speed = 0; // geglaettetes Scrolltempo in px je ms
    let last = { y: 0, t: 0 };
    let touch = false;
    let moved = false;
    let frameRequest = 0;

    const middle = (): Point => {
      const all = [...points.values()];
      return { x: all.reduce((n, q) => n + q.x, 0) / all.length, y: all.reduce((n, q) => n + q.y, 0) / all.length };
    };
    const gap = () => {
      const [a, b] = [...points.values()];
      return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    };
    // Geste neu ansetzen: beim Start, und wenn ein Finger dazukommt oder geht
    const begin = (next: typeof mode) => {
      mode = next;
      start = middle();
      from = read();
      scrollFrom = getScrollY();
      scrolled = 0;
      speed = 0;
      last = { y: start.y, t: performance.now() };
      if (next === "pinch") spread = gap();
    };
    const scrollPage = (y: number) => {
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    };

    // hoechstens einmal je Bild, mit dem letzten Stand der Finger
    const update = () => {
      frameRequest = 0;
      if (!mode || !points.size) return;
      const p = middle();
      const dx = p.x - start.x;
      const dy = p.y - start.y;
      if (mode === "press") {
        // Finger zittern beim Tippen, deshalb mehr Spielraum als bei der Maus
        const way = Math.hypot(dx, dy);
        if (way < (touch ? 9 : 4)) return;
        moved = true;
        root.dataset.dragging = "";
        mode = sx ? "corner" : "move";
        // beim Finger den Spielraum abziehen, damit das Foto nicht springt
        if (touch) start = { x: start.x + (dx / way) * 9, y: start.y + (dy / way) * 9 };
        update();
        return;
      }
      if (mode === "pinch") {
        const w = clamp(MIN_W, maxWidth(), (from.w * gap()) / spread);
        const grow = (w - from.w) / 2;
        resize({ x: from.x + dx - grow, y: from.y + dy - grow / RATIO, w });
        return;
      }
      if (mode === "corner") {
        // Die gegenueberliegende Ecke bleibt stehen. Der Zeiger wird auf die
        // Diagonale projiziert, so folgt die Ecke in beide Richtungen.
        const right = from.x + from.w;
        const bottom = from.y + from.w / RATIO;
        const roomX = sx < 0 ? right : root.clientWidth - from.x;
        const roomY = sy < 0 ? bottom - top() : root.clientHeight - from.y;
        const grow = (dx * sx * RATIO + dy * sy) / (RATIO + 1 / RATIO);
        const w = clamp(MIN_W, Math.max(MIN_W, Math.min(maxWidth(), roomX, roomY * RATIO)), from.w + grow);
        resize({ x: sx < 0 ? right - w : from.x, y: sy < 0 ? bottom - w / RATIO : from.y, w });
        return;
      }
      const y = from.y + dy;
      place({ x: from.x + dx, y, w: from.w });
      if (!touch) return;
      const rest = Math.round(frame.offsetTop - y);
      if (rest !== scrolled) {
        scrolled = rest;
        scrollPage(Math.max(0, scrollFrom + rest));
      }
      const now = performance.now();
      if (now > last.t) {
        const v = Math.abs(rest) > 1 ? (last.y - p.y) / (now - last.t) : 0;
        speed = speed * 0.6 + v * 0.4;
        last = { y: p.y, t: now };
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || points.size > 1 || (points.size && !touch)) return;
      getLenis()?.scrollTo(getScrollY(), { immediate: true }); // laufendes Ausrollen anhalten
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      frame.setPointerCapture(e.pointerId);
      if (points.size === 2) {
        moved = true;
        root.dataset.dragging = "";
        begin("pinch");
        return;
      }
      touch = e.pointerType === "touch";
      moved = false;
      const grip = (e.target as Element).closest<HTMLElement>("[data-grip]")?.dataset.grip ?? "";
      sx = grip ? (grip.includes("w") ? -1 : 1) : 0;
      sy = grip ? (grip.includes("n") ? -1 : 1) : 0;
      begin("press");
    };
    const onMove = (e: PointerEvent) => {
      if (!points.has(e.pointerId)) return;
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!frameRequest) frameRequest = requestAnimationFrame(update);
    };
    const onUp = (e: PointerEvent) => {
      if (!points.has(e.pointerId)) return;
      if (frameRequest) {
        cancelAnimationFrame(frameRequest);
        update();
      }
      points.delete(e.pointerId);
      if (points.size) {
        // ein Finger bleibt liegen: mit ihm weiter verschieben
        sx = sy = 0;
        begin("move");
        return;
      }
      // Seite mit Schwung auslaufen lassen, wenn zuletzt gescrollt wurde
      const lenis = getLenis();
      if (mode === "move" && scrolled && lenis && performance.now() - last.t < 80 && Math.abs(speed) > 0.2) {
        lenis.scrollTo(Math.max(0, getScrollY() + clamp(-3, 3, speed) * 400), { duration: 1.1 });
      }
      mode = null;
      delete root.dataset.dragging;
      note();
      if (wanted !== null) setWidth(Math.round(wanted));
    };
    // Klick ohne Ziehen (auch Enter und Leertaste): naechstes Foto
    const onClick = () => {
      if (moved) {
        moved = false;
        return;
      }
      const index = (current + 1) % COUNT;
      current = index;
      const img = photos[index];
      img.loading = "eager";
      // erst zeigen, wenn das Foto da ist; bei schnellen Klicks zaehlt der letzte
      const show = () => index === current && setPhoto(index);
      img.decode().then(show, show);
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
        resize({ x: b.x - (w - b.w) / 2, y: b.y - (w - b.w) / RATIO / 2, w });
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
      cancelAnimationFrame(frameRequest);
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
        <span className="frame__photos" aria-hidden="true">
          {HERO_PHOTOS.map((key, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- eigene Dateigroessen, bewusst ohne next/image
            <img
              key={key}
              className="frame__photo"
              sizes={width ? `${width}px` : "(max-width: 700px) 84vw, 52vw"}
              srcSet={photoSrcSet(key)}
              src={photoSrc(key)}
              width={PHOTO_WIDTH}
              height={PHOTO_HEIGHT}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              data-active={i === photo ? "" : undefined}
            />
          ))}
        </span>
        <span className="frame__grips" aria-hidden="true">
          <i data-grip="nw" /><i data-grip="ne" /><i data-grip="se" /><i data-grip="sw" />
        </span>
        <span className="frame__bar" aria-hidden="true">
          <span className="frame__ticks">
            {HERO_PHOTOS.map((key, i) => <i key={key} data-on={i === photo ? "" : undefined} />)}
          </span>
          <span className="frame__next">{next}</span>
          <span className="frame__hint">{hint}</span>
        </span>
      </button>
      <span className="sr-only" role="status">{`${two(photo + 1)} / ${two(COUNT)}: ${alts[photo]}`}</span>
    </div>
  );
}
