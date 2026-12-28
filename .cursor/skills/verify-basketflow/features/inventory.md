# Inventar

## Sub-features
Katalog, Lager und standortbezogene Reservierungen.

## How to get to it (user POV)
Die drei GET-Routen unter /api/v1 in Swagger UI öffnen oder die Collection in Postman importieren.

## Driving it with Newman
Den Newman-Befehl aus Drive ausführen. Erwartet werden 30 Produkte, drei Standorte und für P01 im Lager A 34 verfügbare Stück.

## Gotchas
Die Assertions verwenden die fiktiven Seed-Daten. Integrationstests verändern nur den Testcontainer.
