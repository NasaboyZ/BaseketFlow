# Entwicklungsplan

| Meilenstein | Abhängigkeit | Lieferung und Abnahme | Status |
|---|---|---|---|
| M0 Foundation | Lokale Werkzeuge | Compose, Java 25, Angular, Health, Fehlerzustand, Dokumentation und lokale Commits | Siehe [Verifikation](docs/verification/M0.md) |
| M1 Inventory | M0 freigegeben | Flyway, drei Lager, 30 Produkte, persistente Bestände, nichtnegative Verfügbarkeit, PostgreSQL-Testcontainer und Newman | Abgenommen |
| M2 Fulfillment | M1 | Gebiete, Slots, Kapazität und Wareneingänge. Zulässige vollständige Pläne und gekennzeichnete Prognosen | Offen |
| M3 Incentives | M2 | Vergleichskosten, Mindestmarge, Anreizgrenzen und Rundung mit Grenzwerttests | Offen |
| M4 Events | M1–M3 | Kafka-Adapter, idempotente Aktualisierungen, Versionslücken und Wiederholung im Kafka-Testcontainer | Offen |
| M5 Reservation | M2–M4 | Ablauf, Storno und transaktionale Ressourcenbindung mit Parallelitätstests | Offen |
| M6 Playground | M5 | Control Center, Checkout-Web-Component und Inspector mit durchgehendem Browsertest | Offen |
| M7 Evaluation | M6 | Simulationsvergleich, Lasttests, Security-Review, CI und Azure-Vorbereitung | Offen |

M1 beginnt mit einer Flyway-Migration und dem Leseweg vom simulierten Katalog bis zur REST-Antwort. Anschliessend folgen Bestandsberechnung, Testdaten und Postman-Abnahme. Öffentliche Bereitstellung erfordert eine separate Freigabe.
