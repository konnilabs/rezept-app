# Codex Engineering Handoff · Rezept-App

Die folgende Fassung dokumentiert den Planungsstand vom 02.12.2026. Umsetzung, Testabdeckung und offene Produktgates der ersten lauffähigen Version stehen im [Demobericht vom 03.12.2026](demo.md).

Stand 02.12.2026. Ziel: Codex übernimmt die technische Evaluierung und Implementierung auf Grundlage der versionierten Produktspezifikation. Der Bootstrap enthält keine SDK-Dateien, App-Sourcen, Dependencies, Workflow-YAML, Infrastruktur oder Build-Konfiguration. Es wurde keine Codex-Session gestartet.

## Ausgangslage
Repository: https://github.com/konnilabs/rezept-app, default main. Ausgangscommit vor Dokumentationspaket: f1ecc6a75fa0f723445c8191a64096bcd87d65e3. GitHub-Zugriff aus Projekt geprüft. Repository ist öffentlich; Zugriffs-/Lizenzfreigabe für proprietäre SDK vor Import nötig. Codex muss eigene Environment-/Checkout-Berechtigung prüfen. Automatischer Transfer von ChatGPT-Projektkontext ist nicht nachgewiesen.

## Phase H0 · Readiness / Environment
1. Repository in Codex öffnen, Checkout und Branch prüfen. AGENTS.md und docs lesen; offene Anforderungen/Originalprompts bei Bedarf anfordern. Keine produktiven Secrets/Personendaten verwenden.
2. SDK-Quelle und Nutzungsrechte ermitteln bzw. bereitgestellten Upload/Import annehmen. Erwarteter Freeze XTend 0.9, ggf. domänenspezifische Patches. Exakte Revision/Digest und freigegebene Bezugsform ermitteln. Bei fehlender Quelle, Berechtigung oder Lizenz blockiert melden; keine SDK-Imitation oder Framework-Wechsel.
3. Erst nach Freigabe tatsächliche SDK-Artefakte/Abhängigkeiten reproduzierbar integrieren. Toolchain/Build-Skripte ausschließlich aus realer SDK-Dokumentation ableiten. Keine Credentials committen; Umgebung für private Abhängigkeiten separat konfigurieren. Freeze-Register und Patchliste in ADR pflegen.

## Phase H1 · M0 Technical Spike (erste Engineering-Aufgabe)
Auf einem separaten Branch (Vorschlag: spike/xtend-09-readiness) minimale, wegwerfbare oder klar abgegrenzte Probe aufsetzen, ohne Produktfeatures vorwegzunehmen. Nach realem SDK-Import:
- Exakte SDK-Version/Komponenten, Provenienz und verwendete Toolchain dokumentieren; Build reproduzieren (konkrete Befehle/Logs).
- Mobile PWA-Shell mit individueller Gestaltung, Navigation/Routing und State-Verhalten evaluieren; Manifest, Service Worker und Installierbarkeit anhand tatsächlicher SDK-Fähigkeiten prüfen.
- Lokale persistente Liste mit Reload/Offline/Reconnect und minimalem Sync-Konzept prüfen; keine Live-Provider vortäuschen.
- AppServices oder tatsächlich verfügbare Integrationspunkte und Trennung von UI/Domain prüfen. XTend Core, RMT, XRouter, Fabric, Maraca; RMTX/XTensions bei Bedarf, keine erfundenen APIs.
- SDK-Lücken beschreiben, bevorzugt Adapter/Erweiterung prüfen; Patch nur minimal, dokumentiert und nach Autorisierung. Falls Browserfunktion nicht möglich, dokumentierter Fallback.
- Safety/Datenschutz und Testbarkeit der Domäne prüfen; keine reale Nutzer-/Allergiedaten.

## Deliverables / Gate
Readiness-Report mit tatsächlicher Revision, Quelle/Rechten, Toolchain, Build-/Testbefehlen und Ergebnissen, kompatiblen/fehlenden SDK-Fähigkeiten, PWA-/Offline-Evidenz, begründeten Architekturvorschlägen, Patchregister, Blockern und nächstem Schritt. G-001–G-005 referenzieren. Branch und PR zur Review; kein M1-Start/automatischer Merge ohne akzeptiertes Gate. Parallel M0-Datenquellen- und Requirements-Matrix ausbauen, keine Datenintegration ungeprüft versprechen.

## Kopierbarer initialer Codex-Auftrag
> Lies AGENTS.md und sämtliche Dokumente unter docs. Führe für konnilabs/rezept-app zunächst nur die Readiness-Prüfung und, falls eine autorisierte SDK-Quelle tatsächlich verfügbar ist, den M0 XTend Technical Spike gemäß docs/codex-handoff.md aus. Erwarteter Freeze ist XTend 0.9, ggf. domänenspezifische Patches; prüfe die konkrete Revision und Rechte. Keine erfundenen SDK-APIs, kein Framework-Wechsel, keine produktive Infrastruktur oder Live-Daten ohne Freigabe. Ist die SDK nicht verfügbar, liefere einen präzisen Blocker-Report mit benötigten Artefakten und einem reproduzierbaren Integrationsplan, ohne Dummy-SDK zu erzeugen. Arbeite bei Änderungen auf einem separaten Branch, dokumentiere tatsächliche Build-/Testbefehle und Ergebnisse, aktualisiere das Freeze-Register und erstelle einen reviewbaren PR. Beende die Aufgabe am M0-Gate; M1 bleibt offen.
