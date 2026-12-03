# Architecture · Rezept-App

Die folgende Fassung dokumentiert den Planungsstand vom 02.12.2026. Umsetzung, Testabdeckung und offene Produktgates der ersten lauffähigen Version stehen im [Demobericht vom 03.12.2026](demo.md).

Status: Architekturhypothese / Engineering-Handoff, keine bestätigte Runtime. D001, D011, D019–D023 beachten. [ADR-0001](adr/0001-xtend-baseline.md) enthält den vorgesehenen SDK-Freeze.

## 1. Systemgrenzen und Architekturtreiber
Mobile-first installierbare PWA; offline nutzbarer Einkauf; deterministische Sicherheits- und Rechenregeln; nachvollziehbare Preise; persistente Vorräte; Datensparsamkeit. Vorgeschlagen: modularer Monolith, TypeScript, PostgreSQL, IndexedDB, Service Worker, persistente Sync Queue, Job Queue, S3-kompatibler Bildspeicher, Container-Deployment. Keine Festlegung konkreter Runtime, Hosts, Packages, Datenbankschema, Auth- oder KI-Provider. Domain unabhängig von XTend, UI und Persistenz. React/Next.js nur historische Alternative; kein automatischer Fallback.

```mermaid
flowchart TD
    UI[XTend PWA Shell] --> APP[Application Services]
    UI --> LOCAL[Local projection and sync queue]
    LOCAL --> APP
    APP --> DOMAIN[Domain modules and engines]
    DOMAIN --> PORTS[Typed ports]
    PORTS --> DB[(Persistence)]
    PORTS --> JOBS[Background jobs]
    PORTS --> EXT[Provider adapters]
    JOBS --> EXT
    EXT --> SRC[Recipe, product, price, nutrition and AI sources]
```

Logisches Modell, keine importierten SDK-Komponenten. XTend Core, RMT, XRouter, Fabric, Maraca sowie AppServices anhand tatsächlicher SDK-Quellen evaluieren; RMTX/XTensions nur nach Bedarf/Reifegrad. Framework-API, Hosting, Auth, Persistenz und Netzgrenzen im M0-Spike bestätigen. PWA-App-Shell, responsive Views, routing/state und service worker lifecycle testen, nicht voraussetzen.

## 2. Modulgrenzen (Vorschlag)
| Modul | Verantwortung | Logische Kernentitäten |
|---|---|---|
| Profile / Preferences | Haushalt, temporäre Einstellungen, Safety-Constraints, Ziele, korrigierbare Lernpräferenzen | User, Household, HouseholdMember, PreferenceProfile, WeeklyOverrides, DietaryConstraint, ConsentRecord |
| Recipes / Nutrition / Kitchen | Versionierte Kandidaten, Schritte, Nährwerte, Zutaten-/Allergenauflösung, Gerätevarianten, Bilder, Favoriten | Recipe, RecipeVersion, RecipeIngredient, Ingredient, IngredientAlias, Allergen, RecipeStep, RecipeImage, NutritionProfile, KitchenDevice, RecipeRating, Favorite, CookingSession |
| Planning | Mahlzeitenplan, Wünsche, Constraints, Scoring, Versionierung, Replan | MealPlan, MealSlot, MealAssignment |
| Inventory | Chargen, Lagerorte, Haltbarkeit, Reservierungen und bestätigte Buchungen | InventoryLot, InventoryTransaction, InventoryReservation, CookedFoodLot |
| Shopping | Einkaufsliste, manuelle Einträge, Bestätigung, Teilkäufe, Einkaufssync | ShoppingList, ShoppingListItem, Purchase, PurchaseItem, BudgetPeriod |
| Pricing / Data Sources | Produkte/Packungen/Filialen/Angebote, Herkunft, Preise und Datenqualität | Product, ProductIngredient, ProductPackage, Retailer, Store, Offer, DiscountCondition, PriceObservation, DataSource |
| Notifications | Erinnerungsregeln, begrenzte Browser-/PWA-Fähigkeiten | NotificationRule |

Namen sind logische Entwürfe. MemberProfile/HouseholdMember und PantryItem/InventoryLot aus v0.1 später konsolidieren; keine unvalidierten physischen Tabellen. Module besitzen eigene Zuständigkeiten und stellen typisierte Use Cases bereit. Keine UI-/Providerabhängigkeit im fachlichen Kern. Anwendungsschicht orchestriert mehrere Module in definierten Transaktionen. Datenbankimplementierung kann vorerst gemeinsam sein.

