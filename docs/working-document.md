# Rezept-App · Product & Engineering Working Document

**Version 0.5 · 02.12.2026 · Documentation bootstrap / Konzeptphase**

Fortgeschriebene Arbeitsfassung auf Grundlage der Projektdatei v0.4, der ursprünglichen Master-/UX-Prompts und der bestätigten Repository-/Codex-Übergabe. Die Projektdatei v0.4 bleibt als historischer Ursprung unverändert im ChatGPT-Projekt erhalten (einschließlich der dortigen Originalfassung v0.1); dieses Dokument ist die operative Repository-Fassung, keine byteidentische Kopie. Detailanforderungen der Originalprompts bleiben maßgeblich. Architekturentscheidungen sind Vorschläge, sofern nicht ausdrücklich bestätigt. Abgeleitete Spezifikationen: [Requirements](requirements.md), [Architecture](architecture.md), [Design](design-guidelines.md), [Roadmap](roadmap.md), [Testing](testing.md), [Codex Handoff](codex-handoff.md).

**Fortschreibung 03.12.2026.** Der Auftrag zur lauffähigen Demo konkretisiert D022/D023. Ein gepinnter XTend-0.9-Checkout, RMTX, Maraca App Services und PWA-Assist tragen den lokalen Produktkreislauf. Der Konzeptstand unten bleibt als Planungsgrundlage erhalten. Aktueller Implementierungsstand und Prüfergebnisse stehen im [Demobericht](demo.md).

**Bereitstellung 03.12.2026.** Auf Nutzerauftrag ist die Demo als Dockercontainer
auf dem bestehenden Server `ccs-networks.de` installiert. Plesk stellt Reverse
Proxy und Let's-Encrypt-HTTPS für `rezept-app.ccs-networks.de` bereit. Build,
Betrieb, Browserprüfung und verbleibende Produktgrenzen stehen im
[Deploymentbericht](deployment.md). Die Hostingentscheidung gilt für diese
Demo; M0.6 und die MVP-Freigabe bleiben offen.

## 01 · Produktvision

Die Produktvision umfasst fünf Säulen: Wirtschaftlichkeit, Individualität, Nachhaltigkeit, Alltagsorganisation und Einkaufseffizienz. Der Produktkreislauf lautet Wünsche → Planen → Einkaufen → Kochen → Verwerten → Lernen. Zielmarkt für die Einkaufsdaten ist Deutschland. PWA als initiale Plattform, frische Lifestyle-Shell statt SaaS-/Dashboard-Ästhetik. Rezept-App ist ein Arbeitstitel, Piatto ausschließlich konzeptionelle Orientierung.

## 02 · Bestätigte Anforderungen

### Erweiterte Anforderungsbasis (Master-Prompt, Kapitel 1–44)
Die folgenden Bereiche sind verbindliche Produktanforderungen; die Zuordnung zu Releases ist separat zu betrachten. Die Originalprompts im Projektgespräch bleiben maßgeblich für Detailanforderungen.

