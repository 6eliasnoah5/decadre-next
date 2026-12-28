"use client";

import { useEffect, useRef, useState } from "react";
import LocalClock from "@/components/LocalClock";

// Handy-Bildschirm im Kontakt, angelehnt an einen iOS-Startbildschirm, mit
// zwei Apps im Dock: Instagram und Mail. Beides sind echte Links (neuer Tab,
// Mailprogramm) und gehen auch ohne JS. Nach dem Antippen zeigt der
// Bildschirm die geoeffnete App, damit es einen Weg zurueck gibt, falls sich
// nichts oeffnet. Nichts wird extern geladen.
//
// Symbole: Metas Regeln erlauben das App-Symbol von Instagram, wenn es auf
// einem Geraet neben anderen Apps gezeigt wird. Das Zeichen darin ist das
// echte, der Verlauf ist nachgebaut; durch die Datei von Meta ersetzen. Das
// Mail-Symbol ist selbst gezeichnet, Apples Symbole brauchen eine Lizenz.

type View = "home" | "mail" | "instagram";

type Texts = {
  label: string;
  mail: string;
  newMail: string;
  to: string;
  subject: string;
  draft: string;
  openMail: string;
  openInstagram: string;
  back: string;
};

function InstagramIcon() {
  return (
    <svg className="phone__icon" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <radialGradient id="ig-warm" cx="0.27" cy="1.08" r="1">
          <stop offset="0" stopColor="#FFDD55" />
          <stop offset="0.1" stopColor="#FFDD55" />
          <stop offset="0.5" stopColor="#FF543E" />
          <stop offset="1" stopColor="#C837AB" />
        </radialGradient>
        <radialGradient id="ig-cool" cx="-0.17" cy="0.07" r="0.75">
          <stop offset="0" stopColor="#3771C8" />
          <stop offset="0.13" stopColor="#3771C8" />
          <stop offset="1" stopColor="#6600FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="48" height="48" fill="url(#ig-warm)" />
      <rect width="48" height="48" fill="url(#ig-cool)" />
      <path
        fill="#FFF"
        transform="translate(9.6 9.6) scale(1.2)"
        d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg className="phone__icon" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="mail-blue" x2="0" y2="1">
          <stop stopColor="#4FB4FF" />
          <stop offset="1" stopColor="#1467E8" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" fill="url(#mail-blue)" />
      <rect x="9" y="14" width="30" height="21" rx="3.5" fill="#FFF" />
      <path d="m10.5 16.5 11 9.6a3.8 3.8 0 0 0 5 0l11-9.6M10.8 33l9-8.4M37.2 33l-9-8.4" fill="none" stroke="#2F86F2" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Wochentag und Tag, erst im Browser gesetzt (kein Hydration-Unterschied). */
function Today({ locale }: { locale: string }) {
  const [day, setDay] = useState({ name: "", number: "" });
  useEffect(() => {
    const part = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, { ...options, timeZone: "Europe/Berlin" }).format(new Date());
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Datum gibt es erst im Browser
    setDay({ name: part({ weekday: "long" }), number: part({ day: "numeric" }).replace(/\D/g, "") });
  }, [locale]);
  return (
    <div className="phone__widget">
      <span>{day.name}</span>
      <b>{day.number}</b>
    </div>
  );
}

export default function ContactPhone({
  locale,
  email,
  instagram,
  texts,
}: {
  locale: string;
  email: string;
  instagram: string;
  texts: Texts;
}) {
  const [view, setView] = useState<View>("home");
  const screenRef = useRef<HTMLDivElement>(null);
  const changed = useRef(false);
  const mailto = `mailto:${email}?subject=${encodeURIComponent(texts.draft)}`;
  const handle = new URL(instagram).pathname.replaceAll("/", "");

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
    <div className="phone" role="group" aria-label={texts.label} data-view={view}>
      <div className="phone__status" aria-hidden="true">
        <LocalClock clockId="phone-clock" />
        <svg viewBox="0 0 58 12">
          <path d="M0 8h3v4H0zM4.5 6h3v6h-3zM9 3.5h3V12H9zM13.5 1h3v11h-3z" />
          <path d="M27 3.2c2 0 3.9.8 5.3 2.1l1.1-1.2A9.3 9.3 0 0 0 27 1.5a9.3 9.3 0 0 0-6.4 2.6l1.1 1.2A7.7 7.7 0 0 1 27 3.2zm0 3.6c1.1 0 2.1.4 2.9 1.1L31 6.7a5.9 5.9 0 0 0-8 0l1.1 1.2A4.3 4.3 0 0 1 27 6.8zM27 12l1.9-2.1a2.8 2.8 0 0 0-3.8 0z" />
          <rect x="37.5" y="1.5" width="17" height="9.5" rx="3" fill="none" stroke="currentColor" opacity="0.5" />
          <rect x="39" y="3" width="12" height="6.5" rx="1.7" />
          <path d="M56 4.5v3.5c.8-.3 1.3-1 1.3-1.7S56.8 4.8 56 4.5z" opacity="0.5" />
        </svg>
      </div>
      <i className="phone__island" aria-hidden="true" />

      <div ref={screenRef} className="phone__screen" key={view}>
        {view === "home" && (
          <>
            <div className="phone__widgets" aria-hidden="true">
              <Today locale={locale} />
              <div className="phone__widget">
                <span>Décadre</span>
                <b><LocalClock clockId="phone-widget-clock" /></b>
              </div>
            </div>
            <div className="phone__dock">
              <a href={instagram} target="_blank" rel="noopener noreferrer" onClick={() => go("instagram")}>
                <InstagramIcon />
                <span>Instagram</span>
              </a>
              <a href={mailto} onClick={() => go("mail")}>
                <MailIcon />
                <span>{texts.mail}</span>
              </a>
            </div>
          </>
        )}
        {view !== "home" && (
          <div className="phone__sheet">
            <button type="button" className="phone__back" onClick={() => go("home")}>{texts.back}</button>
            {view === "mail" ? (
              <>
                <p className="phone__title">{texts.newMail}</p>
                <dl className="phone__mail">
                  <div><dt>{texts.to}</dt><dd>{email}</dd></div>
                  <div><dt>{texts.subject}</dt><dd>{texts.draft}</dd></div>
                </dl>
                <a className="phone__open" href={mailto}>{texts.openMail}</a>
              </>
            ) : (
              <div className="phone__profile">
                <InstagramIcon />
                <p className="phone__title">{handle}</p>
                <a className="phone__open" href={instagram} target="_blank" rel="noopener noreferrer">{texts.openInstagram}</a>
              </div>
            )}
          </div>
        )}
      </div>
      <i className="phone__indicator" aria-hidden="true" />
    </div>
  );
}
