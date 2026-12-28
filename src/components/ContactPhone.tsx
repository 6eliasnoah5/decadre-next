"use client";

import { useEffect, useRef, useState } from "react";
import LocalClock from "@/components/LocalClock";

// Kleiner Handy-Bildschirm im Kontakt mit zwei Apps: Instagram und Mail.
// Beides sind echte Links (neuer Tab, Mailprogramm) und gehen auch ohne JS.
// Nach dem Antippen zeigt der Bildschirm die geoeffnete App, damit es einen
// Weg zurueck gibt, falls sich nichts oeffnet. Nichts wird extern geladen.

type View = "home" | "mail" | "instagram";

export default function ContactPhone({
  email,
  instagram,
  texts,
}: {
  email: string;
  instagram: string;
  texts: {
    label: string;
    mail: string;
    to: string;
    subject: string;
    draft: string;
    openMail: string;
    openInstagram: string;
    back: string;
  };
}) {
  const [view, setView] = useState<View>("home");
  const screenRef = useRef<HTMLDivElement>(null);
  const changed = useRef(false);
  const mailto = `mailto:${email}?subject=${encodeURIComponent(texts.draft)}`;
  const handle = `@${new URL(instagram).pathname.replaceAll("/", "")}`;

  // Der angetippte Link verschwindet, also den Fokus mitnehmen
  useEffect(() => {
    if (changed.current) screenRef.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [view]);
  // Erst nach dem Klick umschalten, sonst faellt der Link vor dem Oeffnen weg
  const go = (next: View) => {
    changed.current = true;
    setTimeout(() => setView(next), 0);
  };

  return (
    <div className="phone" role="group" aria-label={texts.label}>
      <div className="phone__status" aria-hidden="true">
        <span>décadre</span>
        <i />
      </div>
      <div ref={screenRef} className="phone__screen" key={view} data-view={view}>
        {view === "home" && (
          <>
            <div className="phone__time" aria-hidden="true"><LocalClock clockId="phone-clock" /></div>
            <div className="phone__apps">
              <a href={instagram} target="_blank" rel="noopener noreferrer" onClick={() => go("instagram")}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" /><circle cx="12" cy="12" r="4" /><path d="M16.5 7.5h.01" /></svg>
                <span>instagram</span>
              </a>
              <a href={mailto} onClick={() => go("mail")}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" /><path d="m3 6 9 7 9-7" /></svg>
                <span>{texts.mail}</span>
              </a>
            </div>
          </>
        )}
        {view === "mail" && (
          <>
              <dl className="phone__mail">
                <div><dt>{texts.to}</dt><dd>{email}</dd></div>
                <div><dt>{texts.subject}</dt><dd>{texts.draft}</dd></div>
              </dl>
              <a className="phone__open" href={mailto}>{texts.openMail}</a>
          </>
        )}
        {view === "instagram" && (
          <>
              <p className="phone__handle">{handle}</p>
              <a className="phone__open" href={instagram} target="_blank" rel="noopener noreferrer">{texts.openInstagram}</a>
          </>
        )}
        {view !== "home" && (
          <button type="button" className="phone__back" onClick={() => go("home")}>{texts.back}</button>
        )}
      </div>
    </div>
  );
}