| Kapitel | Anforderungsbereich | Konkretisierung |
|---|---|---|
| 1–5 | Profil und Ernährung | Haushaltsmitglieder, Portionen, dauerhafte und temporäre Einstellungen, Allergien, Intoleranzen, harte Ausschlüsse, abgestufte Vorlieben, Ernährungsformen, Makroziele, Küchen und Geschmack; Suche und Freitext; Konflikterkennung |
| 6–10 | Budget und Einkauf | Wochen-/Monatsbudget, Zutatenwert versus Anschaffungskosten, Packungsgrößen, tatsächliche Ausgaben, deutsche Händler und Filialen, Kundenkarten, PLZ/Ort/optionale Adresse oder GPS, Radius, Mobilität, reguläre Preise und Angebote samt Gültigkeit, Rabattbedingungen und Verfügbarkeit; Warenkorb statt isolierter Einzelpreisoptimierung; Ersparnis, Ausgewogenheit, Bequemlichkeit, Route |
| 11–14 | Wochenplanung | Mahlzeiten und Personen je Tag, auswärtige Mahlzeiten, Meal Prep, Kochzeit, wiederkehrende Wunschabfrage mit vorausgewählten Einstellungen, KI-Rezepte und Wochenoptimierung; Austausch, Verschieben, Fixieren, Teilregenerierung, Zutatenersatz und automatische Neuberechnung vor/nach Einkauf |
| 15–18 | Rezepterlebnis | Rechtmäßig nutzbare oder gekennzeichnete KI-Bilder, Wiederverwendung, Rezeptdetails mit Mengen, Kosten, Nährwerten, Geräten, Allergenen, Aufbewahrung; nummerierte Kochschritte, sichere Garparameter, Kochmodus, parallele Timer, Wake Lock, Kochabschluss; später Sprache und Schrittbilder |
| 19–20 | Ernährung und Favoriten | Kalorien, Protein, Kohlenhydrate, Fett, Ballaststoffe, Zucker; portionsbezogene Berechnung, Tages-/Wochenabdeckung; Bewertungen, Rezeptvarianten, Wiederholungsrhythmus und Abwechslung |
| 21–28 | Vorräte und Zero Waste | Rezept- und wochenübergreifende Verwertung, Lagerorte, Bestandschargen, Öffnungs-/Kauf-/Haltbarkeitsdaten, Grundzutaten, manuelle Erfassung, bestätigte Einkäufe/Verbräuche, Restegerichte auch ohne Zukauf, Einfrieren, MHD versus Verbrauchsdatum, Lebensmittelbilanz; später Barcode, Bon, Foto und Sprache mit Korrektur vor Übernahme |
| 29–32 | Saison und Küche | Deutscher Saisonkalender, Herkunft und Anbau soweit bekannt; Geräteauswahl, bevorzugte Geräte, alternative Zubereitung, Kapazität, Garzeit und Temperatur, aktive/Gesamtzeit, wenig Abwasch, One-Pot, Meal Prep; später Modelle und Energieverbrauch |
| 33–37 | Haushaltsorganisation | Interaktive Einkaufsliste mit Kategorien, Filialen, Mengen, Produkten, Preisen, Alternativen, manuellen Positionen; Teilen, gemeinsame Haushalte, Erinnerungen, Historie, Statistiken, korrigierbare Lernpräferenzen |
| 38–40 | Regeln, Daten und Datenschutz | Harte und weiche Constraints, Zielkonflikte, strukturierter Produktkatalog mit Quellen und Verifizierungsstatus, freiwilliger Standort, Gesundheitsdatenschutz, Einwilligung, Export und Löschung |
| 41–44 | UX, Technik und Umsetzung | Mobile-first, modular, KI mit deterministischer Validierung, austauschbare Adapter, Caching, transparente Fallbacks, Entwicklungsphasen und Tests; keine erfundenen Daten oder Integrationen |

### UX-Ergänzung (acht Bereiche; Spezifikationsentwurf Kapitel 45–56)
Piatto dient als konzeptionelle Orientierung, nicht als Kopiervorlage. Einheitliches, intuitives Design, Progressive Disclosure, fünf Hauptbereiche, persistente interaktive Einkaufsliste, reduzierter Einkaufsmodus, bestätigte Bestandsübernahme, direkte Wochenplanbearbeitung und Automatisierung im Hintergrund sind verbindliche Anforderungen. Sicherheitswarnungen bleiben unmittelbar sichtbar.

## 03 · MVP-Scope (Vorschlag)

### Aktualisierter MVP (ersetzt die frühere Scope-Hypothese)
Der Master-Prompt definiert einen umfangreichen MVP: Profil, Allergien/Ausschlüsse, Ernährungsformen/-ziele, Budget, Händler/PLZ/optionale Adresse/Radius/Filiallimit, regionale Angebote und reguläre Preise soweit verlässlich verfügbar, Wunschabfrage, KI-Wochenplanung und Bearbeitung, Warenkorboptimierung, Einkaufsliste und Einkaufsmodus mit Offline-Bedienung, persistente Vorräte und Grundzutaten, bestätigte Bestandsbuchungen, Resteverwertung, grundlegende Haltbarkeit und Saisonplanung, Geräteauswahl und Rezeptanpassung, Rezeptbilder und KI-Bilder bei Bedarf, Rezeptdetails, Kochmodus/Timer, grundlegende Nährwerte und Favoriten mit Wiederholung. Keine dieser Anforderungen wird durch den ersten Vertical Slice gestrichen.

