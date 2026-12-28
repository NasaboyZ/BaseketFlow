# 0001 · Modularer Monolith mit Same-Origin-Playground

**Status** Angenommen für M0.

**Kontext** Eine Person betreibt die Machbarkeitsstudie lokal. Der erste überprüfbare Ablauf braucht eine sichtbare Verbindung zwischen Browser und Java-Prozess.

**Entscheidung** Spring Boot stellt den aggregierten Actuator-Status bereit. Angular ruft ihn per relativem URL auf. Nginx übernimmt das Routing im Compose-Netz, Angular CLI im nativen Entwicklungsbetrieb. Der Build führt die Backendtests unter Java 25 aus.

**Alternativen** Ein eigener Health-Controller würde den Actuator-Vertrag duplizieren. Direkte Browseraufrufe auf Port 8080 erforderten eine zweite Origin und CORS-Konfiguration. Getrennte Fachservices würden für spätere Reservierungen früh verteilte Konsistenz verlangen.

**Konsequenzen** Der Proxy ist Teil des geprüften Nutzerpfades. Ein erfolgreicher Check beweist heute die Verbindung zum Core. Datenbank- und Kafka-Bereitschaft benötigen eigene Integrationsprüfungen, sobald diese Komponenten eingeführt sind.
