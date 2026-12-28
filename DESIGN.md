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
| Papier | `#EEEEEE` | `--color-bg` |
| Tinte | `#111111` | `--color-fg` |
| Nebentext, inaktiv, Linie | Tinte, abgestuft | `--color-fg-60`, `-40`, `-15` |

- Rein Schwarz, Weiß und Grau, ohne Farbstich, passend zu den Fotos und
  Filmen. Keine Signalfarbe, sie hat den Fluss unterbrochen.
- Die Tinte kommt zweimal als Fläche (`.ink`): in der Mitte als Band mit
  Wasser und den Punkten (`.band`), am Ende bei Kontakt und Footer.
- Ausnahme: der Handy-Bildschirm (`--phone-*`, `--font-phone`) darf aussehen
  wie ein echtes Gerät, samt Farben und runden Ecken. Nur dort. Kein
  Apple-Logo, keine Symbole von Apple.
- `.ink` tauscht Papier und Tinte. Kontakt liegt auf einem dunklen Film
  (`.section--film`), höchstens mittleres Grau, damit die Schrift lesbar bleibt.
- Keine weiteren Farben, keine Schatten, keine Verläufe, keine runden Ecken.

## Bilder
- Fotos stehen nur im Einstieg (`src/lib/photos.ts`) und als Hintergrund des
  Handy-Bildschirms (Reiter, abgedunkelt), sonst nirgends. Einzelne
  Projekte bringen eigene Bilder mit.
- Alle in Schwarz-Weiß mit gleichem Look: tiefes, nicht ganz geschlossenes
  Schwarz, Weiß bei etwa 236, sichtbares Filmkorn. Grün eher dunkel umsetzen.
- Alle im selben Format: 2400 × 1592 px, dazu 1600 und 800 px als WebP. Andere
  Formate vorsichtig zuschneiden, nichts Wichtiges anschneiden.
- Kein Zoom. Größer als die Auflösung nur in Grenzen (`--photo-scale`).
- Die Schrift im Einstieg mischt sich mit dem Foto (`--color-invert`), auch
  deshalb nur Schwarz-Weiß. Sonst keine Schrift auf Fotos.
- Videos stumm, in Schwarz-Weiß, anhaltbar, vom eigenen Server.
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
| Foto hinter der Schrift, zieh- und skalierbar | `src/components/motion/HeroFrame.tsx` |
| Bild öffnet sich aus einem Ausschnitt | `src/components/motion/MediaReveal.tsx` |
| Kurzes Loop-Video, anhaltbar, `wide`: volle Breite, `cover`: Hintergrund | `src/components/LoopVideo.tsx` |
| Handy-Bildschirm mit Instagram und Mail (einzige runde Ecken) | `src/components/ContactPhone.tsx` |
| Punkte mit Label links, Text rechts | `.points` in `globals.css` |
| Sich öffnende Filmfläche | `src/components/motion/PanelReveal.tsx` |
| Am Scrollen: Wörter ziehen zur Seite, Text wird Wort für Wort scharf (`data-focus`), Ausschnitt wandert über den Film (`.window`) | `src/components/motion/ScrollShift.tsx` |
| Cursor als Sucher | `src/components/Cursor.tsx` |
| Abschnittskopf: Nummer, Überschrift, Hinweis | `.section-head` in `globals.css` |

## Layout und Bewegung
- Höchstbreite, Rand und Abschnittsabstand: `--max-width`, `--pad-x`,
  `--section-spacing`. Der Einstieg geht über die volle Breite.
- Trennung durch 1-px-Linien und Weißraum, nicht durch Kästen.
- Ohne JavaScript und bei reduzierter Bewegung ist alles sofort sichtbar.
- Scroll-Effekte sparsam: höchstens einer je Abschnitt, immer als
  verschobener oder geöffneter Ausschnitt. Kein Effekt hält das Scrollen an.
- Alles Ziehbare geht auch mit der Tastatur und blockiert das Scrollen nicht:
  Am Rand angekommen, scrollt dieselbe Bewegung die Seite weiter.

## Etwas Neues bauen
1. Vorhandenen Baustein und vorhandene Tokens verwenden.
2. Fehlt eine Größe, zuerst prüfen, ob eine bestehende reicht. Sonst Token in
   `tokens.css` anlegen und hier eintragen.
3. Bei 320, 390, 820 und 1440 px prüfen, Deutsch und Englisch.
