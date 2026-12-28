# BasketFlow

Unabhängige Machbarkeitsstudie für Fulfillment im Online-Lebensmittelhandel. M0 liefert den technischen Einstieg. Der Angular Playground fragt den Status des Spring-Boot-Core ab und erlaubt eine erneute Prüfung nach einem Ausfall.

## Lokal starten

Im Projektordner mit laufendem Docker Desktop oder Docker Engine und Compose v2+ ausführen. Der erste Build benötigt Netzwerkzugriff auf Container- und Paketregistries.

```sh
docker compose up --build -d --wait
docker compose ps
```

| Oberfläche | Adresse |
|---|---|
| Playground | http://localhost:4200 |
| Backend-Status | http://localhost:8080/actuator/health |
| OpenAPI | http://localhost:8080/v3/api-docs |
| Swagger UI | http://localhost:8080/swagger-ui/index.html |

Der Core ist auf Port 8080 erreichbar. Die Root-Route antwortet mit 403. Der Playground zeigt **Verbunden**, wenn der Core auf die aktuelle Prüfung mit UP antwortet. Zum Stoppen im selben Ordner `docker compose down` ausführen. Abweichende Hostports lassen sich gemäss .env.example setzen. M0 hält keinen fachlichen Zustand, der zurückgesetzt werden müsste.

## Nativ entwickeln

Backend mit JDK 25 und Maven 3.9 ausführen. Im Ordner backend startet `mvn spring-boot:run` den Core. Im Ordner frontend/playground mit Node 24.16+ zuerst `npm ci` und danach `npm start` ausführen. Der Entwicklungsproxy erwartet den Core auf 127.0.0.1:8080. Vor dem Wechsel von Compose zum nativen Start die belegten Ports freigeben.

## Überprüfen

```sh
docker compose build --no-cache backend
docker compose up --build -d --wait
cd frontend/playground
npm ci
npm run build
npm run postman
npx playwright install chromium
npm test
```

Mit vorhandenem Google Chrome kann der Browserdownload entfallen und `BROWSER_CHANNEL=chrome npm test` verwendet werden. Native Backend-Tests laufen mit `mvn verify` im Backend-Ordner. Die lokale Postman-Umgebung und Collection liegen unter postman/. Der [M0-Bericht](docs/verification/M0.md) enthält die ausgeführten Prüfungen und ihre Grenzen.

## Zusammenarbeit

[Anforderungen](REQUIREMENTS.md) · [Architektur](ARCHITECTURE.md) · [Fachmodell](DOMAIN_MODEL.md) · [Meilensteine](DEVELOPMENT_PLAN.md) · [Teststrategie](TESTING_STRATEGY.md) · [Sicherheit](SECURITY.md) · [Änderungen](CHANGELOG.md)
# BaseketFlow