## 3. Safety und Planung
1. Validierte Profile, Wochenoverrides, Geräte, Planparameter und bekannte Datenrevisionen erfassen. Kandidaten aus kuratiertem Katalog oder KI als strukturierte Entwürfe normalisieren.
2. Safety Engine prüft Zutaten und Aliasauflösung, Allergene, Ausschlüsse, Ernährungsform, Geräte und Lebensmittelsicherheit. Unbekannte oder widersprüchliche Information nicht als sicher freigeben. Fixierung schützt nicht gegen Safety-Konflikt. Laktosefrei ist nicht milcheiweißfrei; Spurenrisiko unterscheiden.
3. Kandidaten Mahlzeiten und Personen zuordnen, Portionen skalieren, Mengen aggregieren. Vorratsallokation nach Charge und Haltbarkeit (FEFO als Vorschlag, Verbrauchsdatum beachten), Reservierung getrennt vom Ist-Bestand.
4. Shopping Optimizer deckt Nettobedarf durch tatsächliche Packungsgrößen und zulässige Filialen ab, berücksichtigt Angebotsgültigkeit und Rabattbedingungen. Reguläre Preise einbeziehen. Zutatenwert, erwartete Anschaffung und bestätigte Ausgaben getrennt rechnen.
5. Weiche Ziele (Kosten, Zeit, Reste, Nährwerte, Geschmack, Saison, Vielfalt) normalisiert gewichten; Budget optional hart. Harte Regeln niemals automatisch lockern. Bei unlösbarem Plan Konflikte und begrenzte sichere Optionen ausgeben; keine Preis- oder Sicherheitsgarantie.
6. Plan und Warenkorb iterativ abstimmen. Bei Austausch, Verschieben, Fixieren, Entfernen, Teilregeneration oder Ersatz neue Revision validieren, Mengen/Reservierungen/Nährwerte/Haltbarkeit/Einkauf/Budget und ggf. Routen aktualisieren. Bestätigte Einkäufe bleiben erhalten.

Deterministische Kernberechnung mit kontrollierten Daten, nachvollziehbaren Eingaberevisionen und stabilem Tie-Breaking als Vorschlag. Geld in Cent/Decimal; Menge und Einheit getrennt; nur belastbare Dichte für Masse↔Volumen. Missing/estimated/verified Informationen explizit, nicht null als 0 interpretieren. KI darf strukturierte Rezepte/Varianten, Textinterpretation und Bilder vorschlagen, nie allein Sicherheits-, Preis- oder Nährwertentscheidung treffen.

## 4. Inventory Ledger und Einkaufstransaktionen
- Planung erzeugt/ändert Reservierungen, keine Ist-Buchung. Abhaken ändert nur Listenstatus.
- Bestätigter Einkauf erzeugt idempotente Zugangstransaktion je tatsächlicher Position/Charge, ggf. unbekannter Ist-Preis; Teilkäufe erhalten offene Positionen. Manuelle Positionen bei Replanung erhalten.
- Kochabschluss bucht bestätigte Verbräuche bzw. gekochte Reste nachvollziehbar; Beispiel 200 g Zugang, 40 g Abgang, 160 g Rest. Einfrieren als Zustands-/Lagerortwechsel, Entsorgung und Korrekturen als nachvollziehbare Transaktionen. Wochenwechsel ohne Reset.
- Bestandsänderungen und Bestätigungsstatus atomar auf autoritativem Speicher schreiben. Optimistic concurrency/version und eindeutige Command-ID als Vorschlag; Duplikat liefert voriges Ergebnis, Konflikte explizit melden. Keine negativen Ist-Bestände ohne definierte Korrektur-/Konfliktbehandlung.
- ShoppingListItem: origin, requiredQuantity, plannedPurchaseQuantity, actualPurchaseQuantity, plannedProductId, actualProductId, estimatedPrice, actualPrice, checkedAt, confirmedAt, status, version. Keine Bestandsübernahme durch bloßes Abhaken.

## 5. Schnittstellen und Events (logisch, keine SDK- oder API-Signaturen)
| Use Case | Eingabe (Entwurf) | Ergebnis |
|---|---|---|
| Generate / Edit Plan | household scope, profile/plan version, time range, meal slots, constraints | validierter Planentwurf, Konflikte, begründete Schätzungen |
| Calculate Shopping | plan version, inventory snapshot, store/price snapshot | Liste, benötigte vs geplante Mengen, Kosten/Abdeckung |
| Update Shopping Item | item ID, expected version, command ID, patch | neue Listenrevision oder Konflikt |
| Confirm Purchase | command ID, actual items/quantities/prices, expected versions | bestätigte Buchungen, offene Positionen, Budgetprojektion |
| Confirm Cooking | command ID, meal/recipe version, actual usage | Abgänge, Reste, neu berechnete Projektion |
| Sync Offline | scoped queued commands with IDs and revisions | per-command acknowledgement/conflict/retry |