Spätere Erweiterungen: detaillierte Makroplanung, mahlzeitenspezifische Ziele, erweitertes Routing/Fahrtkosten/GPS/Navigation, Barcode/Bon/Foto/Sprache, Sprachkochmodus, Schrittbilder, eigene Fotos, Gerätemodelle/-anbindung/Energie, gemeinsame Haushalte, erweiterte Statistik/Bilanzen/Lernfunktionen. Einfaches Teilen im MVP ist ein Vorschlag; Live-Haushaltssynchronisation bleibt eine offene Priorisierungsentscheidung.

Erster Vertical Slice: Profil → Rezeptkandidaten → Sicherheitsprüfung → Wochenplan → Vorratsabgleich → Packungs-/Kostenrechnung → Einkauf bestätigen → Kochen bestätigen → persistenter Restbestand. Kontrollierte, klar gekennzeichnete Testdaten; keine behauptete Live-Integration.

## 04 · UX und Art Direction

Hauptnavigation: Start, Plan, Einkauf, Vorräte, Profil. Rezepte und Favoriten sind über Start/Plan erreichbar; Budget über Einkauf, Statistiken und Einstellungen über Profil. Start zeigt heutige Mahlzeiten, Einkauf, Budget und dringende Vorräte ohne KPI-Wand. Rezeptkarten zeigen Bild, Titel, Zeit, geschätzte Portionskosten, Ernährungsmerkmale und Favoritenstatus. Direkte Aktionen für Austausch, Verschieben (auch ohne Drag-and-drop), Favorisieren, Entfernen und Fixieren.

Onboarding: Haushalt → Ernährung → Sicherheit → Budget → Einkaufsort/Strategie → Geräte → Wochenrhythmus; Geschmack, Vorräte, Nährwertziele und Erinnerungen vertiefend. Dauerhafte Einstellungen vorauswählen, optionale Abschnitte überspringbar. Keine unbekannten Bestände als vorhanden annehmen.

Einkauf: Planungsansicht mit Produktdetails und Kosten; Einkaufsmodus mit großen Checkboxen, Filial-/Kategoriefilter, Fortschritt, Undo, erledigte Einträge ausblenden, manuelle Ergänzungen, Mengen-/Produktkorrektur, optional Wake Lock. Abgehakte Produkte bleiben bis zur Bestätigung unverbindlich. Nicht gekaufte Positionen bleiben offen. Manuelle Einträge überleben Neuplanung. Offline-Liste lokal persistent, spätere kontrollierte Synchronisation. Ziel: ein Antippen für Öffnen/Abhaken/Undo/Favorisieren/Filialwechsel; 2–3 Interaktionen für Austausch; Touch-Ziele möglichst 44 CSS-Pixel. Ziele nicht gemessen.

Explorative Palette: Creme #FAF8F3, Sand #EFE8DC, Salbei #879B72, Honig #F4D477, Kakao #593727, Espresso #30251F. Piatto öffentlich beschrieben, installierte App nicht praktisch geprüft. Eigenständiges Branding und Kontrastprüfung offen. WCAG 2.2 AA als Ziel.

## 05 · Architekturhypothese und Engineering-Setup

XTend ist bevorzugter Kandidat, nicht abschließend freigegeben. React/Next.js ist die historische Alternative. XTend Core, RMT, XRouter, Fabric und Maraca für UI, State, Routing, Runtime und Build/PWA evaluieren; RMTX und XTensions nach Reifegradprüfung. AppServices als möglicher typisierter Integrationspunkt. Grundlage bisher: dokumentierte Plattformfähigkeiten, kein ausgeführter Build oder Source-Audit.

