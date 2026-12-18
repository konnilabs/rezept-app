# Demoversion vom 03.12.2026

Der Demoauftrag verbindet den M0-Techniknachweis mit dem ersten durchgängigen Ablauf aus M1–M5. Das Produktgate M0.6 und die MVP-Freigabe bleiben offen. Die Basis vor der Implementierung war `c5ad37780437dfff9d93962968164851274f6e6f`. Die SDK-Revision und Prüfsumme stehen im [Freeze-Register](adr/0001-xtend-baseline.md).

## Laufzeit und Erweiterungspunkte

| Teil | Ort | Verantwortung |
|---|---|---|
| Produktidentität | `src/product.ts` | Anzeigename, Manifestname und Grundfarben. Ein neuer Anzeigename erfordert einen Build. |
| Shell | `src/shell.rmtx`, `src/ui/app.css` | Deklarative Native Views, wiederholte Einträge, konditionale Bereiche und Ergebnis-Reducer. Fünf Hauptbereiche mit Hash-Links und Browserhistorie. |
| Browser | `src/ui/browser.mjs`, `src/ui/status.mjs` | Formulareingaben und Navigation an RMTX-Aktionen weitergeben. Die app-eigene Statuskomponente wird über XTends `defineManagedComponent` registriert. |
| App Services | `src/services.rmt`, `src/services.ts` | Die importierten RMT-Verträge und lokalen TypeScript-Handler werden als strikter Maraca-Servicegraph gebaut. `rezapp.shell` liest, `rezapp.kitchen` verarbeitet typisierte Commands. |
| Ansichtsmodell | `src/ui/view.ts` | Projektion für den aktiven Zeitraum, deutsche Formate sowie sichtbare Sicherheits-, Mengen- und Kostenangaben. |
| Domäne | `src/domain/` | Modell und Commands, Rezeptkatalog, Plan- und Sicherheitsregeln, Packungsrechnung und Bestandsbuchungen. Reine Funktionen können später auch serverseitig laufen. |
| Gerätespeicher | `src/storage.ts` | IndexedDB-Schema 1 mit einem fiktiven Haushalt. Revisionsprüfung, Bestandsänderung und Journal werden in einer Read/Write-Transaktion geschrieben. Unbekannte Schemaversionen ergeben einen Fehler. |
| PWA | `maraca.config.json`, `scripts/build.mjs` | Maracas Projektbuild generiert Manifest, registrierbaren Worker und Runtime-Precache. Der offizielle Import-Hook ergänzt Start-URL, Browser-Einstieg, Fotos, Schriften und Icon. Sein Versionsschlüssel berücksichtigt die App-Assets. |

Die kompakte Ansicht zeigt Mahlzeiten mit seitlichem Bild und einer unteren Navigation. Bei mehr Platz wechseln die Karten in ein Raster und die Einkaufsschätzung steht daneben. Die Freigabe auf der tatsächlichen Zielhardware ist ein eigener Test.

## Buchungs- und Datenmodell

- Der Plan reserviert Mengen rechnerisch in Datumreihenfolge aus verwendbaren Chargen. Verbrauchsdatum und frühester sinnvoller Verbrauch werden bei jeder Neuberechnung berücksichtigt. „Häkchen zurücknehmen“ stellt die vorher markierte Menge wieder her.
- Ein Kauf bucht genau die markierte Menge. Restbedarf und zusätzliche manuelle Posten werden neu berechnet. Planänderungen erhalten gebuchte Bestände und gekochte Mahlzeiten. Der Kochabschluss bucht passenden Verbrauch atomar. Eine bereits verarbeitete Buchungs-ID liefert den vorhandenen Stand.
- Das Journal enthält Vorgangskennung, lokale Ausgangsrevision, Datum, Mengenänderungen je Charge und den Status `pending`. Im Demohaushalt bleiben Ist-Preise unbekannt. Nach Wiederverbindung bleibt die Buchung ausstehend, bis ein künftiger Server sie geprüft und quittiert hat.
- Beträge werden in Cent gerechnet. Der packungsbezogene Produktpreis, der anteilige Zutatenwert und ein unbekannter Ist-Preis haben getrennte Bedeutungen. Fehlende Preise verhindern eine bezifferte Gesamtschätzung. Das Budget ist in dieser Demo ein Hinweis.
- Ein aktiver Plan kann drei oder sieben Tage sowie Mittag- und Abendessen abdecken. Vier kuratierte Kandidaten werden deterministisch gefiltert und zugeteilt. Das Beispieldatenmodell kennt Gluten, Milcheiweiß, deklarierte Spuren, harte Zutatenausschlüsse, Ernährungsformen sowie Herd und Backofen. Änderungen sperren auch fixierte Gerichte. Unbekannte Zutaten oder Deklarationen werden zurückgewiesen.
- Die Demo ist für fiktive Eingaben gedacht. Sie speichert auf dem Gerät. Produktiv offen sind unter anderem Einwilligung, Datenexport und Löschung, serverseitige Haushaltsrechte, Synchronisation zwischen Geräten sowie ein erweitertes Sicherheits- und Datenmodell.

