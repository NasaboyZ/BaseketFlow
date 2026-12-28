# Sicherheitsgrenze

Der Compose-Stack bindet veröffentlichte Ports an IPv4-Loopback. Nur GET auf Health und lokale API-Dokumentation ist freigegeben. Spring Security verweigert weitere Routen. Die Anwendung erzeugt kein Default-Benutzerkonto. Actuator liefert ausschliesslich den aggregierten Zustand. Der Frontend-Proxy erlaubt genau den Health-Pfad zum Backend.

M0 verarbeitet weder Zugangsdaten noch Bestellungen. Lokale Konfiguration gehört in die ignorierte .env. Vor öffentlicher Bereitstellung sind Authentisierung, Rollen, isolierte Simulationssitzungen, begrenzte Requestgrössen, Rate Limits, TLS, Dependency Scanning und eine Prüfung der Diagnosedaten erforderlich. Sicherheitsfunde mit betroffener Version und Auswirkung privat dem Projektverantwortlichen melden.
