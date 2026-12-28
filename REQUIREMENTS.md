# Anforderungen und Abnahme

BasketFlow ist eine unabhängige Machbarkeitsstudie für den Online-Lebensmittelhandel mit fiktiven Unternehmensdaten.

| ID | Abnahmekriterium | Ab M |
|---|---|---|
| F-01 | Playground meldet UP ausschliesslich nach erfolgreichem Core-Aufruf. Ein Ausfall ist erkennbar und die Prüfung wiederholbar. | 0 |
| F-02 | Drei fiktive Standorte und mindestens 30 Lebensmittel sind über versionierte APIs aus PostgreSQL abrufbar. | 1 |
| F-03 | Verfügbarkeit zieht Reservierungen und Sicherheitsbestand ab und bleibt nichtnegativ. Erwartete Mengen erscheinen separat als Prognose. | 1–2 |
| F-04 | Nur vollständige Warenkörbe mit passender Zone, Transportbedingung und freien Picking- und Transportkapazitäten erhalten Optionen. | 2 |
| F-05 | Alternative und Referenz erfüllen dieselben fachlichen Bedingungen. Der Anreiz begrenzt den geteilten positiven Kostenvorteil durch Obergrenze und Mindestmarge. | 3 |
| F-06 | Doppelte, verspätete und fehlerhafte Ereignisse beschädigen den Zustand nicht. Ausfälle und Wiederholungen sind nachvollziehbar. | 4 |
| F-07 | Checkout prüft Bestand, Kapazität und Ablauf erneut. Parallele Anfragen überbuchen keine Ressource. Storno und Ablauf geben Bindungen einmalig frei. | 5 |
| F-08 | Widget, Logistics Control Center und Inspector zeigen echte Antworten und reagieren auf Änderungen. Interna sind sitzungsbezogen geschützt. | 6 |
| F-09 | Vergleich beider Strategien mit identischen Seeds und variabler Kundenakzeptanz liefert reproduzierbare simulierte Kennzahlen. | 7 |
| N-01 | Lokaler Compose-Start und automatisierte HTTP- und Browserverifikation sind reproduzierbar. | 0 |
| N-02 | Nur freigegebene Endpunkte sind erreichbar. Keine Secrets oder Kundendaten im Repository oder in Logs. | 0+ |
| N-03 | CHF wird dezimal gerundet. Lieferfenster verwenden Europe/Zurich, eindeutige technische Zeitpunkte UTC. | 2+ |
| N-04 | Versionierte REST-Verträge, Validierung, Problem Details und Idempotency Keys für fachliche Schreiboperationen. | 1+ |
| N-05 | Abhängigkeiten und Fachgrenzen werden mit CodeGraph, Compiler, Tests und ab Einführung der Module mit ArchUnit kontrolliert. | 0+ |
