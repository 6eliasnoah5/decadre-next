"use client";

import { useEffect } from "react";

// Anonyme Aufrufstatistik (Vercel Web Analytics), ohne Paket: das Script und
// der Endpunkt liegen unter /_vercel/insights auf der eigenen Domain, die CSP
// bleibt deshalb bei 'self'. Seitenwechsel im Browser erfasst das Script selbst.
// Muss im Vercel-Projekt eingeschaltet sein, sonst antwortet der Pfad mit 404.
// Aenderungen hier immer mit der Datenschutzerklaerung abgleichen.

const SCRIPT_SRC = "/_vercel/insights/script.js";

type PageViewEvent = { type: string; url: string };
type Analytics = ((...args: unknown[]) => void) | undefined;
type AnalyticsWindow = Window & { va?: Analytics; vaq?: unknown[][] };

// Nur der Pfad zaehlt: Parameter und Anker (z. B. Klick-Kennungen aus
// sozialen Netzwerken) verlassen den Browser nicht.
function stripUrl(event: PageViewEvent): PageViewEvent {
  const url = new URL(event.url);
  return { ...event, url: url.origin + url.pathname };
}

export default function PageViews() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    // Widerspruch per Browser-Einstellung (Global Privacy Control, Do Not Track).
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.globalPrivacyControl || nav.doNotTrack === "1") return;
    if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;

    // Warteschlange, bis das Script geladen ist (Schnittstelle von Vercel).
    const w = window as AnalyticsWindow;
    w.va ??= (...args) => {
      (w.vaq ??= []).push(args);
    };
    w.va("beforeSend", stripUrl);

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  return null;
}
