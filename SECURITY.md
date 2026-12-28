# Sicherheitsgrenze

Der Compose-Stack bindet veröffentlichte Ports an IPv4-Loopback. Freigegeben sind Health, API-Dokumentation und die expliziten fachlichen Leserouten. Inventardaten im lokalen Demo-Stack sind fiktiv. Spring Security verweigert weitere Routen. Die Anwendung erzeugt kein Default-Benutzerkonto. Actuator liefert ausschliesslich den aggregierten Zustand. Der Frontend-Proxy erlaubt genau den Health-Pfad zum Backend.

PostgreSQL erhält seinen lokalen Zugang über eine ignorierte .env-Datei und ist nur im Compose-Netz erreichbar. Lokale Konfiguration gehört in die ignorierte .env. Vor öffentlicher Bereitstellung sind Authentisierung, Rollen, isolierte Simulationssitzungen, begrenzte Requestgrössen, Rate Limits, TLS, Dependency Scanning und eine Prüfung der Diagnosedaten erforderlich. Sicherheitsfunde mit betroffener Version und Auswirkung privat dem Projektverantwortlichen melden.
