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

Zertifikat mit der bestehenden Plesk-Let's-Encrypt-Erweiterung und dem bestehenden
ACME-Kontakt ausstellen, danach HTTPS-Umleitung aktivieren:

```sh
plesk bin extension --exec letsencrypt cli.php \
  -d rezept-app.ccs-networks.de -m '<bestehender ACME-Kontakt>'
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

Die konkrete Installation, Image-ID, Zertifikatslaufzeit und Prüfresultate werden
nach dem Deployment im Installationsbericht festgehalten. Der Browsertest gegen
die öffentliche URL muss zusätzlich zu HTTP/TLS die fünf Bereiche und die
PWA-/Offline-Funktion prüfen. iOS-/Android-Installation bleibt eine separate
Geräteprüfung. Es werden keine Live-Datenquellen oder serverseitige
Haushaltssynchronisation ergänzt.
