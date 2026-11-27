# Saltcorn Kimai-Theme 1.0.0

`saltcorn-kimaitheme` ist ein eigenständiges Saltcorn-Layout. Es orientiert sich an den Layoutoptionen von Kimai 2.70.0, ohne Kimai, Tabler, ein anderes Saltcorn-Theme oder ein CDN zu benötigen. Es importiert weder deine Kimai-Konfiguration noch Zeitbuchungen. Alle Einstellungen bleiben in Saltcorn.

## Installation

1. Zunächst auf einer Testinstanz installieren: Ein neues Layout kann den Seitenrahmen unmittelbar ändern. Bisherige Layoutzuordnung für den Rückwechsel notieren.
2. Das ZIP auf dem Saltcorn-Server z. B. nach `/opt/saltcorn/plugins/` entpacken. Die Datei `/opt/saltcorn/plugins/saltcorn-kimaitheme/package.json` muss direkt dort liegen, nicht in einem zweiten gleichnamigen Unterordner. Bei Podman/Docker zählt der Pfad **im Saltcorn-Container**; das Verzeichnis dauerhaft und für alle Saltcorn-Worker lesbar einbinden.
3. In der Modulverwaltung ein Modul mit Name `saltcorn-kimaitheme`, Quelle `local` und dem absoluten Ordnerpfad anlegen. Alternativ im selben Saltcorn-Laufzeitkontext: `saltcorn install-plugin -d /opt/saltcorn/plugins/saltcorn-kimaitheme`. Kein `npm install` im Plugin-Ordner erforderlich.
4. Das Zahnrad öffnen (`/plugins/configure/saltcorn-kimaitheme`), Einstellungen speichern und eine Seite neu laden. Bei abweichender Darstellung die Layoutzuordnung der Rolle und persönliche Designwahl prüfen. Für einen Rückwechsel das bisherige Layout wieder zuweisen.

Bei einem späteren Update die Plugin-Dateien am registrierten Pfad ersetzen und die Saltcorn-Worker neu starten. Keine Datenbank löschen und kein anderes Theme überschreiben. Falls `Cannot read properties of undefined (reading 'configuration_workflow')` erscheint, zuerst den installierten Namen, Ordner und das Serverprotokoll auf einen vorhergehenden Ladefehler prüfen. Aus dem entpackten Plugin-Verzeichnis `node check.cjs "$(command -v saltcorn)"` aufrufen. Dieser Test prüft Exporte, Dateien und Host-Modulpfade, nicht die Registrierung in einem laufenden Worker.

## Layout konfigurieren

| Einstellung | Wirkung |
|---|---|
| Navigation (`boxed_layout`) | Standard: vertikale Seitenleiste. Aktiviert: horizontales Menü und auf großen Bildschirmen begrenzte Inhaltsbreite. Explizit breit angeforderte Saltcorn-Seiten dürfen die Breitenbegrenzung aufheben. Unter 992 px öffnet der Menüschalter die Navigation. |
| Menüdarstellung | Kompakte Navigation und dunkler Menühintergrund sind anfangs aktiv. Überlappung des Inhalts mit dem farbigen Kopfband und Kontomenü nur als Symbol sind anfangs aus. |
| Design | Hell, Dunkel oder Automatisch nach Geräteeinstellung. Je ein Standard für angemeldete Benutzer und für öffentliche Seiten einschließlich Anmeldung; beide starten auf Automatisch. |
| Farben und Ecken | Standard: neutrale Grundfläche, Blau und `0.5rem`. Dieses Plugin bietet drei Grundfarbtöne, acht Primärfarben und fünf Eckenradien von `0` bis `1rem`. Die Primärfarbe prägt u. a. Buttons und die Markierung des aktiven Menüpunkts. |
| Leserichtung | Optional Rechts-nach-links erzwingen. Sonst gilt die von Saltcorn gelieferte Leserichtung. |
| Firmenname und Logo | Ohne eigenen Firmennamen erscheint der Saltcorn-Sitename. Ein von Saltcorn bereitgestelltes Site-Logo wird weiterverwendet; kein separater Upload und kein Abruf aus Kimai. |
| Schrift (Saltcorn-Erweiterung) | Systemschrift, Arial, Verdana, Georgia oder Monospace. Sieben Größen zwischen 14 und 24 px bezogen auf 16 px Browserstandard, mit relativer Skalierung. Nicht installierte Schriften fallen auf die lokale Ersatzschrift zurück. |

