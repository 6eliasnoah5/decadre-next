import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Die CSP der Seiten setzt src/proxy.ts pro Anfrage (Nonce, src/lib/csp.ts).
// Fuer alles, was der Proxy auslaesst (Dateien, Fehlerseiten zu Pfaden mit
// Endung), gilt diese feste Fassung: keinerlei Scripts. Der Ausdruck ist das
// Gegenstueck zum matcher in src/proxy.ts; beide zusammen aendern.
const fileCsp = [
  "default-src 'self'",
  "script-src 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");
const FILES = "/:path((?:api|_next|_vercel|opengraph-image|robots.txt|sitemap.xml).*|.*\\..*)";

// Sicherheits-Header fuer alle Routen.
const securityHeaders = [
  // Nur HTTPS, 2 Jahre, inkl. Subdomains; Voraussetzung fuer die HSTS-Preload-Liste.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Kein MIME-Sniffing: Dateien nur mit ihrem deklarierten Content-Type ausfuehren.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Seite darf nicht in Frames eingebettet werden (Clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Fremde Seiten sehen nur den Origin, nicht den vollen Pfad.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Geraetefunktionen, die die Seite nicht braucht, sind abgeschaltet.
  {
    key: "Permissions-Policy",
    value:
      "accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), publickey-credentials-get=(), serial=(), usb=(), xr-spatial-tracking=()",
  },
  // Eigenes Browsing-Context-Fenster, kein Zugriff durch geoeffnete Popups.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Fremde Seiten duerfen Fotos und Videos nicht direkt einbinden.
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  // Keine Freigaben fuer alte Plugins (Flash, PDF).
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

const nextConfig: NextConfig = {
  // Kein Hinweis auf das Framework in den Antworten.
  poweredByHeader: false,
  // next/image wird nicht benutzt; der Bild-Endpunkt nimmt nichts an.
  images: { unoptimized: true },
  // Eigene 404-Seite trotz zweier Root-Layouts (src/app/global-not-found.tsx).
  experimental: { globalNotFound: true },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: FILES, headers: [{ key: "Content-Security-Policy", value: fileCsp }] },
      // Das Vorschaubild muessen Chats und soziale Netzwerke zeigen koennen.
      { source: "/opengraph-image", headers: [{ key: "Cross-Origin-Resource-Policy", value: "cross-origin" }] },
    ];
  },

  // Alte URLs der statischen Site auf die neuen Routen umleiten.
  async redirects() {
    return [
      { source: "/impressum.html", destination: "/impressum", permanent: true },
      { source: "/datenschutz.html", destination: "/datenschutz", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      // Rechtsseiten gibt es nur auf Deutsch; die englische Site verlinkt sie direkt.
      { source: "/en/impressum", destination: "/impressum", permanent: true },
      { source: "/en/datenschutz", destination: "/datenschutz", permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
