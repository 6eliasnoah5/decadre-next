# decadre.studio
Website von Décadre (Elias Noah Nies) auf Next.js App Router.
Urspruengliche statische Site als Referenz: /legacy/

## Zielbild
Hochgradig responsive, sichere Studio-Website, deren Architektur spaeter
Smooth Scroll, WebGL, Page Transitions und Scroll-Animationen traegt.
Design und Inhalt werden NACH der Architektur ueberarbeitet.

## Regeln
- Der 1:1-Port und die Haertung sind abgeschlossen. Design und Inhalte
  duerfen sich jetzt aendern, aber nur auf Anweisung.
- Keine neuen Dependencies ohne Rueckfrage.
- Nach jeder Aenderung muessen `npm run build`, `tsc` und `eslint` sauber sein.
- Kleinschreibung nur fuer Labels, Navigation, Mono-Beschriftungen und
  Listentitel. Fliesstext und Ueberschriften normal.
- Kommentare und Commit-Messages auf Deutsch.

- Design-System: `DESIGN.md`. Vor jeder Gestaltungsaenderung lesen. Farben,
  Schriftgroessen und Laufweiten nur als Token aus `src/app/tokens.css`.

## Architektur
- Zwei Root-Layouts unter `src/app/[locale]/`: `(site)` mit globals.css,
  `(legal)` mit legal.css. Beide binden `src/app/Providers.tsx` ein;
  Seitenweites gehoert dorthin. Tokens stehen nur in `src/app/tokens.css`.
- Sprachen: next-intl (`src/i18n/`, `src/proxy.ts`). Deutsch auf "/",
  Englisch unter "/en". Kein Sprach-Cookie, keine Spracherkennung
  (Datenschutz: keine Cookies). Alle Texte in `messages/de.json` und
  `messages/en.json`, beide mit denselben Schluesseln.
- Impressum und Datenschutz nur auf Deutsch; /en/... leitet um.
- Farben: nur Papier (`--color-bg`) und Tinte (`--color-fg`) samt
  Alpha-Stufen. Kontakt und Footer: `.ink`, Kontakt zusaetzlich mit Film im
  Hintergrund (`.section--film`), Punkte im Band `.band`. Keine weiteren
  Farben ausser im Handy-Bildschirm (`--phone-*`).
- Leitidee "Ausschnitt verschieben": Schwarz-Weiss-Foto hinter der Schrift
  (`motion/HeroFrame.tsx`, ziehbar, an den Ecken skalierbar, per Tastatur
  bedienbar, Klick wechselt das Foto), Bilder oeffnen sich aus einem Ausschnitt ohne Zoom
  (`motion/MediaReveal.tsx`), Kontakt als Filmflaeche (`motion/PanelReveal.tsx`)
  mit Handy-Bildschirm (`ContactPhone.tsx`, echte Links, nichts Externes),
  Cursor als Sucher.
- Fotos nur im Hero, alle Schwarz-Weiss, gleicher Look, gleiches Format;
  Daten in `src/lib/photos.ts`. Videos Schwarz-Weiss vom eigenen Server
  (`LoopVideo`), ohne Ton, anhaltbar. Vor dem Commit Metadaten entfernen,
  Telefonnummern und Kennzeichen unkenntlich machen.
- Startseite: genau drei Abschnitte ([ 01 ] décadre, [ 02 ] projekte,
  [ 03 ] kontakt). Ohne echtes Projekt entfaellt projekte, kontakt wird
  [ 02 ]; Nummern und Auswahl nur in `src/lib/sections.ts`.
  Keine Laufschrift. Abschnittskopf: Nummer, Ueberschrift
  und hint auf einer Grundlinie (Grid-Baseline, keine Pixelwerte).
- Projekte: Daten nur in `src/lib/content.ts` (Typ `Project`), Finanzierung
  oder Auftraggeber (`funding`) ist Pflicht. Galerie in
  `src/components/Gallery.tsx` (Endlosschleife, Klone nach Viewportbreite,
  kein Selbstlauf; bei reduced motion nativ), Detailseiten unter
  `src/app/[locale]/(site)/projekte/[slug]` (en: /en/projects/[slug]).
  `placeholder: true` = nirgends oeffentlich (keine Kachel, keine Seite,
  nicht in der Sitemap); Ausgabe nur ueber `VISIBLE_PROJECTS`. Videos erst
  nach Klick (`VideoEmbed`), Hosts in der CSP unter frame-src (`src/lib/csp.ts`); vor dem
  ersten echten Video die Datenschutzerklaerung ergaenzen.
- Keine ausgeschriebenen Jahreszahlen ("twentytwentysix" o. ae.),
  Jahreszahlen in Ziffern.
- Scroll: Lenis in `src/providers/SmoothScroll.tsx`. Kein Code liest
  `window.scrollY` direkt, sondern `useScrollListener` / `subscribeScroll`.
- Bewegung und WebGL nur hinter `useMotionCapability`
  (reducedMotion, isTouch, canWebGL, tier). Bei reduced motion steht
  sofort der Endzustand. Startzustaende von Reveals nur per JS setzen,
  nie im CSS. Bewegungskomponenten in `src/components/motion/`.
- Hero-Foto: Startlage nur im CSS (`.frame`). `.hero__overlay` ohne z-index,
  sonst mischt sich die Schrift nicht mit dem Foto.
- Scroll-Effekte in `motion/ScrollShift.tsx`: klebende Buehne per CSS
  (`.window`), nicht per `pin` (baut das DOM von React um).
- Zeilen-Reveal: `data-split` nur auf Elemente mit reinem Text
  (SplitText.revert ersetzt den Inhalt). TextReveal setzt nur
  `visibility`, der Seitenuebergang (`src/lib/flipTransition.ts`,
  `(site)/template.tsx`) nur `opacity`.
- `overflow-x` auf html/body ist `clip`, nicht `hidden` (sonst kein
  position: sticky am Viewport).
- Globaler UI-Zustand in `src/store/useAppStore.ts`; nichts, was sich pro
  Frame aendert. Cursor: die Ecken legen sich um Links, Buttons und
  `data-cursor="fill"`; `data-cursor="none"` blendet sie aus.
- Sicherheit: CSP mit Nonce pro Anfrage (`src/lib/csp.ts`, gesetzt in
  `src/proxy.ts`), deshalb werden alle Seiten dynamisch gerendert. Keine
  Inline-Scripts ohne Nonce, keine `style`-Attribute im HTML, keine externen
  Hosts. Uebrige Header und die CSP fuer Dateien in `next.config.ts`; matcher
  des Proxys und `FILES` dort zusammen aendern. 404: `NotFoundText.tsx`.
- Statistik: Vercel Web Analytics ohne Paket (`src/components/PageViews.tsx`),
  nur ueber die eigene Domain, ohne URL-Parameter, aus bei Global Privacy
  Control und Do Not Track. Aenderungen mit der Datenschutzerklaerung abgleichen.
- `public/.well-known/security.txt` vor dem Ablaufdatum (Dezember 2027)
  erneuern.
- Die Seite muss ohne JS vollstaendig sichtbar sein.

@AGENTS.md
