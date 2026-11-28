# Finanzplaner Müllers – PWA- und Datenbank-Grundlage

## Was enthalten ist
- Mobile-first PWA-Oberfläche im Modern-Banking-Stil
- Dashboard, offene Rechnungen, wiederkehrende Ausgaben (Beispieldaten)
- Manuelle Rechnungserfassung und Anzeige der Zahlungsdaten
- Offline-Caching der App-Oberfläche
- Supabase-Postgres-Schema als Startpunkt für gemeinsame Datenhaltung
- getrennte Benutzerkonten mit gemeinsamer Haushaltsberechtigung als Datenmodell

## Wichtiger Status
Dies ist ein **Prototyp / Entwicklungsstarter**, noch keine produktive Finanz-App.
Die Oberfläche speichert Rechnungen aktuell nur lokal im jeweiligen Browser (`localStorage`).
Die Supabase-Verbindung, Anmeldung/Passkeys, Dateiablage, OCR und Push-Nachrichten sind noch nicht aktiviert.
Die Demo-IBAN ist ausdrücklich ungültig. Keine Demo-Zahlungsdaten für echte Überweisungen verwenden.

## Vorschau
`index.html` lokal öffnen oder die Dateien auf einen HTTPS-Webhost deployen. Für iPhone-Installation:
1. Die App über eine HTTPS-Adresse in Safari öffnen.
2. Teilen → „Zum Home-Bildschirm“.
3. App vom Home-Bildschirm starten.

## Datenbank einrichten (nächster Entwicklungsschritt)
1. Supabase-Projekt anlegen.
2. `supabase/schema.sql` im SQL Editor ausführen.
3. Zwei individuelle Auth-Benutzer einrichten.
4. Einen Haushalt anlegen und beide User-IDs in `household_members` eintragen.
5. Erst danach Frontend-Authentifizierung und Datenzugriff integrieren.

## Sicherheitsnotizen vor echtem Einsatz
- RLS-Policies und Storage-Policies vor Produktivbetrieb fachlich und technisch testen.
- IBAN, Betrag, Empfänger und Verwendungszweck nie ungeprüft aus OCR übernehmen.
- Für Rechnungsdateien einen privaten Storage-Bucket und kurzlebige signierte URLs nutzen.
- Keine Service-Role-Keys in das Frontend einbauen.
- Backups, Datenexport, Löschkonzept und Datenschutzinformationen ergänzen.


## Update v4 – Zuletzt bezahlt
Das Dashboard zeigt jetzt bis zu zwei zuletzt bezahlte Rechnungen in einem eigenen Abschnitt. Die Einträge bleiben in der Gesamtliste „Alle anzeigen“ unter „Bezahlt“ erhalten und können von der Dashboard-Kachel aus erneut geöffnet werden. Die lokalen Daten werden weiterhin im Browser gespeichert.
