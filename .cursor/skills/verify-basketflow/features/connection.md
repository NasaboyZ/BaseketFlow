# Backend-Verbindung

## Sub-features

Automatischer Health-Aufruf beim Öffnen, manuelle Wiederholung, sichtbarer Ladezustand, Fehleranzeige und Wiederherstellung.

## How to get to it (user POV)

Playground öffnen und den Abschnitt Backend-Verbindung unter Systemstatus lesen.

## Driving it with Playwright

Den Befehl aus Drive im übergeordneten Skill ausführen. Der erste Test klickt Erneut prüfen und erwartet die reale Antwort mit UP sowie den sichtbaren Status Verbunden. Der zweite unterbricht einmal die Anfrage und wiederholt sie gegen das laufende Backend. Der dritte hält die Antwort zurück und liefert anschliessend UNKNOWN.

## Gotchas

Bei blockiertem Proxy darf kein Erfolg erscheinen. Ein erreichbarer HTML-Server allein erfüllt den Test nicht. Die Prüfinstanz benutzt 14200, die lokale Demo 4200.
