# ADR-0001 · XTend SDK Baseline und Importgrenze

Datum: 02.12.2026 · Status: **vorgesehene Baseline, nicht final freigegeben** · Bezug: D008, D022, D023.

## Kontext
Die App soll bevorzugt auf der bestehenden XTend Development Platform umgesetzt werden. Nutzer erwartet einen SDK-Freeze auf XTend 0.9 mit ggf. domänenspezifischen Patches. SDK und Infrastruktur werden später durch Codex oder separate Uploads/Importe eingebracht. Dieses Repository startet ausschließlich mit Architektur-/Engineering-Dokumentation.

## Entscheidung und Grenzen
XTend 0.9 als erwartete Baseline dokumentieren, aber keinen konkreten Tag, Commit, Paketnamen, Downloadort, Patchbestand oder Build-Befehl erfinden. SDK-Reife, Kompatibilität, Quellenzugang und Lizenz sind zu verifizieren. React/Next.js bleibt historische Alternative, keine automatische Ersatzimplementierung. Domain Layer bleibt SDK-unabhängig, soweit möglich.

## Vorgeschlagenes Freeze-Register (bei Import ausfüllen)
| Feld | Stand |
|---|---|
| Expected baseline | XTend 0.9 |
| Source / authorized access | Offen |
| Actual tag / commit / artifact digest | Offen |
| Imported component versions | Offen |
| License / redistribution permission | Offen |
| Patchset revision | Offen; Patches weder geliefert noch angenommen |
| Build/runtime/toolchain versions | Offen |
| Reproducible import/build evidence | Offen |
| Owner/reviewer and acceptance | Offen |

## Patch-Policy (Vorschlag)
Nur nachgewiesene Lücken/Defekte adressieren. Vor Patch Alternativen über AppServices/Adapter/Extension prüfen. Je Patch dokumentieren: ID, Basisrevision, Zweck/Requirement, betroffene Komponente, minimaler Diff, Regressionstest, Lizenz, upstream/rebase-Strategie, Rollback und Review. Patches getrennt nachvollziehbar halten, nicht SDK-Quellen still überschreiben. Eine Änderung der Baseline oder nicht rückwärtskompatible SDK-Modifikation bedarf neuer ADR. Kein unfreigegebener proprietärer Inhalt in öffentlichem Repo; keine stillen Downloads oder Leaks.

## Gate
Autorisierter Import, exakte Version, reproduzierbarer Build, tatsächliche PWA-/Routing-/State-/Offline-/Styling-/Service-Eignung und Patchnachweis. Wenn SDK fehlt oder Gate scheitert, M0 als offen/blockiert dokumentieren; keine M1- oder Build-Freigabe vortäuschen.