Vorgesehener SDK-Freeze: **XTend 0.9**, gegebenenfalls mit domänenspezifischen Patches (Nutzerangabe vom 02.12.2026, noch nicht endgültig gepinnt). SDK, Infrastruktur und Build-Konfiguration werden später über Codex oder separate autorisierte Uploads/Importe realisiert. Keine erfundene SDK-API, keine Implementierung in diesem Bootstrap. Version/Commit/Digest, Rechte, Patchliste und technische Eignung sind bei Import zu verifizieren; siehe [ADR-0001](adr/0001-xtend-baseline.md).

Vorschlag: eigenständiges Repository rezept-app, modularer Monolith, TypeScript, PostgreSQL, IndexedDB, Service Worker, persistente Sync Queue, Job Queue, S3-kompatibler Bildspeicher und containerbasiertes Deployment. Domain Layer von XTend entkoppeln. Module: Profile, Recipes, Planning, Inventory, Shopping, Pricing, Nutrition, Kitchen, Preferences; Safety Engine, Shopping Optimizer, Inventory Ledger und Planning Engine als fachlicher Kern. KI-Orchestrierung serverseitig mit austauschbaren Providern. Repository bestätigt; Hosting und konkrete Service Contracts noch offen.

Offline: Anzeige, Abhaken, Undo, Filialwechsel, Ergänzung, Korrektur und lokale Einkaufsbestätigung; keine Live-Preise oder neue KI-Alternativen ohne Verbindung. Synchronisationsstatus, Versionskonflikte, Idempotenz und sichere lokale Datenhaltung vorsehen. Timer mit persistenten Zielzeitpunkten; Benachrichtigung bei geschlossener PWA nicht garantiert.

