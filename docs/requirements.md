# Requirements · Rezept-App

Die folgende Fassung dokumentiert den Planungsstand vom 02.12.2026. Umsetzung, Testabdeckung und offene Produktgates der ersten lauffähigen Version stehen im [Demobericht vom 03.12.2026](demo.md).

Status: aus Working Document v0.4 abgeleiteter, fortgeschriebener Requirements-Index (v0.5). Gruppierte IDs sind neu und dienen dem Engineering-Tracking, keine Behauptung einer vollständigen atomaren Matrix aller Originalprompts. Bestätigte Produktanforderungen werden nicht durch die Release-Zuordnung gestrichen. Originalprompts ggf. ergänzend aus dem Projekt übernehmen. Alle Implementierungsstatus offen.

| ID | Inhalt / Akzeptanzabsicht | Scope | Quelle / Tests |
|---|---|---|---|
| R-001 | Haushalt und Personen, Portionen, dauerhafte/temporäre Profile; Suche/Freitext, Konflikte sichtbar, Woche beendet Overrides | MVP | 1–5; T-007, T-009, T-027 |
| R-002 | Allergien, Intoleranzen, Spuren, Ausschlüsse und verbindliche Ernährungsformen deterministisch prüfen; unbekannt nicht sicher; abgestufte Vorlieben | MVP | 1–5, 38–40; T-001–005, T-027 |
| R-003 | Ernährungsziele, Küchen/Geschmack, Kalorien/Protein/KH/Fett/Ballaststoffe/Zucker; pro Portion, Tages-/Wochenabdeckung; detaillierte Makros später | MVP Basis / später | 1–5, 19–20; T-009, T-024 |
| R-004 | Wochen-/Monatsbudget, Zutatenwert getrennt von Packungs-/Anschaffungskosten und tatsächlichen Ausgaben; unbekannt bleibt unbekannt, Konflikt anzeigen | MVP | 6–10; T-010, T-018–020 |
| R-005 | Händler/Filialen, Kundenkarten, PLZ/Ort/optionale Adresse/GPS, Radius, Mobilität, Limits, reguläre Preise und Angebote samt Gültigkeit/Verfügbarkeit/Rabattbedingungen | MVP soweit verlässlich; GPS/routing vertieft später | 6–10; T-018–023, T-030 |
| R-006 | Warenkorboptimierung statt isolierter Einzelpreise; Ersparnis, Ausgewogenheit, Bequemlichkeit, Restmengen; Route/Fahrtkosten später | MVP Basis / später | 6–10; T-010–011, T-018–023 |
| R-007 | Konfigurierbare Zeiträume/Mahlzeiten/Personen, auswärtige Mahlzeiten, Meal Prep, Kochzeit; wiederkehrende Wunschabfrage mit vorausgewählten Einstellungen | MVP | 11–14; T-007, T-009, T-024 |
| R-008 | KI-Rezeptkandidaten und Wochenoptimierung, Austausch/Verschieben/Fixieren/Teilregeneration/Ersatz; Neuvalidierung und Neuberechnung vor/nach Einkauf | MVP | 11–14; T-002, T-006, T-008, T-016–017, T-026, T-028, T-050 |
| R-009 | Lizenzkonforme oder gekennzeichnete KI-Bilder, Wiederverwendung; Rezeptdetails mit Mengen, Kosten, Nährwerten, Geräten, Allergenen, Aufbewahrung | MVP | 15–18; T-032 |
| R-010 | Nummerierte Kochschritte, sichere Garparameter, Kochmodus, parallele Timer, optional Wake Lock, Kochabschluss; später Sprache/Schrittbilder | MVP Basis / später | 15–18; T-013–014, T-049 |
| R-011 | Favoriten, Bewertungen, Rezeptvarianten, Wiederholungsrhythmus und Abwechslung | MVP Favoriten/Wiederholung; weitere Tiefe offen | 19–20; T-027 |
| R-012 | Persistente chargenbasierte Vorräte, Lagerorte, Kauf-/Öffnungs-/Haltbarkeitsdaten, Grundzutaten und manuelle Erfassung; keine Phantomvorräte | MVP | 21–28; T-008, T-011–015, T-034 |
| R-013 | Bestätigter Kauf/Verbrauch, Teilmengen, Einfrieren, Korrekturen, Restegerichte auch ohne Zukauf, MHD vs Verbrauchsdatum; Wochenwechsel ohne Reset | MVP Basis | 21–28; T-012–017, T-025, T-034, T-044–047 |
| R-014 | Lebensmittelbilanz, Barcode/Bon/Foto/Sprache; Korrektur vor Übernahme | später | 21–28; T-035 |
| R-015 | Deutscher Saisonkalender, Herkunft/Anbau soweit bekannt, saisonale Präferenzen | MVP Basis | 29–32 |
| R-016 | Geräteauswahl, Alternativen, Kapazität, Garzeit/Temperatur, aktive/Gesamtzeit, wenig Abwasch/One-Pot/Meal Prep; Modelle/Energie später | MVP Basis / später | 29–32; T-006 |
| R-017 | Interaktive Einkaufsliste: Kategorien, Filialen, Mengen, Produkte, Preise, Alternativen, manuelle Einträge; erledigte ausblenden, Undo, Fortschritt | MVP | 33–37, UX; T-036–041, T-048 |
| R-018 | Offline-Einkaufsmodus, persistente Liste, Filialwechsel, Mengen-/Produktkorrektur, lokale Bestätigung und kontrollierter Sync; Abhaken ohne Buchung | MVP | UX; T-031, T-036–049, T-052 |
| R-019 | Teilen, Haushalte, Erinnerungen, Historie, Statistiken, korrigierbare Lernpräferenzen | Teilen MVP Vorschlag; Live-Sync und weitere Tiefe offen/später | 33–37; T-027, T-052 |
| R-020 | Harte/weiche Regeln und Zielkonflikte; keine stille Lockerung; strukturierter Produktkatalog mit Herkunft und Verifizierungsstatus, Fallbacks | MVP | 38–44; T-001–006, T-018–020, T-026, T-028–029 |
| R-021 | Freiwilliger Standort, Datenschutz für Gesundheitsdaten, Einwilligung, Export/Löschung, serverseitige Rechteprüfung/Haushaltstrennung | MVP | 38–44; T-030, T-033 |
| R-022 | Mobile-first Lifestyle-UI, fünf Hauptbereiche, Progressive Disclosure, direkte Wochenplanbearbeitung, Safety sichtbar, Hintergrundautomatisierung | MVP | 41–44, UX; T-050–051 |
| R-023 | Modulare PWA, austauschbare Adapter, KI-Validierung, Caching, keine erfundenen Daten, kontrollierte Offline-Fallbacks | MVP | 41–44; T-028–032 |
| R-024 | XTend 0.9 als erwartete, noch nicht verifizierte SDK-Baseline, ggf. Patches; Dokumentation vor Import | M0 Setup | D022–D023; G-001–004 |

## Releasegrenzen
Der erste Vertical Slice ist ein Nachweis des Kernkreislaufs und keine MVP-Reduktion. Fehlende Datenquellen sind ein Blocker für Live-Funktionen; Testdaten nur gekennzeichnet. MVP-Freigabe benötigt die vollständige atomare Requirements-/Test-Matrix, insbesondere zusätzliche Tests für R-003, R-007, R-009–011, R-015–016, R-019, R-021–023. Alle Akzeptanzabsichten sind vor Umsetzung zu konkretisieren. Bei unauflösbaren Zielkonflikten Nutzer informieren; niemals Safety zugunsten Budget/Komfort lockern.
