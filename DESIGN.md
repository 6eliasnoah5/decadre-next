# Design-System Décadre

Gilt für die Website und für alles, was später dazukommt. Die Werte stehen
als Tokens in `src/app/tokens.css`; diese Datei erklärt, wofür sie da sind.
Weicht beides voneinander ab, gilt `tokens.css`.

## Leitidee
Décadre heißt, den Ausschnitt zu verschieben. Rahmen, Ecken und wechselnde
Bildausschnitte sind deshalb das wiederkehrende Motiv. Eine Bewegung ist
richtig, wenn sie einen Ausschnitt verschiebt, öffnet oder schließt.

## Farben
| Rolle | Wert | Token |
|---|---|---|
| Papier | `#ECEFEA` | `--color-bg` |
| Tinte | `#0E1A15` | `--color-fg` |
| Signal | `#FF7A3D` | `--color-signal` |
| Nebentext, inaktiv, Linie | Tinte, abgestuft | `--color-fg-60`, `-40`, `-15` |

- Die Farben kommen aus dem Hero-Foto: Lack des Lasters, dunkler Wald.
- Signal nur als große Fläche für Kontakt (`.section--signal`), mit Tinte
  darauf. Nie als Textfarbe, der Kontrast auf Papier reicht nicht.
- Der Footer (`.ink`) tauscht Papier und Tinte.
- Keine weiteren Farben, keine Schatten, keine Verläufe, keine runden Ecken.

## Bilder
- Fotos in Farbe und unverfälscht. Elias in Schwarz-Weiß mit Korn.
- Kein Text auf Fotos, kein Zoom. Bilder öffnen sich aus einem Ausschnitt.
- Vor dem Veröffentlichen: Metadaten entfernen, Telefonnummern und
  Kennzeichen unkenntlich machen, erkennbare Personen nur mit Einwilligung.

## Schriften
| Schrift | Einsatz | Token |
|---|---|---|
| Inter Tight, 500 bis 700 | Überschriften, große Links | `--font-display` |
| Inter, 400 und 500 | Fließtext | `--font-body` |
| JetBrains Mono, 400 und 500 | Labels, Navigation, Nummern | `--font-mono` |

| Größe | Einsatz |
|---|---|
| `--text-xs` | kleinste Mono-Labels |
| `--text-sm` | Mono: Navigation, Angaben, Nummern |
| `--text-md` | Fließtext |
| `--text-lg` | Kacheltitel, Rolle |
| `--text-read` | großer Lesetext |
| `--text-statement` | Kernaussage, Vorstellung |
| `--text-next`, `--text-title-stack`, `--text-title` | Überschriften und große Links |
| `--text-menu`, `--text-contact`, `--text-hero` | je ein fester Platz |

Laufweiten: `--track-mono`, `--track-body`, `--track-read`, `--track-tight`,
`--track-display`. Je größer die Schrift, desto enger.

Einzige Ausnahme außerhalb der Tokens: die Überschrift der Rechtsseiten ist
auf dem Handy kleiner, damit „Datenschutz.“ in eine Zeile passt.

## Schreibweise
- Labels, Navigation und Mono-Texte klein, bedienbare Labels in eckigen
  Klammern: `[ menü ]`. Fließtext und Überschriften normal.
- Abschnittsnummern als `[ 01 ]`.
- Texte in der Ich-Form, direkt und konkret. Kein „wir“, keine Floskeln.
- Jede Projektseite nennt Finanzierung oder Auftraggeber.

## Bausteine
| Baustein | Datei |
|---|---|
| Ziehbares Foto im Einstieg | `src/components/motion/HeroFrame.tsx` |
| Bild öffnet sich aus einem Ausschnitt | `src/components/motion/MediaReveal.tsx` |
| Kurzes Loop-Video, anhaltbar | `src/components/LoopVideo.tsx` |
| Punkte mit Label links, Text rechts | `.points` in `globals.css` |
| Sich öffnende Signalfläche | `src/components/motion/PanelReveal.tsx` |
| Cursor als Sucher | `src/components/Cursor.tsx` |
| Abschnittskopf: Nummer, Überschrift, Hinweis | `.section-head` in `globals.css` |

## Layout und Bewegung
- Höchstbreite, Rand und Abschnittsabstand: `--max-width`, `--pad-x`,
  `--section-spacing`. Der Einstieg geht über die volle Breite.
- Trennung durch 1-px-Linien und Weißraum, nicht durch Kästen.
- Ohne JavaScript und bei reduzierter Bewegung ist alles sofort sichtbar.
- Alles Ziehbare geht auch mit der Tastatur und blockiert das Scrollen nicht.

## Etwas Neues bauen
1. Vorhandenen Baustein und vorhandene Tokens verwenden.
2. Fehlt eine Größe, zuerst prüfen, ob eine bestehende reicht. Sonst Token in
   `tokens.css` anlegen und hier eintragen.
3. Bei 320, 390, 820 und 1440 px prüfen, Deutsch und Englisch.
