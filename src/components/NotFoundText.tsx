import { SITE_NAME } from "@/lib/site";

// Inhalt der Fehlerseite 404, ohne JavaScript und ohne Inline-Styles (die
// Vorlage von Next.js braucht beides, das verbietet die CSP). Zweisprachig,
// weil bei unbekannten Pfaden die Sprache nicht feststeht.
export default function NotFoundText() {
  return (
    <main className="missing">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- voller Seitenaufruf, hier laeuft kein Router */}
      <a className="hdr__brand" href="/">{SITE_NAME} Studio</a>
      <div>
        <h1 className="section-title">404.</h1>
        <p>Diese Seite gibt es nicht. <span lang="en">This page does not exist.</span></p>
      </div>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- wie oben */}
      <a className="missing__back" href="/">[ ← startseite ]</a>
    </main>
  );
}
