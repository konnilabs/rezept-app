# ADR-0001 · XTend SDK Baseline und Importgrenze

Datum: 02.12.2026 · Status: **vorgesehene Baseline, nicht final freigegeben** · Bezug: D008, D022, D023.

## Kontext
Die App soll bevorzugt auf der bestehenden XTend Development Platform umgesetzt werden. Nutzer erwartet einen SDK-Freeze auf XTend 0.9 mit ggf. domänenspezifischen Patches. SDK und Infrastruktur werden später durch Codex oder separate Uploads/Importe eingebracht. Dieses Repository startet ausschließlich mit Architektur-/Engineering-Dokumentation.

## Entscheidung und Grenzen
XTend 0.9 als erwartete Baseline dokumentieren, aber keinen konkreten Tag, Commit, Paketnamen, Downloadort, Patchbestand oder Build-Befehl erfinden. SDK-Reife, Kompatibilität, Quellenzugang und Lizenz sind zu verifizieren. React/Next.js bleibt historische Alternative, keine automatische Ersatzimplementierung. Domain Layer bleibt SDK-unabhängig, soweit möglich.

## Freeze-Register der Demoversion vom 03.12.2026

| Feld | Nachweis |
|---|---|
| Basis und autorisierte Quelle | Vom Nutzer benannter aktueller Checkout von [konnilabs/xtend](https://github.com/konnilabs/xtend). |
| Revision | [b0427b80d5e6c2d1e604755daeb5a01c77b22efb](https://github.com/konnilabs/xtend/commit/b0427b80d5e6c2d1e604755daeb5a01c77b22efb), Root-Paketversion 0.9.0. |
| Import | npm bezieht das GitHub-Quellarchiv per SHA. Der Lockfile fixiert den Inhalt mittels `sha512-rPmUuGcpdkoOBj5h1/sCD4S82bEX0t56Qs7kYhhqOLOfujjymTe/afq6bAO9P3vzVARsAlredc5aSm9PIDZlsw==`. |
| Komponenten | Root-SDK einschließlich Maraca, Fabric, RMT und CLI. `@ccslabs/xtend-compiler` wird als lokaler npm-Paketlink auf `tools/` desselben Archivs aufgelöst. Die native Source8-Projektion benötigt diesen Paketnamen. |
| Lizenz | Der Checkout enthält Apache-2.0 für XTend. Die Distribution führt die zugehörigen Lizenztexte mit. Die Lizenzentscheidung für eigenen Produktcode bleibt offen. |
| Patchregister | Leer. Branding, Offline-Asset-Hook und lokale Dienste liegen im App-Repository. |
| Toolchain | Node ≥ 24, TypeScript 5.9.3, esbuild 0.28.2, Rollup 4.60.4, Terser 5.51.3. Aufgelöste Versionen im Lockfile. |
| Reproduktion | `npm ci`, `npm run check`, `npm test`, `npm run build` und `npm run test:browser`. [Bericht und Browserbedingungen](../demo.md). |
| Freigabe | Demo-Baseline für den Review. M0.6, Produktbetrieb und MVP-Freigabe bleiben offen. |

## Patch-Policy (Vorschlag)
Nur nachgewiesene Lücken/Defekte adressieren. Vor Patch Alternativen über AppServices/Adapter/Extension prüfen. Je Patch dokumentieren: ID, Basisrevision, Zweck/Requirement, betroffene Komponente, minimaler Diff, Regressionstest, Lizenz, upstream/rebase-Strategie, Rollback und Review. Patches getrennt nachvollziehbar halten, nicht SDK-Quellen still überschreiben. Eine Änderung der Baseline oder nicht rückwärtskompatible SDK-Modifikation bedarf neuer ADR. Kein unfreigegebener proprietärer Inhalt in öffentlichem Repo; keine stillen Downloads oder Leaks.

## Gate
Autorisierter Import, exakte Version, reproduzierbarer Build, tatsächliche PWA-/Routing-/State-/Offline-/Styling-/Service-Eignung und Patchnachweis. Wenn SDK fehlt oder Gate scheitert, M0 als offen/blockiert dokumentieren; keine M1- oder Build-Freigabe vortäuschen.
