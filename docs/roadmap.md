# Roadmap · Rezept-App

Die folgende Fassung dokumentiert den Planungsstand vom 02.12.2026. Umsetzung, Testabdeckung und offene Produktgates der ersten lauffähigen Version stehen im [Demobericht vom 03.12.2026](demo.md).

Stand 02.12.2026. Abgeleitet aus Working Document v0.4/v0.5. Keine Termine, Aufwandsschätzungen oder Verantwortlichen beschlossen. Der Dokumentations-Bootstrap ist eine Teilaufgabe von M0, kein abgeschlossenes Gesamtgate.

| ID | Phase | Ziel / Abnahme | Status |
|---|---|---|---|
| M0 | Discovery & Feasibility | SDK-Quelle/Rechte/Revision, XTend-Spike, Datenquellenmatrix/Lizenzen, atomare Requirements-/Test-Matrix, UI-Flows | Dokumentationspaket; Rest offen |
| M1 | Product Foundation | PWA, Designsystem, Profil, Auth, deterministische Sicherheitsregeln, testbare Persistenzgrenzen | Offen |
| M2 | Planning Core | Validierter bearbeitbarer Wochenplan, Wunschabfrage, Favoriten, Replan | Offen |
| M3 | Inventory & Zero Waste | Konsistenter wochenübergreifender Bestand, Ledger, Reservierungen, Resteverwertung, Haltbarkeit | Offen |
| M4 | Shopping Intelligence | Transparente Warenkorb-/Budgetrechnung, persistenter Offline-Einkaufsmodus, bestätigte Buchungen, Datenabdeckung | Offen |
| M5 | Cooking Experience | Rezeptbilder, Gerätevarianten, Kochmodus, Timer und Kochabschluss | Offen |
| M6 | MVP Validation & Release | Sämtliche MVP-Kriterien, Safety, Datenschutz, Beta, Deployment | Offen |
| M7 | Advanced Intelligence | Scanner, Routing, erweiterte Ernährung und Lernfunktionen | Offen |
| M8 | Household & Ecosystem | Gemeinsame Haushalte, Statistiken, weitere Integrationen | Offen |

## Engineering Handoff und M0-Subtasks
| ID | Aufgabe | Akzeptanz |
|---|---|---|
| M0.1 | Dokumentations-Bootstrap | Dateien und Commit in main, abrufbar und reviewbar |
| M0.2 | Codex-Zugang und SDK-Import | Checkout, autorisierte Quelle, konkret gepinnte XTend-0.9-Revision oder bestätigte Alternative, Rechte und Patchregister |
| M0.3 | Technical Spike | Reproduzierbarer Build, PWA-Installierbarkeit, Custom Styling, Routing, State, Offline, AppServices/Service-Grenzen, dokumentierte Einschränkungen |
| M0.4 | Datenquellen-Feasibility | Matrix je Anbieter, Zugang/Lizenz/Region/Aktualität/Kosten und Testdaten-Fallback; Live-Preise nicht ungeprüft zusagen |
| M0.5 | Product/UX- und Test-Traceability | Atomare Anforderungsliste aus Originalprompts, Tests, offene Scope-Entscheidungen, UI-Flows |
| M0.6 | Architektur-Freigabe | ADRs, dokumentierte Blocker, Entscheidung zum M1-Start; kein impliziter Framework-Wechsel |

Alle Subtasks außer dem dokumentierten Bootstrap sind offen; Git-Historie belegt dessen tatsächlichen Stand. M0.2–M0.5 können teilweise parallelisiert werden, sofern Abhängigkeiten gewahrt bleiben. Kein M1-Build ohne verifizierte SDK-Basis.

## Erster Vertical Slice (nach M0)
Profil → Rezeptkandidaten → Safety → Wochenplan → Vorratsabgleich → Packungs-/Kostenrechnung → Einkauf bestätigen → Kochen bestätigen → persistenter Restbestand. Deterministische, deutlich markierte Testdaten und reproduzierbare Rechenbeispiele. Abhaken erzeugt keine Buchung; Wochenwechsel und doppelter Abschluss geprüft. Dieser Slice verbindet M1–M5, reduziert aber nicht den bestätigten MVP-Scope.

M6 verlangt nachweisbare Tests, mobile UX, Datenschutz-/Lizenzprüfung, Quellenqualität und Betriebsfreigabe. Scope-Entscheidungen (Live-Haushaltssync, einfache Teilen-Funktion, Datenprovider, Hosting, KI-Provider, Budgetgrenzen) als ADR/Decision Log pflegen. Nicht ausgeführte Tests niemals als bestanden ausgeben.
