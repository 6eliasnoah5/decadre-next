import { VISIBLE_PROJECTS } from "@/lib/content";

// Content-Security-Policy fuer alle Seiten. Gesetzt wird sie pro Anfrage in
// src/proxy.ts mit einer frischen Nonce: Inline-Scripts laufen nur, wenn sie
// diese Nonce tragen (Next.js vergibt sie an seine eigenen, FadeInScript
// bekommt sie aus dem Layout). Eingeschleuste Scripts haben sie nicht.
// Seiten muessen dafuer dynamisch gerendert werden (headers() im Layout).
//
// Styles: nur eigene Dateien, keine style-Attribute im HTML. GSAP und React
// setzen Styles im Browser ueber das CSSOM, das ist erlaubt.

// Im Dev-Modus braucht React 'unsafe-eval' und HMR Inline-Styles.
const isDev = process.env.NODE_ENV === "development";

// Projektvideos, erst nach Klick geladen (src/components/VideoEmbed.tsx).
// Ohne veroeffentlichtes Projekt mit Video darf nichts eingebettet werden.
const frameSrc = VISIBLE_PROJECTS.some((p) => p.videoUrl)
  ? "https://player.vimeo.com https://www.youtube-nocookie.com"
  : "'none'";

export function buildCsp(nonce: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self' data:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    `frame-src ${frameSrc}`,
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}
