# Lieferoptionen

## Sub-features
Wunschzeit, alternative Prognose, volle Kapazität, fehlende SKU und ungültige Menge.

## How to get to it (user POV)
In Swagger UI POST /api/v1/fulfillment/options öffnen. Das Korbbeispiel aus der README einfügen oder den Request Ganzer Warenkorb der Postman-Collection senden.

## Driving it with Newman
Den Drive-Befehl aus dem Skill verwenden. Der Referenzkorb erhält A-AM als bestätigten Wunschtermin und B-PM als prognostizierte Alternative. A-PM erscheint ausschliesslich unter den Ablehnungen.

## Gotchas
Die Seed-Fenster gehören zum simulierten 15. Januar 2030. Die Prüfung verspäteter Eingänge verändert die ETA in einem isolierten Integrationstest und prüft erneut die echte API. Die laufende Demo behält ihren Datenstand.

Die Startseite berechnet den Beispielwarenkorb automatisch. Im Liefergebiet Z1 erscheinen eine bestätigte Lieferung und eine Prognose. Der Wechsel auf Z2 zeigt Lager Chriesital. Unter **Ausgeschlossene Fenster** stehen die fachlichen Gründe der API. Die Browserprüfung deckt die Gebietsauswahl sowie das Öffnen der Gründe bei 390 Pixel Breite ab.
