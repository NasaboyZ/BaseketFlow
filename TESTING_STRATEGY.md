# Teststrategie

| Ebene | Tatsächlicher Prüfgegenstand in M0 | Ausführung |
|---|---|---|
| Spring-Kontext und MockMvc | Aggregierter UP-Status, keine zusätzlichen Details, gesperrte Diagnose-Route | mvn verify mit PostgreSQL-Testcontainer. Der Image-Build führt die Unit- und Architekturtests aus. |
| HTTP-Vertrag | Laufender Core, OpenAPI-Health-Pfad und Zugriffsschutz | npm run postman im Playground |
| Browser | Initialer Status, manuelle Prüfung mit echter Antwort, Fehler und Wiederherstellung, Ladezustand und abweichender Status | npm test im Playground |
| Laufzeit | Docker-Bereitschaft, beide Hostports, direkter Health-Pfad und Proxy | docker compose up --build -d --wait und lokale HTTP-Aufrufe |

Playwright zeichnet die Benutzeraktion und die Netzwerkanfrage im Trace auf. Nur die Fehler- und Wartezustände werden an der HTTP-Grenze simuliert. Der Erfolgs- und Wiederherstellungspfad erreichen den echten Core. Der generierte Skill unter .cursor/skills/verify-basketflow beschreibt den isolierten Durchlauf.

M1 und M2 prüfen mit JUnit, AssertJ, ArchUnit und PostgreSQL-Testcontainers. FulfillmentIT verändert ETA, Mengen, Kapazitätsbedarf, Betriebsstatus und Annahmeschluss und ruft die API erneut auf. Cucumber prüft die Prognose bei fehlender Sicherheitsreserve. M3 ergänzt Rundungs- und Margenszenarien. M4 prüft Kafka mit Testcontainers, doppelter Zustellung, Versionslücken und defekten Payloads. M5 erzwingt konkurrierende Ressourcenbindung im selben Datenbankzustand und prüft Ablauf und Storno. M6 erweitert den Browserpfad bis zur Reservierung. M7 wiederholt die Gesamtsuite in CI und misst Last sowie simulierte Wirtschaftlichkeit unter dokumentierten Seeds.
