import { headers } from "next/headers";

// Laeuft blockierend im <head>, also vor dem ersten Paint:
// - setzt html.js; nur dann startet <body> unsichtbar (siehe globals.css /
//   legal.css). Ohne JS bleibt die Seite vollstaendig sichtbar.
// - Sicherheitsnetz: Falls das JS-Bundle nicht laedt oder abbricht, blendet
//   dieses Script die Seite 1 s nach dem load-Event selbst ein. Im
//   Normalfall erledigt das Providers sofort beim load-Event.
const code = `document.documentElement.classList.add('js');window.addEventListener('load',function(){setTimeout(function(){document.body.classList.add('is-loaded')},1000)});`;

// Die Nonce erlaubt genau dieses Inline-Script (siehe src/lib/csp.ts). Durch
// headers() wird jede Seite pro Anfrage gerendert, das braucht die Nonce.
export default async function FadeInScript() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  // suppressHydrationWarning: der Browser versteckt das Attribut nonce im DOM
  return <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />;
}