**Beispiel:** Für einen kompakten Projektarbeitsplatz das vertikale Menü beibehalten, Petrol als Primärfarbe setzen und die Gästeseiten auf Hell stellen. Ein angemeldeter Benutzer kann unter **Konto → Persönliches Design** Dunkel wählen, ohne das Anmeldeformular oder die Oberfläche der Kollegen umzustellen. „Systemvorgabe übernehmen“ übernimmt wieder den Standard der Instanz.

Persönliche Favoriten werden als kommagetrennte interne Menüpfade eingetragen. Bis zu zwölf passende Einträge aus dem für dieses Konto gelieferten Menü erscheinen im Sternmenü. Ein nicht sichtbarer, externer oder unbekannter Pfad wird nicht ergänzt; Favoriten erteilen keine Berechtigungen.

## Vorschau ohne Speichern

In der Plugin-Konfiguration **Layout-Vorschau öffnen** wählen oder als Administrator `/kimaitheme/vorschau` aufrufen. Navigation, Farben, Schrift und Abstände einstellen und **Vorschau aktualisieren** wählen. Die Seite zeigt das Musterlayout und fünf Schriftarten × acht Primärfarben jeweils auf hellem und dunklem Grund (80 Muster) in der gewählten Größe. Die Tabelle lässt sich auf schmalen Bildschirmen horizontal scrollen.

Die Vorschau arbeitet mit einem Mustermenü, nicht mit Betriebsdaten. **Gespeicherten Stand laden** verwirft die Vorschauauswahl. Dauerhafte Änderungen erfolgen ausschließlich in der Plugin-Konfiguration. Die persönliche Designwahl und die Gastanmeldung können separat getestet werden.

## Bezug zu Kimai und Grenzen

Die [Layoutvorgaben von Kimai 2.70.0](https://raw.githubusercontent.com/kimai/kimai/2.70.0/config/packages/tabler.yaml) und die [zugehörige Basisvorlage](https://raw.githubusercontent.com/kimai/kimai/2.70.0/templates/base.html.twig) bilden die Grundlage für Navigation, Menüdichte, Grundfarbe, Primärfarbe und Radius. Die Skin-Auswahl orientiert sich am [Kimai-Skin-Feld](https://raw.githubusercontent.com/kimai/kimai/2.70.0/src/Form/Type/SkinType.php), die Trennung von Instanz- und Kontoeinstellungen an [Systemkonfiguration](https://www.kimai.org/documentation/configurations.html) und [Benutzereinstellungen](https://www.kimai.org/documentation/user-preferences.html).

Das Paket ist keine pixelgenaue Kopie von Kimai. Farbauswahl, Favoritenpfade, Schriftparameter und Vergleichsseite sind für Saltcorn umgesetzt. Es ändert den Anwendungsrahmen, nicht einzelne View-Definitionen oder Berechtigungen. Fremde Views mit festem CSS können von den gewählten Farben und Schriften abweichen. Keine Zeiterfassung, Datenmigration, API-Zugangsdaten oder Abhängigkeit vom Datenplugin `saltcorn-kimai`.

## Prüfung und Lizenzen

Im Plugin-Verzeichnis `npm test` für die Modultests und `node check.cjs` für die Paketprüfung ausführen. Die Lizenztexte der mitgelieferten Frontend-Komponenten stehen unter `licenses/`, die Plugin-Lizenz unter `LICENSE`.