## Herkunft der Demo-Assets

`src/domain/catalog.ts` enthält eigens formulierte Beispielrezepte, fiktive Produktklassifikationen, Packungsgrößen und synthetische Europreise für den Demohaushalt. Es gibt keine Händler- oder Filialabdeckung. Nährwerte und fachlich geprüfte Aufbewahrungsangaben sind offen.

Die vier lokalen WebP-Fotos in `public/images/` sind für diese Demo KI-generierte Illustrationen. Bildvorgabe war eine zusammengehörige Kochbuchserie bei Tageslicht mit Linsen-Curry, Tomaten-Rigatoni, Ofengemüse mit Joghurt und Zitronen-Spinat-Reis. Die Detailansicht kennzeichnet die Bilder. Die mitgelieferten Schriften DM Sans und DM Serif Text stammen aus den jeweiligen Fontsource-Paketen 5.3.0. Ihre OFL-Texte liegen bei den Dateien in `public/fonts/`. Der Build übernimmt die Hinweise für die verwendete XTend-Laufzeit in `dist/licenses/`.

## Verifikation und offene Gates

Geprüft mit Node 24.22.3, npm 11.19.1 und Headless Chromium 158.0.8127.0. `npm ci` löst den Root-SDK und seinen mitgelieferten Compiler auch in einem sauberen Arbeitsverzeichnis auf. Der Produktionsbuild verwendet Maracas Rollup-/Terser-Pfad.

| Prüfung | Beobachtung und Bezug |
|---|---|
| `npm run check` | TypeScript und der verknüpfte Source8-Projektgraph bestehen. Der Compiler weist die Shell als native clientseitige Projektion aus. G-002/003, R-023/024. |
| `npm test` | Neun Domänentests. Unter anderem Ausschlüsse, unbekannte Zutaten, Spuren, laktosefreier Joghurt mit Milcheiweiß, fehlende Geräte, Haltbarkeit, Teilkäufe, Sperren, Revisionen, Planbearbeitung und Timerzielzeiten. Teilabdeckung T-001–006, T-008–017, T-019–020, T-025–026, T-034, T-037–038, T-041, T-044–047 und T-050. |
| Rechenbeispiel | 40 ml Sahne Bedarf, eine 200-ml-Packung. Abhaken ändert den Bestand um 0 ml. Kaufbestätigung ergibt 200 ml, Kochabschluss 160 ml. Wiederholte Buchungen bleiben bei 160 ml. |
| `npm run test:browser` | Vier Browserabläufe auf dem erzeugten Build. Fünf Bereiche bei 320 × 568, 844 × 390 und 1120 × 700 CSS-Pixeln, Tastatur und Zurücknavigation, sichtbare Rezeptfotos, Manifest und Chromium-Installierbarkeitsprüfung. Dazu Profilkonflikt, echte Offline-Wiederöffnung, Undo, Teilkauf, Kochabschluss und Revisionen zweier Tabs. G-003, Teilabdeckung T-031–032, T-036–038, T-042 und T-044–047/051. |
| Bereitstellung | Statische Dateien und der lokale XTend-Server sind geprüft. Docker/Plesk-Deployment und Browserabläufe auf der öffentlichen HTTPS-URL sind im [Deploymentbericht](deployment.md) dokumentiert. Zielgerät, iOS-/Android-Installation und vollständiges Accessibility-Audit bleiben offen. |

**Nächster Produktschritt.** Den Serververtrag für das Buchungsjournal einschließlich Haushaltsautorisierung, Idempotenz, Konfliktantwort und Quittung festlegen. Danach lässt sich die lokale Projektion mit einem autoritativen Bestand abgleichen. Reale Datenquellen, Rechts-/Lizenzprüfung, vollständige Anforderungsmatrix und alle weiteren Freigaben bleiben Teil der [Roadmap](roadmap.md).
