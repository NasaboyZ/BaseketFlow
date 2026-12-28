# BasketFlow

Unabhängige Machbarkeitsstudie für Fulfillment im Online-Lebensmittelhandel. M0 liefert den technischen Einstieg. Der Angular Playground fragt den Status des Spring-Boot-Core ab und erlaubt eine erneute Prüfung nach einem Ausfall.

## Lokal starten

Im Projektordner mit laufendem Docker Desktop oder Docker Engine und Compose v2+ ausführen. Der erste Build benötigt Netzwerkzugriff auf Container- und Paketregistries.

```sh
test -f .env || (umask 077 && openssl rand -hex 32 | sed 's/^/POSTGRES_PASSWORD=/' > .env)
docker compose up --build -d --wait
docker compose ps
```

| Oberfläche | Adresse |
|---|---|
| Interaktive Warenkorb-Demo | http://localhost:4200 |
| Live-Playground | http://localhost:4200/playground.html |
| Backend-Status | http://localhost:8080/actuator/health |
| OpenAPI | http://localhost:8080/v3/api-docs |
| Swagger UI | http://localhost:8080/swagger-ui/index.html |

Der Core ist auf Port 8080 erreichbar. Die Root-Route antwortet mit 403. Der Playground zeigt **Verbunden**, wenn der Core auf die aktuelle Prüfung mit UP antwortet. Zum Stoppen im selben Ordner `docker compose down` ausführen. Abweichende Hostports lassen sich gemäss .env.example setzen. PostgreSQL bewahrt Inventar und Flyway-Historie im projektbezogenen Volume inventory. Den in .env erzeugten Zugang für bestehende Volumes beibehalten.

## Nativ entwickeln

Backend mit JDK 25 und Maven 3.9 ausführen. Eine eigene PostgreSQL-Datenbank über SPRING_DATASOURCE_URL, SPRING_DATASOURCE_USERNAME und SPRING_DATASOURCE_PASSWORD konfigurieren. Im Ordner backend startet `mvn spring-boot:run -Dspring-boot.run.profiles=demo` den Core mit den Demodaten. Im Ordner frontend/playground mit Node 24.16+ zuerst `npm ci` und danach `npm start` ausführen. Der Entwicklungsproxy erwartet den Core auf 127.0.0.1:8080. Vor dem Wechsel von Compose zum nativen Start die belegten Ports freigeben.

## Überprüfen

```sh
(cd backend && mvn clean verify)
docker compose up --build -d --wait
cd frontend/playground
npm ci
npm run build
npm run postman
npx playwright install chromium
npm test
```

Mit vorhandenem Google Chrome kann der Browserdownload entfallen und `BROWSER_CHANNEL=chrome npm test` verwendet werden. Native Backend-Tests laufen mit `mvn verify` im Backend-Ordner. Die lokale Postman-Umgebung und Collection liegen unter postman/.

## Zusammenarbeit

[Architektur](ARCHITECTURE.md) · [Teststrategie](TESTING_STRATEGY.md) · [Sicherheit](SECURITY.md) · [Änderungen](CHANGELOG.md)
# BaseketFlow

## Bestands-API

GET /api/v1/products, /api/v1/warehouses und /api/v1/availability auf Port 8080 liefern den fiktiven Katalog, die Standorte und die Bestandspositionen. P01 im Lager A hat physisch 41 Stück. Nach vier gebundenen Stück und drei Stück Sicherheit sind 34 verfügbar. Preise sind Dezimalbeträge in CHF. Reservierungen im Inventarbuch sind standortbezogene Mengenbindungen. Auftrag, Ablauf und kundenorientierte Buchung folgen in M5.

## Lieferoptionen prüfen

Das fiktive Szenario startet am 15. Januar 2030 um 07:00 Uhr in Europe/Zurich. Der Auswertungszeitpunkt steht in evaluatedAt. Für andere Szenarien ist die Spring-Eigenschaft basketflow.simulation.time konfigurierbar. GET /api/v1/delivery-slots liefert die geöffneten Zeitfenster mit Offset. Ob ein konkreter Korb hineinpasst, entscheidet die folgende Abfrage.

```sh
curl -fsS http://localhost:8080/api/v1/fulfillment/options \
  -H 'Content-Type: application/json' \
  -d '{"zone":"Z1","preferredStart":"2030-01-15T08:00:00Z","items":[{"sku":"P01","quantity":6},{"sku":"P06","quantity":2}]}'
```

A-AM deckt den gesamten Korb physisch. B-PM benötigt den geplanten Eingang IN-B-01. A-PM ist transportseitig ausgebucht. Die Antwort trennt gültige Optionen und Ablehnungen mit Slot, Grundcode und gegebenenfalls betroffener SKU. Der Aufruf reserviert keine Ressourcen. Die Postman-Collection enthält das Beispiel sowie ungültige Mengen und unbekannte Produkte.

Die Angular-Startseite fragt für jede Warenkorbänderung den Core ab. Der Angular-Playground auf http://localhost:4200/playground.html zeigt die fiktiven Lagerbestände und Lieferoptionen direkt an. Im Feld **Lagerstandort** lässt sich derselbe Artikel in verschiedenen Lagern vergleichen. **Liefergebiet** berechnet die Optionen für den Beispielwarenkorb neu. Ausgeschlossene Fenster lassen sich mit ihrem Ablehnungsgrund aufklappen.

## Basler Warenkorb nachvollziehen

Compose aktiviert das lokale Spring-Profil `demo`. Seine zusätzliche Flyway-Migration ergänzt die fiktiven Rispentomaten, die Basler Fenster, eine bereits bestehende Mengenbindung und einen geplanten Milcheingang. Grundlage ist die Szenariowoche des M2-Datensatzes. Ein Tageswechsel auf dem Gerät verschiebt die fachliche Uhr des Core nicht.

Die Kundendemo verwendet für alle Besuche dasselbe fiktive Liefergebiet. Die M2-API erhält Gebietskennung, SKU und Menge. Sie liefert pro Slot höchstens den ersten Ablehnungsgrund. Die Anzeige nennt einen Produktengpass nur bei entsprechender SKU im Antwortfeld.

Die Postman-Requests **Basel mit einer Flasche** und **Basel mit zwei Flaschen** unterscheiden sich nur in der Menge von P16. P26 ist Ruchbrot, P31 sind Rispentomaten. Ein gemeinsamer Liefertermin am Freitag fällt bei zwei Flaschen weg. Für Samstag ergibt die Prüfung eine Prognose.

Der Core liefert die sieben WebP-Dateien unter `/media/{hero,milk,bread,tomatoes,stock,packing,transport}.webp` mit einer Stunde Cachezeit aus. Angular CLI und Nginx leiten diesen Pfad weiter. Die lokalen Schriften und Lizenztexte liegen unter `/assets/`. Beide Frontend-Routen verwenden denselben Angular-Einstieg.
