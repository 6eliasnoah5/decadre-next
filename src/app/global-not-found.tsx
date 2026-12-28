import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import NotFoundText from "@/components/NotFoundText";
import { FAVICON, SITE_NAME, SITE_URL } from "@/lib/site";

// 404 fuer Pfade ohne Route. Eigene Datei, weil es zwei Root-Layouts gibt.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `404 — ${SITE_NAME}`,
  robots: { index: false },
  icons: { icon: FAVICON },
};

export default function GlobalNotFound() {
  return (
    <html lang="de" className={fontVariables}>
      <body>
        <NotFoundText />
      </body>
    </html>
  );
}
