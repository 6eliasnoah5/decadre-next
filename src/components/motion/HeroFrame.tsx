"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionCapability } from "@/hooks/useMotionCapability";
import { useAppStore } from "@/store/useAppStore";
import { HERO_PHOTOS, PHOTO_HEIGHT, PHOTO_WIDTH, photoSrc, photoSrcSet } from "@/lib/photos";

gsap.registerPlugin(ScrollTrigger);

// Foto hinter den grossen Woertern im Hero. Es ist immer ganz zu sehen
// (Seitenverhaeltnis fest, kein Beschnitt) und wird nie ueber seine
// Aufloesung hinaus vergroessert, damit es scharf bleibt.
//
// Ziehen verschiebt, jede der vier Ecken aendert die Groesse, ein Klick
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
      note();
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
      const r = RATIO;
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
      if (e.pointerId !== drag?.id) return;
      drag = null;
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
          <span className="frame__count">{`${two(photo + 1)} / ${two(COUNT)}`}</span>
          <span className="frame__next">{next}</span>
          <span className="frame__hint">{hint}</span>
        </span>
      </button>
      <span className="sr-only" role="status">{`${two(photo + 1)} / ${two(COUNT)}: ${alts[photo]}`}</span>
    </div>
  );
}
