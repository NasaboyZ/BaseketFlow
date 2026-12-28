# Architektur

BasketFlow vermittelt zwischen Shop und Unternehmenssystemen. Der M0-Laufzeitpfad ist Browser → Angular Playground → Same-Origin-Proxy → Spring Security → Actuator. Die Oberfläche fragt beim Öffnen und auf Nutzeraktion ab. Nach fünf Sekunden endet eine ausstehende Anfrage im Fehlerzustand. Der Status beschreibt ausschliesslich die Erreichbarkeit des aktuell laufenden Core.

Compose führt Core und den statischen Frontend-Server getrennt aus. Die Fachmodule laufen künftig gemeinsam in einem Java-Prozess. Die Paketgrenzen folgen der fachlichen Verantwortung. Ein Anwendungsvorgang koordiniert Domain-Objekte und Ports. JPA-, HTTP- und Kafka-Adapter hängen nach innen ab. Ein Adapter-Port entsteht erst mit einem konkreten Integrationsfall.

| Geplantes Modul | Eigene Daten und Verantwortlichkeit |
|---|---|
| Catalog, Warehouse | Produkte, Transportbedingungen, unterstützte Gebiete und Standorte |
| Inventory, Inbound | Physische Bestände, gebundene Mengen und erwartete Eingänge |
| Capacity | Zeitfenster und freie Kommissionier- und Transportleistung |
| Fulfillment | Gültige vollständige Einzelstandortpläne, Vergleichsgruppe und befristete Optionen |
| Incentive | Vergleichbare Kosten, Margenschutz, gerundete Anreize und Begründungen |
| Reservation | Atomare Neubeurteilung und Bindung von Ressourcen, Storno und Ablauf |
| Integration, Simulation | Versionierte Quellereignisse, Adapter und isolierte fiktive Szenarien |

PostgreSQL und Flyway kommen mit dem ersten persistenten Ablauf in M1. Ab M4 soll Connect Quellereignisse mit Identität, Typ, Schemaversion, Aggregat-ID und -Version, Quelle, Zeitpunkt, Korrelations-ID und Payload liefern. Core prüft Schema und Version, erkennt Duplikate und behandelt Versionslücken vor einer Aktualisierung. Geplante Publikation über eine transaktionale Outbox mit Wiederholung und Dead Letter Topic. Reale ERP/WMS/OMS bleiben führend.

Das geplante Widget nutzt ausschliesslich die kundenorientierte API. Kosten, Rohereignisse und Entscheidungsdetails gehören in autorisierte Simulationssitzungen. Der Playground ist die Demonstrationsoberfläche. Den ersten Architekturentscheid dokumentiert [ADR 0001](docs/adr/0001-foundation.md).

## Inventar ab M1

Flyway verwaltet das Schema, Hibernate validiert es beim Start. Spring Data JPA liefert Katalog- und Standortprojektionen. Das Inventarbuch nutzt JdbcClient für aggregierte Mengen und PostgreSQL-Zeilensperren. Menge binden und freie Menge prüfen laufen in derselben Transaktion. Die Datenbank liegt im privaten Compose-Netz. Ein frisches Volume erhält die reproduzierbaren fiktiven Demodaten.