Event-Namen wie PlanRevised, ShoppingItemChecked, PurchaseConfirmed, InventoryAdjusted, CookingConfirmed sind Vorschläge, keine implementierten Verträge. Wenn asynchrone Events gebraucht werden, konsistente Persistenz und Wiederholbarkeit (z.B. outbox) evaluieren. Idempotenz und Haushaltsscope auf Servergrenze erzwingen.

## 6. PWA Offline und Sync
IndexedDB und Service Worker sind Kandidaten. Offline: letzten Plan/Liste lesen, Abhaken/Undo, Filialwechsel/Filter, manuelle Ergänzung, Korrektur und lokale Bestätigung. Keine neue KI- oder Live-Preisfunktion offline vortäuschen. Lokale Befehle mit ID, Zielversion, Reihenfolge und minimalem Payload speichern; UI zeigt pending/synced/conflict, bestätigte lokale Buchung nicht als serverseitig final ausgeben. Reconnect synchronisiert dedupliziert, Konflikte sichtbar, serverseitige Rechte und Safety erneut prüfen. Keine stille Überschreibung. Logout/Accountwechsel löscht bzw. isoliert sensitive lokale Daten. Hintergrundsync/Wake Lock/Timer-Verhalten auf iOS/Android testen; Timer persistieren Zielzeitpunkte, Benachrichtigungen bei geschlossener PWA nicht garantiert.

## 7. Provider und Provenienz
Externe Daten über austauschbare Ports und normalisierende Adapter. Kandidaten, nicht geprüft: Open Food Facts, Bundeslebensmittelschlüssel, USDA FoodData Central, OpenStreetMap, OSRM/GraphHopper, Händler-/Prospekt-, Rezept- und KI-Provider. Keine garantierte API/Lizenz/Abdeckung. Vollständige deutsche filialbezogene Normalpreise kritische Abhängigkeit.
Jede Beobachtung mit source ID, Abrufzeit, Gültigkeitsintervall, Region/Filiale, Einheit/Packung, Herkunft und Status verified/unverified/estimated/unknown. Rabattvoraussetzungen, Verfügbarkeit, Pfand/Grundpreis bei Eignung modellieren. Importvalidierung, Caching, Quotas, Retries/Backoff, Lizenz und Fehlerzustände vor produktivem Einsatz prüfen. Fehlender Preis bleibt unbekannt; kein globales günstigstes Versprechen. KI-Provider serverseitig; Schema- und Safety-Validierung, minimierte Eingaben, Prompt-Injection-Schutz. Bilder asynchron, wiederverwendbar und rechtmäßig/als KI gekennzeichnet.
M0-Datenquellenmatrix je Quelle: Eigentümer, Zugang, Lizenz/Weitergabe, Region/Filialabdeckung, Normal-/Angebotspreis, Aktualität, Kosten/Quota, Datenschutz, Testnachweis, Fallback. Alles offen bis belegt.

## 8. Security, Privacy und Betrieb
TLS, serverseitige AuthN/AuthZ, strikte Mandantentrennung, least privilege, verschlüsselte sensible Daten, Secret-Management, Rate Limits, Eingabe- und Ausgabevalidierung, Audit ohne Gesundheitsdaten/Secrets, Backups/Restore und Export/Löschung. Allergieangaben können Gesundheitsdaten sein: DSGVO Art. 6/9, Einwilligung soweit erforderlich, Auftragsverarbeitung, Löschfristen und ggf. DSFA prüfen; keine rechtliche Freigabe. Standort freiwillig, PLZ-basierte Entfernungen als Schätzung. Herstellerhinweise und Verbrauchsdatum beachten, keine positive Safety-Garantie. Providerfehler, Datenalter, Sync-Konflikte, Job-Fehler, Kostenlimits und Testnachweise observierbar machen. Keine reale personenbezogene Testdaten. Hosting, Auth, Provider, Schema, Queue, Deployment, Retention und Betriebskosten noch offen.

## 9. M0 Gates
SDK-Import und Patchfreigabe, reproduzierbarer Build, installierbare PWA, routing/state, individuelles Styling, persistenter Offline-Test und AppServices-/Service-Grenzen evaluieren. Daten- und Lizenzmatrix sowie atomare Requirements-/Test-Matrix. Architekturentscheidungen als ADR, keine Infrastruktur vor verifizierter Baseline. Siehe [Handoff](codex-handoff.md) und [Roadmap](roadmap.md).
