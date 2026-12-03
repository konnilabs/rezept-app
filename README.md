# Rezept-App

Mobile-first-Demo für Wochenplanung, Einkauf, Vorräte und Kochen. Vier bebilderte Rezepte und ein fiktiver Haushalt machen den Ablauf direkt nach dem ersten Start bedienbar. Die responsive Shell folgt den Konzeptentwürfen und verwendet die fünf Bereiche Start, Plan, Einkauf, Vorräte und Profil.

## Lokal starten

Voraussetzung ist Node.js ab 24 mit npm. Im ausgecheckten Repository ausführen.

```sh
npm ci
npm start
```

Danach [http://127.0.0.1:4173](http://127.0.0.1:4173) öffnen. Der erste Build benötigt den gepinnten XTend-Quellstand und die Abhängigkeiten aus dem Lockfile. Spätere Starts können den vorhandenen Build mit `npm run serve` verwenden. `dist/` ist eine statische PWA. Service Worker und Installation benötigen localhost oder HTTPS.

## Einmal durch die Demoküche

1. Im **Plan** einen Tag wählen, ein Rezept öffnen oder eine Mahlzeit tauschen. Unter „Weitere Planaktionen“ lassen sich Plätze verschieben, fixieren und entfernen. „Plan erstellen“ übernimmt Zeitraum, Mahlzeiten, Portionen und optional ein Budget.
2. Unter **Einkauf** den berechneten Packungsbedarf ansehen. Eine Position abhaken oder unter „Menge anpassen“ eine tatsächliche Teilmenge markieren. „Kauf bestätigen“ bucht den Zugang in den lokalen Vorrat. Offene Mengen bleiben auf der Liste.
3. Im Rezept den **Kochmodus** öffnen. Nach dem letzten Schritt den Verbrauch bestätigen. Der Abschluss setzt passenden Bestand und ein verträgliches Demoprofil voraus. Mehrere Küchentimer behalten ihre Zielzeit beim Neuladen.
4. Unter **Vorräte** Zutaten und Chargen korrigieren. Unter **Profil** eine Vorgabe ändern und die Auswirkungen auf bestehende Mahlzeiten ansehen. Rezepte und Favoriten sind über **Start** erreichbar.

Einkauf, Buchungsjournal und Vorräte bleiben in IndexedDB auf diesem Gerät. Die App kennzeichnet Buchungen als lokal ausstehend. Die Preise sind synthetische Packungsschätzungen. Ein autoritativer Sync-Dienst, KI-Vorschläge, Nährwertquellen und Händleranbindungen gehören zur weiteren Produktentwicklung.

## Technik und Verifikation

Die Shell ist in Source8-RMTX geschrieben. Maraca baut die Runtime, die lokalen App Services, das Manifest und den Service Worker. Der Anzeigename steht in `src/product.ts`. Die Domäne `rezapp` bleibt für Services und lokale Speicherung stabil.

```sh
npm run check
npm test
npm run build
npx playwright-core install chromium
npm run test:browser
```

Für ein vorhandenes Chromium kann `CHROMIUM_PATH` auf dessen ausführbare Datei zeigen. Der Browsertest startet den XTend-Server auf einem freien lokalen Port.

- [Demoarchitektur, Daten und Testnachweise](docs/demo.md)
- [Docker-Betrieb und Plesk-Reverse-Proxy](docs/deployment.md)
- [SDK-Freeze und Patchregister](docs/adr/0001-xtend-baseline.md)
- [Projektregeln](AGENTS.md) und [Working Document](docs/working-document.md)
- [Requirements](docs/requirements.md), [Architektur](docs/architecture.md) und [Design](docs/design-guidelines.md)
- [Roadmap](docs/roadmap.md), [Abnahmekatalog](docs/testing.md) und [ursprünglicher Handoff](docs/codex-handoff.md)
