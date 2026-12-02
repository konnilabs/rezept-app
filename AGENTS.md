# AGENTS.md · Rezept-App

## Auftrag und Status
Du arbeitest an einer personalisierten Lifestyle-PWA für Rezeptplanung, Einkauf und Vorräte. Das Repository startet mit Dokumentation, nicht mit einer lauffähigen App. XTend 0.9 ist der erwartete SDK-Freeze; Patches sind möglich, aber weder SDK noch Patchstand sind verifiziert. Codex oder autorisierte separate Importe liefern die Infrastruktur. Bis dahin keine erfundenen Pakete, APIs, SDK-Sourcen, Build-Skripte oder Framework-Ersatzimplementierungen.

## Pflichtlektüre und Autorität
- Lies README.md, docs/working-document.md, docs/requirements.md, docs/architecture.md, docs/design-guidelines.md, docs/roadmap.md, docs/testing.md, docs/codex-handoff.md und relevante ADRs vor größeren Änderungen.
- Bestätigte Nutzeranforderungen und Safety-Invarianten haben Vorrang. Das Working Document konsolidiert den Projektstand; Requirements sind ein abgeleiteter Index, kein stiller Scope-Reduktionsmechanismus. Originalprompts sind ggf. außerhalb des Repositorys maßgeblich; fehlende Details kennzeichnen.
- Architekturvorschläge, SDK-Freeze, Hosting, Provider, Persistenzschema und Patchstand nicht als freigegeben ausgeben. Konflikte dokumentieren und bei sicherheitskritischen oder grundlegenden Entscheidungen eskalieren.

## Arbeitsweise
1. Aktuellen Repository-Stand, Branch, SDK-Version, vorhandene Dokumentation und offene Gates prüfen. Keine implizite Übernahme von ChatGPT-Projektdateien annehmen.
2. Aufgabe auf Requirement-/Test-/Milestone-IDs beziehen; kleine kohärente Änderungen auf einem Branch. Keine direkten Folge-Commits auf main ohne Auftrag, kein Force-Push, keine unaufgeforderten großflächigen Umstrukturierungen.
3. SDK-Integration ausschließlich anhand realer Quellen/Verträge. Version, Commit/Artefakt-Digest, Herkunft, Lizenz, Abhängigkeiten und lokale Patches dokumentieren. Domain Layer von der UI-/SDK-Laufzeit entkoppeln. Patches bevorzugt upstream-kompatibel; keine stillen SDK-Forks.
4. Wenn SDK fehlt: Readiness-Report oder dokumentierter Spike-Plan statt falschem Build-Erfolg. Kein Next.js-/React-Fallback ohne Entscheidung. Kein neuer Hosting-, Datenbank- oder KI-Anbieter ohne begründete Freigabe.
5. Bei Implementierung: typisierte Schnittstellen, modulare Domäne, kleine Funktionen, explizite Fehlerfälle, injizierbare Uhr/Provider, migrationsfähige Persistenz. Keine unnötigen Abhängigkeiten.
6. Tests lokal ausführen, sofern ausführbar; konkrete Befehle und Ergebnisse aus realem Repo ableiten und dokumentieren. Nicht ausgeführte Tests und Blocker benennen. Dokumentation und Tests gemeinsam mit Verhalten ändern.
7. Übergabe mit Zusammenfassung, Dateiliste, Tests, bekannten Risiken, neuen ADRs und nächstem Schritt. PRs klein und reviewbar halten; keine automatischen Merges ohne Auftrag.

## Nicht verhandelbare fachliche Invarianten
- Allergien, harte Ausschlüsse, verbindliche Ernährungsformen, Lebensmittelsicherheit und Geräteverfügbarkeit deterministisch prüfen. Unbekannte oder widersprüchliche Allergeninformationen niemals als sicher freigeben. Laktosefreiheit ist keine Milcheiweißfreiheit. Harte Constraints nicht selbst lockern, auch nicht bei fixierten Mahlzeiten.
- LLM-Ausgaben sind untrusted proposals. Validierung strukturierter Daten, Quellenprovenienz und deterministische Berechnung vor Verwendung. Keine erfundenen Preise, Nährwerte, Mengen, Angebote oder Datenabdeckung. Fehlende Werte explizit unknown; Schätzungen sichtbar. Keine Behauptung des günstigsten Einkaufs ohne entsprechende Abdeckung.
- Planung reserviert, Einkauf bestätigt Zugang, Kochabschluss bestätigt Verbrauch. Abhaken ist keine Buchung. Wochenwechsel löscht keinen Bestand. Doppelte Bestätigung muss idempotent sein; Teilkäufe, Korrekturen und konkurrierende Änderungen erhalten.
- Geld exakt (Cent/Decimal), Einheiten explizit; Masse/Volumen nur mit verlässlicher Dichte. Plan-, Warenkorb-, Nährwert- und Vorratsberechnung konsistent; bereits bestätigte Einkäufe bleiben bei Neuplanung erhalten.
- Offline-Einkaufsmodus lokal persistent, Undo und offene Positionen erhalten. Lokale Bestätigung als ausstehend bis autoritativer Sync; keine Live-Preise/KI-Funktion behaupten. Keine stille Konfliktüberschreibung.
- Datenschutz by design: serverseitige Autorisierung, Haushaltstrennung, Datensparsamkeit, Standort freiwillig, besonders sensible Allergieangaben, sichere lokale Speicherung, Löschung/Export, keine personenbezogenen Daten oder Secrets in Logs/Fixtures/Repo. Kein echter API-Key im Frontend.
- Mobile-first, klarer Lifestyle-Look, fünf Hauptbereiche, Progressive Disclosure; Safety-Warnungen niemals verstecken. Accessibility und Offline-Status beachten.

## Definition of Done
Anforderung und Scope dokumentiert; Code und Tests nachvollziehbar; harte Regeln und Fehlerfälle abgedeckt; Daten-/Sicherheits-/Offline-Konsequenzen geprüft; keine falschen Erfolgsbehauptungen; Build/Test-Status mit Belegen; betroffene Docs/ADRs aktualisiert. Nicht erfüllte Punkte explizit offen lassen. M0/M1 und MVP nicht allein wegen Dokumentation als abgeschlossen markieren.
