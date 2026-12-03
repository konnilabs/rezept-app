# Design Guidelines · Rezept-App

Die Demo verwendet die Konzeptfarben Creme `#F8F5ED`, Waldgrün `#263E30`, Salbei `#DCE7CE`, Honig `#F2CB71` und Terrakotta `#D98A6E`. Die fünf Navigationsbereiche folgen dem Working Document. [Responsive Shell und Prüfung](demo.md).

Status: UX-Richtung aus Working Document, keine finalen Mockups, keine gemessenen Interaktionsziele. Piatto konzeptionell, nicht als Kopiervorlage; installierte Referenz-App nicht praktisch geprüft.

## Leitbild
Modern, freundlich, aufgeräumt, mobile-first und food/editorial-orientiert. Appetitanregende Bildsprache, ruhige Flächen, klare Typografie, großzügige Touch-Ziele und natürliche Illustrationen. Keine SaaS-KPI-Wand oder Admin-Oberfläche. Progressive Disclosure: Standardaufgaben unmittelbar zugänglich, seltene Einstellungen in Detailansichten; sicherheitskritische Hinweise nie verbergen. Einheitliche Interaktionsmuster, selbstbeschreibende Beschriftung, wenige Schritte, kontrollierbare Automatisierung im Hintergrund.

## Informationsarchitektur
| Bereich | Primärer Inhalt / Aktionen |
|---|---|
| Start | Heutige Mahlzeiten, Rezeptzugriff, Einkauf, Budget, dringende Vorräte; keine KPI-Überfrachtung |
| Plan | Wochen-/Zeitraumplanung, Mahlzeiten, Wunschabfrage; direkt austauschen, verschieben (auch ohne Drag-and-drop), fixieren, entfernen, favorisieren |
| Einkauf | Planungsansicht mit Kosten/Produkten; reduzierter Einkaufsmodus; Bestätigung und Budget |
| Vorräte | Bestände/Chargen/Lagerorte/Haltbarkeit, Grundzutaten, manuelle Änderung, Resteverwertung |
| Profil | Haushalt, Ernährung/Safety, Budget-/Händler-/Geräteeinstellungen, Erinnerungen, Statistiken |

Rezepte und Favoriten über Start/Plan; Budget über Einkauf; Einstellungen und Statistiken über Profil. Onboarding: Haushalt → Ernährung → Sicherheit → Budget → Einkaufsort/Strategie → Geräte → Wochenrhythmus; optionale Präferenzen/Vorräte/Nährwertziele/Erinnerungen vertiefend. Dauerhafte Einstellungen vorauswählen; optionale Schritte überspringbar. Keine unbekannten Vorräte als vorhanden annehmen.

## Kern-Views
- Rezeptkarte: Bild, Titel, Zeit, geschätzte Portionskosten, Ernährungsmerkmale, Favoritenstatus. Rezeptdetail: Portionen, Zutaten/Mengen, Kosten/Nährwerte und Datenqualität, Geräte, Allergene, Aufbewahrung, Schritte. Safety und Herkunft sichtbar. KI-Bilder kennzeichnen.
- Wochenplan: sichtbare Mahlzeiten und Personen; direkte Bearbeitung, Fixierungen respektieren, Vorschau von Auswirkungen auf Einkauf/Vorrat/Budget, Konflikte und Sicherheitsblockaden explizit.
- Einkaufsplanung: Kategorien, Filialen, benötigte/geplante Menge, Packungen, Produkt/Alternative, Schätzung/Preisstatus; Einkaufskosten und Zutatenwert differenzieren.
- Einkaufsmodus: große Checkboxen, Filial-/Kategoriefilter, Fortschritt, Undo, erledigte ausblenden, manuelle Ergänzung, Mengen-/Produktkorrektur, optional Wake Lock. Abhaken ist keine Buchung. Kaufbestätigung mit tatsächlichen Positionen, Teilkäufe offen, manuelle Einträge bleiben bei Replan erhalten. Offline sichtbar; Sync-Status und Konflikte anzeigen.
- Vorräte: Bestand über Wochen erhalten; Bestätigung/Korrektur nachvollziehbar, MHD und Verbrauchsdatum unterscheiden. Kein irreführendes Sicherheitsversprechen.
- Kochmodus: reduzierte nummerierte Schritte, aktive/gesamte Zeit, parallele Timer, optionale Wake Lock, Kochabschluss und bestätigter Verbrauch. Timer nach Reload aus Zielzeitpunkt wiederherstellen; bei fehlender Browserunterstützung weiter nutzbar.

## Visual Tokens (explorativ)
| Token | Farbe |
|---|---|
| Creme | #FAF8F3 |
| Sand | #EFE8DC |
| Salbei | #879B72 |
| Honig | #F4D477 |
| Kakao | #593727 |
| Espresso | #30251F |

Keine finalen Brand-/Kontrastentscheidungen. Semantische Rollen und Zustände statt isolierter Hex-Werte in Komponenten; ruhige Hintergrundflächen, sparsame Akzente, Typografie-Hierarchie. Nicht Farbe allein für Status, Safety oder Fehler verwenden. Bildrechte/AI-Kennzeichnung berücksichtigen.

## Usability und Accessibility
Ziel WCAG 2.2 AA, kontrastgeprüfte Text-/Statusrollen, Fokus sichtbar, semantische Controls, Screenreader-Namen, Tastaturbedienung, reduzierte Bewegung, alternative Aktionen ohne Drag-and-drop; Touch-Ziele möglichst 44 CSS-Pixel. Ziel: ein Antippen für Öffnen/Abhaken/Undo/Favorisieren/Filialwechsel; 2–3 Aktionen für Austausch. Nicht gemessen. Alle Views brauchen sinnvolle Empty-, Loading-, Error-, Offline-, Stale- und Conflict-States. Keine erfundenen Preise oder Daten in Platzhaltern; Schätzung/unbekannt klar kennzeichnen. UX-Flow-Prototypen und mobile Validierung offen.
