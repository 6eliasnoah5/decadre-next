import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { VISIBLE_PROJECTS } from "@/lib/content";

// Abschnitte der Startseite, einzige Quelle fuer Seite, Header und mobiles
// Menue. Reihenfolge und Texte aus messages/<locale>.json (sections).
// Ohne echte Projekte entfaellt "projekte"; die Nummern "[ 01 ]" ergeben
// sich aus der Position, damit keine Luecke entsteht.

export type SectionKey = "decadre" | "projekte" | "kontakt";

export type Section = {
  key: SectionKey;
  id: string;
  num: string;
  label: string;
  hint: string;
  inHeader: boolean;
};

export async function getSections(locale: Locale): Promise<Section[]> {
  const t = await getTranslations({ locale, namespace: "sections" });
  return (t.raw("order") as SectionKey[])
    .filter((key) => key !== "projekte" || VISIBLE_PROJECTS.length > 0)
    .map((key, i) => ({
      key,
      id: t(`${key}.id`),
      num: `[ ${String(i + 1).padStart(2, "0")} ]`,
      label: t(`${key}.label`),
      hint: t(`${key}.hint`),
      inHeader: t.raw(`${key}.inHeader`) === true,
    }));
}
