import { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { buildCsp } from "./lib/csp";

// Next 16: "proxy" ersetzt "middleware". Ordnet Anfragen der Sprache zu und
// schreibt die lokalisierten Pfade auf die internen Routen um
// (z. B. /en/projects/x -> /en/projekte/x, / -> /de). Ausserdem bekommt jede
// Seite hier ihre Content-Security-Policy mit eigener Nonce (src/lib/csp.ts).
const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = buildCsp(nonce);

  // Next.js liest die Nonce beim Rendern aus dem CSP-Header der Anfrage.
  // set() ueberschreibt, was ein Client selbst unter diesen Namen schickt.
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("content-security-policy", csp);

  const response = intl(new NextRequest(request, { headers }));
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  // Alles ausser API, Next-Interna, Metadaten-Routen und Dateien mit Endung.
  // Fuer diese Pfade steht eine feste CSP in next.config.ts.
  matcher: ["/((?!api|_next|_vercel|opengraph-image|robots.txt|sitemap.xml|.*\\..*).*)"],
};
