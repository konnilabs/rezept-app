# Testing · Rezept-App

Die folgende Fassung dokumentiert den Planungsstand vom 02.12.2026. Umsetzung, Testabdeckung und offene Produktgates der ersten lauffähigen Version stehen im [Demobericht vom 03.12.2026](demo.md).

Initiale Abnahmespezifikation T-001–T-052 aus Working Document v0.4, vollständig hier weitergeführt. Status aller Tests: **nicht ausgeführt**. Kein SDK, kein Build, keine Test-Runner-Konfiguration in diesem Bootstrap. G-001 ff. sind zusätzliche vorgeschlagene M0-Gates, nicht bestehende Testergebnisse.

| ID | Akzeptanzfall |
|---|---|
| T-001 | Ausgeschlossene Zutat ablehnen. |
| T-002 | Allergenhaltigen Ersatz ablehnen. |
| T-003 | Unbekannte Allergeninformationen nicht freigeben. |
| T-004 | Milcheiweiß trotz laktosefrei erkennen. |
| T-005 | Tierische Zutat bei veganem Plan ablehnen. |
| T-006 | Fehlendes Gerät: ausschließen oder validierte Alternative. |
| T-007 | Wochenoverride endet nach Woche. |
| T-008 | Verschieben prüft Haltbarkeit erneut. |
| T-009 | Portionen skalieren Mengen und Nährwerte. |
| T-010 | 40 g Bedarf bei 200 g Packung: eine Packung. |
| T-011 | Ausreichender Vorrat verhindert Zukauf. |
| T-012 | Bestätigter Einkauf erhöht Bestand. |
| T-013 | Bestätigtes Kochen reduziert Bestand. |
| T-014 | Doppelter Kochabschluss bucht nur einmal. |
| T-015 | Wochenwechsel erhält Bestand. |
| T-016 | Planänderung vor Einkauf aktualisiert Liste. |
| T-017 | Planänderung nach Einkauf erhält Bestand. |
| T-018 | Abgelaufenes Angebot nicht verwenden. |
| T-019 | Fehlender Preis bleibt unbekannt. |
| T-020 | Budgetkonflikt anzeigen. |
| T-021 | Filiallimit einhalten. |
| T-022 | Ausgeschlossenen Händler nicht zuordnen. |
| T-023 | PLZ-Entfernungen als ungefähr kennzeichnen. |
| T-024 | Teilweise geplante Tage nicht als vollständige Ernährung bewerten. |
| T-025 | Überschrittenes Verbrauchsdatum nicht normal einplanen. |
| T-026 | Fixiertes Gericht nicht automatisch ersetzen. |
| T-027 | Explizite Präferenz vor Lernpräferenz. |
| T-028 | Ungültiges KI-Schema ablehnen. |
| T-029 | Provider-Ausfall ohne erfundene Daten. |
| T-030 | Nutzung ohne Standortfreigabe. |
| T-031 | Offline-Änderungen kontrolliert synchronisieren. |
| T-032 | Geeignete Bilder wiederverwenden. |
| T-033 | Autorisierter Datenexport. |
| T-034 | Konkurrierende Bestandsänderungen ohne Doppelbuchung. |
| T-035 | Fotoerkennung vor Übernahme korrigierbar. |
| T-036 | Liste nach Neustart erhalten. |
| T-037 | Abhaken aktualisiert Fortschritt. |
| T-038 | Undo stellt offenen Status wieder her. |
| T-039 | Filialfilter zeigt passende Produkte. |
| T-040 | Erledigte ausblenden. |
| T-041 | Manuelle Einträge bei Neuplanung erhalten. |
| T-042 | Offline-Liste bedienbar. |
| T-043 | Wiederverbindung synchronisiert. |
| T-044 | Abweichende Packung korrekt buchen. |
| T-045 | Teilbestätigung lässt Rest offen. |
| T-046 | Abhaken ohne Bestandsbuchung. |
| T-047 | Doppelte Kaufbestätigung bucht nur einmal. |
| T-048 | Fehlendes Produkt löst Alternativprüfung aus. |
| T-049 | Ohne Wake Lock nutzbar. |
| T-050 | Verschieben ohne Drag-and-drop möglich. |
| T-051 | Sicherheitswarnung unmittelbar sichtbar. |
| T-052 | Mehrgeräteänderungen ohne stillen Verlust. |

## Vorgeschlagene M0-Gates (nicht ausgeführt)
| ID | Akzeptanzfall |
|---|---|
| G-001 | Autorisierte SDK-Quelle, erwartete 0.9-Basis, exakter Commit/Digest und Rechte nachgewiesen; keine Secrets. |
| G-002 | Reproduzierbarer SDK-Import inkl. Patchregister und tatsächlichem Build-Befehl, Ergebnis dokumentiert. |
| G-003 | Minimaler technischer Spike: Installierbarkeit, Routing/State, individuelles Styling, Offline-Persistenz, Servicegrenzen; Browsergrenzen dokumentiert. |
| G-004 | SDK-Patches isoliert, begründet, getestet und rücknehmbar; keine ungeprüfte Distribution. |
| G-005 | Anforderungen zu Tests tracebar; Lücken und Datenquellenstatus dokumentiert. |

## Teststrategie (Vorschlag)
- Unit: reine Domain-Regeln, Allergene/Aliasse, Einheiten, Budget/Packungen, Constraints und Scoring; deterministische Fixtures, unbekannte Preise und Nährwerte, Haltbarkeit und Uhr.
- Integration: Ledger/Reservierungen/Transaktionsgrenzen, idempotente Commands, Konflikte, Haushaltsautorisierung, Provider-Adapter mit Mocks, Schema- und Fehlerfälle.
- E2E: Vertical Slice und Neuplanung vor/nach Einkauf; offline edit/undo/confirm/reconnect, Reload und Teilkauf; Timer und Accessibility auf Mobilbrowsern. Browser ohne Wake Lock/Background Sync, Standort verweigert, fehlende Quelle.
- Security/Privacy: horizontale Zugriffskontrolle, keine fremden Haushaltsdaten, Export/Löschung, lokale Datenisolierung, Secret- und Log-Prüfung, Prompt-Injection/ungültige KI-Ausgabe; zusätzliche atomare Tests vor MVP definieren.

Fixture-Beispiel: Bedarf 40 g, kein Vorrat, verifizierte 200-g-Testpackung → genau eine Packung. Abhaken → 0 Bestandszugang. Kaufbestätigung → +200 g; Kochabschluss → -40 g; Rest 160 g. Wiederholte identische Commands → weiterhin 160 g. Wochenwechsel → weiterhin 160 g. Bei ausreichendem Vorrat kein Zukauf. Preise nur synthetisch und gekennzeichnet.

Testreport je Ausführung: Commit/SDK-Revision, Umgebung, Befehl, Test-ID, passed/failed/skipped/not run, Beleg/Fehler und Folgeaktion. Testframework erst nach tatsächlichem SDK-Import auswählen. Für M6 vollständige atomare Requirements-/Test-Matrix, Safety-/Datenschutz-/Daten-Gates; ein grüner Testlauf allein ist keine Lebensmittelsicherheitsgarantie.
