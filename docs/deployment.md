# Docker und Plesk

Die statische XTend-PWA wird mit Node 24 gebaut und von einem unprivilegierten
nginx-Prozess auf Port 8080 ausgeliefert. Die beiden Basisimages sind per Digest
gepinnt. Der Build führt TypeScript-/RMTX-Prüfung, Domänentests und den
Produktionsbuild aus. Node, SDK und Build-Abhängigkeiten bleiben in der Buildstufe.
Bezug: G-002/003, R-023/024 und Bereitstellungsteil von M6; keine MVP-Freigabe.

## Container starten

```sh
docker compose build
docker compose up -d --wait
curl --fail http://127.0.0.1:8096/healthz
```

Optional setzt eine lokale, nicht versionierte `.env` die Werte `APP_VERSION`,
`SOURCE_REVISION` und `APP_PORT` (Vorgabe 8096). Der Port ist ausschließlich an
127.0.0.1 gebunden. Der Container hat ein schreibgeschütztes Root-Dateisystem,
temporären Speicher unter `/tmp`, Ressourcenlimits und rotierende Logs.
Docker muss beim Systemstart aktiviert sein; `unless-stopped` startet den
Container nach einem Reboot erneut. Es gibt keine Serverdaten oder Datenbank
im Container. Nutzeränderungen bleiben in IndexedDB des jeweiligen Browsers.

## Plesk einrichten

Für die Installation auf `ccs-networks.de` liegt das Compose-Projekt unter
`/srv/rezept-app`. Subdomain und Zertifikat werden über Plesk verwaltet.
Einmalig als Administrator:

```sh
plesk bin subdomain --create rezept-app -domain ccs-networks.de \
  -www-root /rezept-app.ccs-networks.de -php false -ssl true -ssl-redirect false
plesk bin domain --update-web-server-settings rezept-app.ccs-networks.de \
  -nginx-proxy-mode false -nginx-serve-static false
install -m 600 deploy/plesk-nginx.conf \
  /var/www/vhosts/system/rezept-app.ccs-networks.de/conf/vhost_nginx.conf
/usr/local/psa/admin/sbin/httpdmng --reconfigure-domain rezept-app.ccs-networks.de
nginx -t
```

Zertifikat mit der bestehenden Plesk-Let's-Encrypt-Erweiterung und dem in Plesk
hinterlegten Administratorkontakt ausstellen, danach HTTPS-Umleitung aktivieren:

```sh
plesk bin extension --exec letsencrypt cli.php \
  -d rezept-app.ccs-networks.de -m '<Plesk-Administratorkontakt>'
plesk bin subdomain --update rezept-app -domain ccs-networks.de -ssl-redirect true
```

Die von Plesk generierten `nginx.conf`-Dateien nicht manuell bearbeiten. Die
zusätzlichen Direktiven liegen in `vhost_nginx.conf`. Die ACME-Challenge muss
durch Plesks spezifische `^~`-Location am Container vorbei erreichbar bleiben.
Erneuerung erfolgt über Plesk; keinen zweiten Certbot-Dienst hinzufügen.

## Betrieb und Aktualisierung

```sh
cd /srv/rezept-app
sudo docker compose ps
sudo docker compose logs --tail=100 app
sudo docker compose exec app sh
```

Für Updates einen geprüften Repository-Stand übernehmen, unter neuem `APP_VERSION`
bauen und `docker compose up -d --wait` ausführen. Bisherige Image-Tags bis zur
Abnahme behalten. Zum Rollback `APP_VERSION` auf das vorhandene vorige Image
setzen und `docker compose up -d --no-build --wait` ausführen. Anschließend
`/healthz`, HTTPS, App-Navigation, Manifest und Offline-Neustart kontrollieren.
Unveränderte Assetnamen werden mit `Cache-Control: no-cache` ausgeliefert.
Die App-Shell nutzt weiterhin ihren versionierten Service Worker.

## Abnahme

Am 03.12.2026 auf `ccs-networks.de` eingerichtet und gegen
https://rezept-app.ccs-networks.de geprüft. Unveränderte Anwendungsbasis:
`adda0f38f9872de6e95709e0419c3de24f48cf94` (App 0.1.0, XTend 0.9.0).
Der jeweilige Deployment-Commit und Image-Tag stehen in `/srv/rezept-app/.env`
und dem OCI-Label `org.opencontainers.image.revision` des Images.

| Prüfung | Ergebnis |
|---|---|
| Containerbuild | `npm ci`, `npm run check`, 9 Domänentests und `npm run build` erfolgreich. |
| Laufzeit | nginx 1.30.8 als UID/GID 101, schreibgeschütztes Root-Dateisystem, 128 MiB Limit, Healthcheck `healthy`. Container-Shell per `docker compose exec app sh` geprüft. |
| HTTP und HTTPS | IPv4 und IPv6 jeweils HTTP 301 nach HTTPS; HTTPS mit vertrauenswürdigem Zertifikat und `/healthz` mit HTTP 200. |
| TLS | Let's Encrypt YR2, SAN `rezept-app.ccs-networks.de`, gültig bis 03.03.2027, 08:47:42 Uhr MEZ. In Plesk zugewiesen. |
| Erneuerung | Bestehender aktiver `psaadm`-Cronjob führt SSL It! `keep-secured.php` stündlich zur Minute 27 aus; Cron läuft. |
| Öffentlicher Browsertest | Alle 4 bestehenden Abläufe mit Node 24.22.3, Playwright 1.62.1 und Chromium 158.0.8127.88 bestanden. Fünf Bereiche in drei Ansichtsgrößen, Manifest/Installierbarkeit, Profilkonflikte, Teilkauf, Offline-Neustart, Kochabschluss und konkurrierende Tabs. |

Die Browserprüfung verwendet frische temporäre Chromium-Profile, da private
Kontexte eine PWA-Installation mit `in-incognito` blockieren. iOS-/Android-
Installation bleibt eine separate Geräteprüfung. Es werden keine Live-
Datenquellen oder serverseitige Haushaltssynchronisation ergänzt.

SSL It! erneuert die zugewiesenen Let's-Encrypt-Zertifikate über den vorhandenen
Task; Ablauf und Task sind in der [Plesk-Betriebsdokumentation](https://support.plesk.com/hc/en-us/articles/12387688119831-How-SSL-It-extension-renews-certificates)
beschrieben. Es wurde kein zusätzlicher Zertifikatsdienst installiert.

Die bestehenden Browserabläufe können mit isolierten Browserkontexten gegen
eine laufende Installation ausgeführt werden:

```sh
APP_URL=https://rezept-app.ccs-networks.de npm run test:browser
```

Ohne `APP_URL` starten sie wie bisher den lokalen XTend-Server. Erforderlich
sind Node 24, die npm-Abhängigkeiten und Chromium; `CHROMIUM_PATH` kann einen
vorhandenen Browser auswählen. Die Abläufe ändern ausschließlich den
fiktiven Demohaushalt im jeweiligen temporären Browserprofil.
