# Rezept-App

Arbeitsrepo zur Erstellung der Rezept-App. Personalisierte, mobile-first Lifestyle-PWA für Mahlzeitenplanung, Einkauf, Vorräte und Kochen. Zielmarkt für Einkaufsdaten: Deutschland.

**Status (02.12.2026): Documentation bootstrap / M0.** Noch keine App, kein SDK, kein Build, keine produktive Integration. Bevorzugter Implementierungsagent: Codex. Vorgesehener SDK-Freeze: XTend 0.9, gegebenenfalls mit domänenspezifischen Patches; konkrete Revision und Freigabe offen.

## Einstieg

1. [AGENTS.md](AGENTS.md) – Regeln für Engineering-Agenten.
2. [Working Document](docs/working-document.md) – konsolidierter Produkt- und Engineering-Stand.
3. [Requirements](docs/requirements.md) – Anforderungs- und Scope-Index.
4. [Architecture](docs/architecture.md) – Architektur, Domänengrenzen, Datenflüsse, Sicherheit.
5. [Design Guidelines](docs/design-guidelines.md) – UX, UI und Accessibility.
6. [Roadmap](docs/roadmap.md) – Phasen und Gates.
7. [Testing](docs/testing.md) – Abnahmekatalog und Teststrategie.
8. [Codex Handoff](docs/codex-handoff.md) – Einstieg, SDK-Import und erster Technical Spike.
9. [ADR-0001](docs/adr/0001-xtend-baseline.md) – XTend-Baseline und Patch-Policy.

## Entwicklungsworkflow

`main` enthält die versionierte Basis. Folgeänderungen über kleine, reviewbare Branches und Pull Requests; Ergebnisse und offene Punkte dokumentieren. Keine erfundenen SDK-APIs, Build-Befehle oder Datenquellen. Vor SDK-Import Rechte und Quelle prüfen. Keine proprietären SDK-Dateien, Secrets, personenbezogenen Daten oder nicht freigegebenen Drittinhalte in dieses öffentliche Repository übernehmen. Lizenz für eigenen Code und Distribution der SDK sind noch nicht entschieden.

Das vollständige Arbeitsdokument aus dem ChatGPT-Projekt bleibt als Ursprung erhalten; das Repository enthält die fortgeschriebene Engineering-Basis. Bei Konflikten bestätigte Anforderungen nicht stillschweigend ändern.
