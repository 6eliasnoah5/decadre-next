"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionCapability } from "@/hooks/useMotionCapability";

// Kurzes, stummes Loop-Video vom eigenen Server. Laeuft nur, solange es im
// Bild ist, und laesst sich anhalten. Ohne JS und bei reduced motion bleibt
// das Standbild stehen (dort startet es erst auf Knopfdruck).

export default function LoopVideo({
  src,
  poster,
  label,
  play,
  pause,
  variant,
}: {
  src: string;
  poster: string;
  /** Beschreibung des Motivs */
  label: string;
  play: string;
  pause: string;
  /** wide: volle Seitenbreite im Format des Videos; cover: fuellt den Abschnitt als Hintergrund */
  variant?: "wide" | "cover";
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useMotionCapability();
  // null: noch keine Wahl getroffen, dann entscheidet reduced motion
  const [choice, setChoice] = useState<boolean | null>(null);
  const running = choice ?? !reducedMotion;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!running) {
      video.pause();
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      // play() scheitert z. B. im Stromsparmodus; dann bleibt das Standbild
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [running]);

  return (
    <div className={variant ? `loop loop--${variant}` : "loop"}>
      <video ref={ref} src={src} poster={poster} aria-label={label} muted loop playsInline preload="none" data-frame-in={variant === "cover" ? undefined : ""} />
      <button type="button" className="loop__toggle" onClick={() => setChoice(!running)}>
        {running ? pause : play}
      </button>
    </div>
  );
}
