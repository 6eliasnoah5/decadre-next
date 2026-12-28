// Fotos der Startseite, in der Reihenfolge der Seite. Neue Fotos hier
// eintragen und den Alternativtext unter photos.alt in beiden Sprachen
// ergaenzen. width und height sind die echten Pixel der Datei: daraus ergibt
// sich, wie gross ein Foto hoechstens gezeigt wird (siehe .photo in
// globals.css). Vorher Metadaten entfernen und Kennzeichen unkenntlich machen.

export type Photo = {
  /** Schluessel fuer den Alternativtext */
  key: "meer" | "mauer" | "wandbild" | "daecher" | "felsen" | "stau" | "haus" | "fassade" | "lkw" | "berge";
  src: string;
  width: number;
  height: number;
  /** Spalten im 12er-Raster: erste Spalte und Breite */
  col: number;
  span: number;
};

const big = { width: 1088, height: 721 };
const small = { width: 542, height: 360 };

/** Zwei Gruppen, dazwischen laeuft das Wasser-Video. */
export const PHOTO_ROWS: Photo[][] = [
  [
    { key: "meer", src: "/images/meer.jpg", ...big, col: 1, span: 7 },
    { key: "mauer", src: "/images/mauer.jpg", ...small, col: 9, span: 4 },
    { key: "wandbild", src: "/images/wandbild.jpg", ...small, col: 1, span: 4 },
    { key: "daecher", src: "/images/daecher.jpg", ...big, col: 6, span: 7 },
  ],
  [
    { key: "felsen", src: "/images/felsen.jpg", ...big, col: 1, span: 7 },
    { key: "stau", src: "/images/stau.jpg", ...small, col: 9, span: 4 },
    { key: "haus", src: "/images/haus.jpg", ...big, col: 1, span: 5 },
    { key: "fassade", src: "/images/fassade.jpg", ...big, col: 6, span: 7 },
    { key: "lkw", src: "/images/lkw.jpg", width: 1039, height: 721, col: 1, span: 7 },
    { key: "berge", src: "/images/berge.jpg", ...big, col: 8, span: 5 },
  ],
];
