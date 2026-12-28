---
name: verify-basketflow
description: Prüft die sichtbare Backend-Verbindung des BasketFlow Playgrounds nach Änderungen an Angular, Core oder Proxy.
---
# BasketFlow verifizieren

## Launch

Vom Repository-Stamm aus in derselben Shell ausführen. Docker, Node 24 und lokales Chrome werden benötigt. Die zweite Compose-Instanz benutzt eigene Ports und keine Nutzerdaten. Falls der Projektname bereits belegt ist, den laufenden Test zuerst zuordnen.

```sh
export COMPOSE_PROJECT_NAME=basketflow-verify-$(date +%s) FRONTEND_PORT=14200 BACKEND_PORT=18080
test -f .env || (umask 077 && openssl rand -hex 32 | sed 's/^/POSTGRES_PASSWORD=/' > .env)
docker compose up -d --build --wait
```

## Doctor

`docker compose ps` muss alle drei Dienste als healthy mit den obigen Hostports zeigen. `curl -fsS http://localhost:14200/actuator/health` muss über den Proxy UP melden.

## Drive

Im Playground nach `npm ci` den isolierten Test ausführen.

```sh
(cd frontend/playground && PLAYGROUND_URL=http://localhost:14200 BROWSER_CHANNEL=chrome npm test -- --output=../../.local/verify-evidence)
```

Für die fachliche API im Playground-Ordner `npm run postman -- --env-var baseUrl=http://localhost:18080` ausführen. Die Flyway-Historie mit `docker compose exec -T database psql -U basketflow -c "select version,success from flyway_schema_history"` kontrollieren.

Die [Feature Map](features/README.md) enthält die erwarteten Zustände. Der reguläre Pfad muss eine echte Backend-Antwort erreichen.

## Evidence

Playwright speichert je Durchlauf den Trace unter .local/verify-evidence im Repository. Im Trace Klick, Request, Antwort und sichtbaren Zustand prüfen. Dieser lesende Ablauf hat keine fachlichen Schreibeffekte. Der nächste Lauf mit demselben Ausgabeordner ersetzt die Belege.

## Cleanup

Nur für das in Launch neu erzeugte Prüfprojekt in derselben Shell `docker compose down --volumes` und danach `unset COMPOSE_PROJECT_NAME FRONTEND_PORT BACKEND_PORT` ausführen, auch bei Testfehlern. Mit `ls .local/verify-evidence/*/trace.zip` die erhaltenen Traces überprüfen.

## Helpers

Der ausführbare Testtreiber ist der npm-Befehl im Abschnitt Drive. Für die laufende Demo gelten die Standardports aus der README.
