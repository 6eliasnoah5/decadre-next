// Fotos im Einstieg, in der Reihenfolge des Klicks: Stau, Tankstelle,
// Obststand am Strassenrand, Reiter im offenen Land, Container bei Nacht.
// Alle im selben Format, Schwarz-Weiss mit gleichem Tonwert und Korn.
// Je Foto drei Dateien: public/images/<key>-<breite>.webp. Neue Fotos hier
// eintragen und unter hero.photos in beiden Sprachen beschreiben. Vorher
// Metadaten entfernen und Kennzeichen unkenntlich machen.

export const HERO_PHOTOS = ["stau", "tankstelle", "obststand", "reiter", "container"] as const;

export const PHOTO_WIDTH = 2400;
export const PHOTO_HEIGHT = 1592;
const WIDTHS = [800, 1600, PHOTO_WIDTH];

export const photoSrc = (key: string, width = 1600) => `/images/${key}-${width}.webp`;
export const photoSrcSet = (key: string) => WIDTHS.map((w) => `${photoSrc(key, w)} ${w}w`).join(", ");