### Entwicklungsrepository und Codex (Stand 02.12.2026)
- Repository: [konnilabs/rezept-app](https://github.com/konnilabs/rezept-app); Clone: https://github.com/konnilabs/rezept-app.git.
- Repository-ID 1480949304, öffentlich, nicht archiviert, Default Branch main. Pull, Push, Admin, Maintain und Triage laut API erlaubt. Vor Bootstrap vorhandener Initial commit f1ecc6a75fa0f723445c8191a64096bcd87d65e3 mit README verifiziert.
- Codex als bevorzugter Implementierungsweg bestätigt. Direkte Task-Initiierung aus dem Projektchat nicht verfügbar/nicht nachgewiesen. Codex-Umgebung, Workspace-Verfügbarkeit und Checkout noch zu prüfen. Projektdateien nicht als automatisch übertragen voraussetzen.
- Nutzer bestätigt Dokumentations-Bootstrap vor SDK-Import und Implementierung; dieses Paket ist die versionierte Handoff-Basis. SDK, Build, Deployment und produktive Daten bleiben uninitialisiert. Folgearbeit über Branch/PR mit Tests und Review.
- Öffentliches Repository: vor Veröffentlichung proprietärer XTend-Komponenten, interner Daten und weiterer Spezifikationen Sichtbarkeit und Rechte prüfen; keine Secrets oder personenbezogenen Daten committen. Kein Lizenzentscheid getroffen.
- Referenzen aus v0.4: [Using Codex Cloud](https://help.openai.com/en/articles/20001545-using-codex-cloud), [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).

## 06 · Domänenmodell und Planungsengine

Zusätzlich zu den ursprünglichen Entitäten (Household, MemberProfile, DietaryConstraint, Ingredient, PantryItem, Recipe, RecipeIngredient, Retailer, Product, Offer, PriceObservation, MealSlot, MealPlan, ShoppingListItem): User, HouseholdMember, PreferenceProfile, WeeklyOverrides, Allergen, IngredientAlias, ProductIngredient, ProductPackage, NutritionProfile, Store, DiscountCondition, RecipeVersion, RecipeStep, RecipeImage, MealAssignment, InventoryLot, InventoryTransaction, InventoryReservation, ShoppingList, Purchase, PurchaseItem, BudgetPeriod, KitchenDevice, CookedFoodLot, CookingSession, RecipeRating, Favorite, NotificationRule, DataSource, ConsentRecord. Logischer Entwurf, kein physisches Schema. Überlappende historische Begriffe werden bei Modellierung geklärt.

Inventory Ledger: Planung reserviert, Einkauf bestätigt Zugang, Kochabschluss bestätigt Abgang. Einfrieren ändert Zustand/Lagerort; Entsorgung und Korrekturen sind Transaktionen. Wochenwechsel setzt Bestand nicht zurück. Abhaken allein erzeugt keine Buchung. Beispiel: 200 g gekauft, 40 g bestätigt verbraucht, 160 g Rest. Geld in Cent/Decimal; Einheiten normalisieren, Masse/Volumen nur mit belastbarer Dichte umrechnen.

ShoppingListItem: origin, requiredQuantity, plannedPurchaseQuantity, actualPurchaseQuantity, plannedProductId, actualProductId, estimatedPrice, actualPrice, checkedAt, confirmedAt, status, version. Unbekannter Ist-Preis bleibt unbekannt. Teilkäufe und Korrekturen berücksichtigen.

Planning Pipeline: Kandidaten aus Katalog/KI → Schema- und Sicherheitsvalidierung → Mahlzeitenzuordnung → Mengenaggregation → Vorratsallokation nach Haltbarkeit → Verpackungs-/Warenkorboptimierung → Scoring → Konfliktauflösung. Iterative Rückkopplung zwischen Plan und Warenkorb. Harte Regeln: Allergien, Ausschlüsse, verbindliche Ernährungsform, Geräteverfügbarkeit, Lebensmittelsicherheit, fixierte Mahlzeiten (bei Sicherheitskonflikt blockieren), Händler-/Radius-/Filiallimits. Weiche Ziele: Kosten, Zeit, Restmengen, Nährwerte, Geschmack, Saison, Vielfalt; Budget optional hart. Normalisierte gewichtete Zielfunktion; keine eigenständige Lockerung harter Regeln.

Planänderung löst Sicherheitsprüfung, Mengen-, Nährwert-, Reservierungs-, Haltbarkeits-, Einkaufs-, Budget- und gegebenenfalls Routenberechnung aus. Bestätigte Einkäufe bleiben bestehen. Domain Events und versionierte Pläne; doppelte Bestätigung darf keine Doppelbuchung erzeugen.

KI generiert strukturierte Rezeptversionen und Varianten, interpretiert Eingaben und erzeugt Bilder. Deterministische Systeme validieren Allergene, Geräte, Mengen, Preise, Nährwerte und Bestände. Rezept- und Bildcache; Bilder asynchron. Keine positive Allergenfreigabe bei unzureichenden Daten.

## 07 · Datenquellen, Recht und Risiken

Kandidaten (nicht verifiziert): Open Food Facts, Bundeslebensmittelschlüssel, USDA FoodData Central, OpenStreetMap, OSRM/GraphHopper, Händler-/Prospektanbieter, Rezept- und KI-Provider. Vollständige deutsche filialbezogene Normalpreise sind kritische Abhängigkeit. Jede Beobachtung mit Quelle, Abrufzeit, Gültigkeit, Region und Status verified/unverified/estimated/unknown. Ohne Preisabdeckung keine Behauptung des günstigsten Einkaufs. Reguläre Produkte auch ohne Angebot berücksichtigen.

Sicherheit: TLS, serverseitige Autorisierung, Mandantentrennung, Verschlüsselung sensibler Daten, Secrets, Rate Limits, Input- und KI-Ausgabevalidierung, Prompt-Injection-Schutz, Audit, Backups/Restore, Export/Löschung. DSGVO Art. 6/9, Auftragsverarbeitung, Löschfristen und ggf. Datenschutz-Folgenabschätzung prüfen. Keine bestätigte Rechtskonformität. Allergien, Intoleranzen und Spuren differenzieren; laktosefrei ist nicht milcheiweißfrei. Hersteller- und Lagerhinweise beachten.

Risiken: Datenzugang/Lizenzen und Lebensmittelsicherheit kritisch; MVP-Umfang, XTend-Reife, Bestandsqualität hoch; KI-Kosten und PWA-Hintergrundgrenzen relevant. Keine Integrationen oder Preise verifiziert. SDK-Freigabe/Verfügbarkeit und Rechte für öffentliche Distribution offen.

## 08 · Milestones

| ID | Phase | Abnahmekriterium | Status |
|---|---|---|---|
| M0 | Discovery & Feasibility | XTend-Spike, Datenzugänge/Lizenzen, Requirements-Matrix | Teilaufgabe Dokumentations-Bootstrap; Gesamtgate offen |
| M1 | Product Foundation | PWA, Designsystem, Profil, Auth, Sicherheitsregeln | Offen |
| M2 | Planning Core | Validierter bearbeitbarer Wochenplan, Wunschabfrage, Favoriten | Offen |
| M3 | Inventory & Zero Waste | Konsistenter wochenübergreifender Bestand und Resteverwertung | Offen |
| M4 | Shopping Intelligence | Transparente Warenkorb-/Budgetrechnung, persistenter Offline-Einkaufsmodus | Offen |
| M5 | Cooking Experience | Rezeptbilder, Gerätevarianten, Kochmodus und Timer | Offen |
| M6 | MVP Validation & Release | Alle MVP-Kriterien, Safety, Datenschutz, Beta und Deployment | Offen |
| M7 | Advanced Intelligence | Scanner, Routing, erweiterte Ernährung und Lernfunktionen | Offen |
| M8 | Household & Ecosystem | Gemeinsame Haushalte, Statistiken, weitere Integrationen | Offen |

Keine Termine, Aufwandsschätzungen oder Verantwortlichen festgelegt. Konzeptentwürfe sind keine abgeschlossenen Implementierungsmeilensteine.

## 09 · Decision Log

| ID | Entscheidung | Status |
|---|---|---|
| D001 | PWA als initiale Plattform | Bestätigt |
| D002 | Lifestyle statt Dashboard | Bestätigt |
| D003 | Referenzscreen nicht verbindlich | Bestätigt |
| D004 | TypeScript / React / PostgreSQL | Historische Hypothese; React-Alternative |
| D005 | Kuratierte Rezepte als MVP-Basis | Vorschlag, ergänzend zur KI |
| D006 | Regelbasierte Engine vor KI-Optimierung | Historischer Vorschlag; D011 konkretisiert Validierung |
| D007 | Produktname und Branding | Offen |
| D008 | XTend bevorzugt evaluieren; D004 React/Next.js historische Alternative | Vorschlag |
| D009 | Deutschland als Zielmarkt für Einkaufsdaten | Bestätigt durch Master-Prompt |
| D010 | KI-Rezeptgenerierung im MVP; D005 kuratierter Katalog als ergänzende Basis | Bestätigt / Basis Vorschlag |
| D011 | KI mit deterministischer Sicherheits- und Berechnungsvalidierung | Bestätigt |
| D012 | Fünf Hauptbereiche Start, Plan, Einkauf, Vorräte, Profil | UX-Entwurf gemäß Ergänzung |
| D013 | Interaktive persistente Einkaufsliste und Einkaufsmodus | Bestätigt |
| D014 | Abhaken getrennt von bestätigter Bestandsbuchung | Konkretisierung |
| D015 | Inventory Ledger, modularer Monolith und eigenständiges Repository | Vorschlag / Repository bestätigt |
| D016 | Progressive Disclosure, Piatto nur als Inspiration | Bestätigt |
| D017 | Live-Haushaltssynchronisation: MVP oder spätere Phase | Offen |
| D018 | Projektdatei als Dokumentationsbasis statt persönlicher Page | Vorgeschlagen; Projektquellen-Import durch Nutzer erforderlich |
| D019 | GitHub-Repository konnilabs/rezept-app | Bestätigt; Zugriff verifiziert |
| D020 | Codex als bevorzugter Implementierungsweg | Bestätigter Wunsch; Umgebung und Task-Ausführung offen |
| D021 | Versionierte Spezifikation und AGENTS.md; Branch-/PR-Workflow | Dokumentations-Bootstrap bestätigt; Folgeworkflow vorgeschlagen |
| D022 | Dokumentations-Bootstrap vor SDK/Infra/Implementierung; Import später über Codex oder separate Uploads | Bestätigt |
| D023 | Erwarteter SDK-Freeze XTend 0.9 ggf. domänenspezifische Patches | Vorgesehene Baseline; konkrete Revision, Freigabe und Patchliste offen |
| D024 | Repository als versionierte Engineering-Handoff-Basis; Working Document und abgeleitete Spezifikationen | Konkretisierung; Projektquellen-Abgleich weiterhin nötig |

## 10 · Offene Fragen und nächster Schritt

M0: Codex-Umgebung prüfen, XTend 0.9-Quelle und Nutzungsrechte klären, reproduzierbar importieren/pinnen, XTend Technical Spike (Build, PWA, Custom Styling, Routing, Offline, AppServices); Datenquellen-Matrix mit Lizenz, Abdeckung, Aktualität und Kosten; vollständige atomare Requirements-/Test-Matrix; UI-Flow-Prototypen. Offene Entscheidungen: Hosting, KI-Provider, Geschäftsmodell, Budgetgrenze, Haushalts-Sync-Priorität, zulässige Datenanbieter und konkrete Sicherheitsregeln. Keine produktive Implementierung nachgewiesen. SDK-Patches nur bei nachvollziehbarem Bedarf nach Review.

## 11 · Ideen-Backlog

Die ursprünglich unpriorisierten Ideen sind teilweise inzwischen verbindliche Anforderungen (Saison, Haltbarkeit, Resteverwertung, Substitutionen, Einkaufsmodus). Siehe aktualisierten MVP. Rezeptimport bleibt eine offene Erweiterung. Ergänzende technische Vorschläge: Undo, Rezeptversionen, Idempotenz, Offline-Konfliktauflösung, barrierefreie Alternativen, Observability, Migrationen, KI-Kostenlimits und Provider-Ausfallmanagement.

## 12 · Pflege und Changelog

Statuskonvention: Bestätigt / Vorschlag / Offen / In Arbeit / Blockiert / Erledigt. Bei Revision aktuelle Projekt- und Repository-Version lesen, IDs und Changelog pflegen, bestätigte Anforderungen nicht stillschweigend entfernen. Originalprompts und historische Projektdatei v0.4 (mit Anhang A v0.1) bleiben für vollständige Details maßgeblich. Neue Dateiversionen müssen bei Bedarf vom Nutzer als Projektquelle hinterlegt bzw. ersetzt werden; direkter Schreibzugriff auf ChatGPT-Projektquellen ist nicht nachgewiesen. Repository-Version und Projektstand bewusst abgleichen.

**02.12.2026 – v0.1:** Initiales Briefing dokumentiert; MVP, UX-Richtung, Architekturhypothese, Risiken und Milestones ergänzt. Noch keine Implementierung oder Quellenvalidierung erfolgt.

**02.12.2026 – v0.2 (rekonstruiert):** Master-Prompt, XTend-Hypothese, Domänenmodule, KI-/Optimierungsstrategie und Roadmap ergänzt.

**02.12.2026 – v0.3:** UX-Ergänzung, fünf Hauptbereiche, persistenter Einkaufsmodus, Offline und Bestandsbestätigung integriert; ursprüngliche v0.1-Inhalte als historischer Anhang erhalten. Keine produktive Implementierung, keine verifizierten Datenintegrationen.

**02.12.2026 – v0.4:** Repository hinterlegt, GitHub-Zugriff und gemeldete Berechtigungen verifiziert, Codex-Handoff und offene Setup-Schritte dokumentiert. Keine Änderung am Repository; keine Task-Ausführung.

**02.12.2026 – v0.5:** Fortgeschriebene Repository-Arbeitsfassung, vorhandenen Initial-Commit verifiziert, Dokumentations-Bootstrap und SDK-Freeze-Hypothese ergänzt; D022–D024, dedizierte Spezifikationen und Handoff. Keine produktive Implementierung, kein SDK-Import, kein Build/Testlauf, keine Codex-Task-Ausführung in dieser Revision. Git-Historie belegt den Upload.

## 13 · Test- und Abnahmespezifikation

Der vollständige initiale Katalog T-001–T-052 aus v0.4 wird in [Testing](testing.md) weitergeführt; alle Tests nicht ausgeführt. Zusätzliche vorgeschlagene M0-Gates sind separat gekennzeichnet.
