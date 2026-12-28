# Fachmodell · Zielbild

M0 hat ausschliesslich technischen Zustand. Die folgenden Identitäten, Beziehungen und Invarianten leiten die nächsten vertikalen Implementierungen.

| Konzept und Identität | Verantwortung, Attribute und Beziehungen | Lebenszyklus und Gültigkeit |
|---|---|---|
| Product · SKU | Katalogeintrag mit Kategorie, Einheit und Transportbedingung | Aktiv bis Auslistung. Nur aktive Produkte sind neu bestellbar. |
| Warehouse · Standort-ID | Unterstützte Gebiete, Temperaturklassen, Betriebsstatus | Aktiv, vorübergehend gesperrt oder stillgelegt. Sperre schliesst neue Pläne aus. |
| InventoryPosition · Standort + SKU | Führt physische Menge, Sicherheitsbestand und gebundene Menge | Quellversion steigt. Frei = max(0, physisch − gebunden − Sicherheit). Mengen sind nichtnegativ. |
| InventoryReservation · Reservierung + Position | Bindet eine positive Teilmenge für einen Auftrag | Aktiv bis Freigabe oder Verbrauch. Freigabe genau einmal verbuchen. |
| ExpectedInbound · Eingangsposition-ID | Erwartete SKU, Menge, Zielstandort und Zeitpunkt | Geplant, verspätet, eingetroffen oder storniert. Erst Eingang erhöht physischen Bestand. |
| DeliveryZone · Gebiets-ID | Ordnet Zustelladressen erreichbaren Standorten zu | Nur gültige Zuordnungen zum Lieferzeitpunkt berücksichtigen. |
| DeliverySlot · Slot-ID | Zeitintervall und Gebiet | Offen bis Annahmeschluss. Beginn vor Ende, Darstellung Europe/Zurich. |
| PickingCapacity · Standort + Periode | Limit und gebundene Kommissionierleistung | Buchung und Freigabe innerhalb derselben Einheit und Periode. |
| TransportCapacity · Standort + Slot + Klasse | Limit und gebundene Transportleistung | Nur passende Temperaturklasse und freie Kapazität verwenden. |
| Basket · Warenkorb-ID | Bündelt Positionen für einen Kundenwunsch | Änderungen ergeben einen neuen Berechnungsstand. Leere Körbe sind unzulässig. |
| BasketItem · SKU im Korb | Produkt und positive Bestellmenge | Gleiche SKU vor Verfügbarkeitsprüfung zusammenfassen. |
| CustomerPreferences · Wertobjekt | Gebiet, Wunschfenster und zugelassene Alternativen | Gilt für einen Anfragestand. Bestätigte Bedingungen nur mit Zustimmung ändern. |
| FulfillmentRequest · Anfrage-ID | Unveränderlicher Korb- und Präferenzstand mit Zeitpunkt | Löst die Prüfung aller zulässigen Standorte aus. |
| FulfillmentPlan · Plan-ID | Zuordnung eines ganzen Korbs zu Standort und Slot, Datenstand und Prognoseanteil | Nur bei vollständiger Deckung, passenden Bedingungen und Kapazität gültig. |
| FulfillmentOption · Options-ID | Befristetes Angebot aus Plan, Preis, Anreiz und Ablaufzeit | Angezeigt bis Ablauf oder Annahme. Bindung erst nach erneuter Prüfung. |
| CostEstimate · Wertobjekt | Vergleichbare simulierte Kostenbestandteile in CHF und Modellversion | Gebunden an Szenario und Plan. Nur gleiche Leistungsumfänge vergleichen. |
| IncentiveOffer · Wertobjekt der Option | Anteil, Obergrenze, Referenzkosten und Begründung | Nur bei positivem Vorteil und gültigem Plan. Auf Rappen abrunden und Mindestmarge wahren. |
| Reservation · Reservierungs-ID | Bindet Optionen, Bestände und Kapazitäten mit Idempotency Key | Aktiv, abgelaufen, storniert oder eingelöst. Zustandswechsel atomar. |
| DomainEvent · Event-ID | Typ, Version, Aggregat, Quelle, Zeitpunkt, Korrelation und Payload | Unveränderlich. Wiederholte Zustellung muss fachlich wirkungslos bleiben. |

**Kostenvorteil** Referenzkosten minus Alternativkosten. Der Kundenanteil ist begrenzt durch den positiven Vorteil mal Sharing Factor (0 bis 1), die Anreizobergrenze und die verbleibende Marge. Geschätzte Nettoeinsparung = Kostenvorteil minus ausgezahlter Anteil. BigDecimal mit expliziter Währung und Rundung. Alle Kostendaten der Studie sind simuliert.

**Zeit** Technische Zeitpunkte als Instant. Fachfenster mit Europe/Zurich und eindeutigem Offset abbilden. Ungültige lokale Uhrzeiten beim Wechsel der Sommerzeit zurückweisen, doppelte lokale Uhrzeiten mit Offset unterscheiden.

## Realisierte Planungsregeln M2

Gleiche SKUs werden vor der Prüfung summiert. Die Prognose zieht Reservierungen und Sicherheitsbestand erst nach Addition der rechtzeitig erwarteten Eingänge ab. Dadurch kann ein Eingang zuerst einen bestehenden Fehlbestand ausgleichen. CONFIRMED bedeutet vollständige physische Deckung im Auswertungssnapshot. FORECAST kennzeichnet jede Option, für die mindestens eine Position einen geplanten Eingang benötigt. Annahmeschluss und Beginn sind getrennte Zeitpunkte. Das fiktive Referenzszenario friert die fachliche Uhr ein.
