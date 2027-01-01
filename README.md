# Zeitschalt-Kachel für Home Assistant

Eine Dashboard-Kachel, bei der die Zeitschaltuhren direkt am Gerät hängen: kurz tippen schaltet, lange drücken öffnet ein Pop-up mit
Bedienung und den Zeitschaltuhren nur dieses Geräts. Bei Rollläden und bei Szenenknöpfen mit Rückfrage öffnet schon kurzes Tippen das Pop-up.

> **Privates Projekt, ohne Support und ohne Gewähr.** Die Oberfläche gibt es nur auf Deutsch.
>
> *English: a dashboard card that keeps the timers right at the device. It is a frontend for the
> [Scheduler component](https://github.com/nielsfaber/scheduler-component). German user interface only. Private project, no support.*

| Kacheln | Pop-up | Zeitbereich |
|---|---|---|
| ![Kacheln](bilder/kacheln.png) | ![Pop-up mit Zeitschaltuhren](bilder/popup.png) | ![Formular mit Zeitbereich](bilder/zeitbereich.png) |

## Was sie kann

- **Licht, Steckdosen, Schalter:** kurz tippen schaltet, im Pop-up auch dimmen
- **Rollläden, Raffstores, Markisen:** ▲ ■ ▼ auf der Kachel, im Pop-up Höhe und Lamellen
- **Szenenknöpfe:** startet ein Skript, auf Wunsch mit Rückfrage
- **Melder-Sperre:** gesperrt oder aktiv, dazu die Bewegungsanzeige
- **Zeitschaltuhren:** Uhrzeit, Aktion und Wochentage; pausieren, ändern, löschen
- **Zeitbereich:** zum Beispiel 08:00 auf 80 %, 09:00 auf 30 %
- **Übersicht:** zweite Karte `custom:zeitschalt-uebersicht` mit allen Zeitschaltuhren; findet auch solche, deren Kachel gelöscht wurde
- **Sonnenauf- und -untergang:** mit Abstand in Minuten, zum Beispiel Sonnenuntergang +30 Min., auch im Zeitbereich

Geschaltet wird im Scheduler, die Kachel ist nur die Oberfläche. Die Uhren laufen deshalb auch weiter, wenn die Kachel entfernt wird.

## Voraussetzungen

- [Scheduler component](https://github.com/nielsfaber/scheduler-component), installiert und eingerichtet
- geprüft mit Home Assistant 2026.12 und Scheduler 3.3.9

## Einbauen von Hand

1. `zeitschalt-kachel.js` nach `config/www/zeitschalt-kachel/` kopieren. Wurde der Ordner `www` dabei neu angelegt, Home Assistant einmal neu starten.
2. Unter **Einstellungen > Dashboards** über das Menü oben rechts **Ressourcen** öffnen und `/local/zeitschalt-kachel/zeitschalt-kachel.js?v=1` als
   **JavaScript-Modul** hinzufügen.
3. Browser oder App neu laden und eine Karte vom Typ `custom:zeitschalt-kachel` anlegen.

Bei einer neuen Fassung die Datei ersetzen und die Zahl hinter `?v=` erhöhen, sonst zeigt der Browser weiter die alte.

## Beispiele

```yaml
type: custom:zeitschalt-kachel
entity: light.wohnzimmer
name: Wohnzimmer
```

Übersicht aller Zeitschaltuhren. `ohne_dashboards` ist freiwillig: Kacheln auf diesen Dashboards zählen nicht, zum Beispiel auf einem Test-Dashboard.

```yaml
type: custom:zeitschalt-uebersicht
ohne_dashboards:
  - test-dashboard
```

Lichtgruppe, die selbst keinen Zustand meldet:

```yaml
type: custom:zeitschalt-kachel
entity: light.flur_gruppe
name: Flur
status:
  - light.flur_1
  - light.flur_2
```

Szenenknopf mit Rückfrage:

```yaml
type: custom:zeitschalt-kachel
entity: script.licht_haus
name: Alles aus
icon: mdi:home-lightbulb-outline
daten:
  modus: aus
frage: Im ganzen Haus das Licht ausschalten?
```

## Optionen

| Option | Bedeutung |
|---|---|
| `entity` | Pflicht: `light`, `switch`, `input_boolean`, `cover` oder `script` |
| `name`, `icon` | Anzeige auf der Kachel |
| `titel` | andere Überschrift im Pop-up |
| `status` | Liste von Geräten, aus denen der Zustand gelesen wird; geschaltet wird `entity` |
| `kompakt: true` | Licht und Schalter: halbe Breite |
| `position: false` | Rollladen ohne Höhenregler |
| `zustand: false` | Rollladen ohne Zustandsanzeige |
| `art: markise` | nur für Markisen, die bei Position 100 und „Öffnen“ **eingefahren** sind, siehe Warnung unten |
| `art: sperre` | Schalter, der einen Bewegungsmelder sperrt: Texte „Melder gesperrt/aktiv“ |
| `bewegung` | `binary_sensor` für die Bewegungsanzeige einer Melder-Sperre |
| `erfassung: false` | Die Sperre schaltet die Bewegungserkennung ganz ab: bei Sperre „Bewegung nicht erfasst“ |
| `daten` | Werte für das Skript eines Szenenknopfs |
| `frage` | Szenenknopf: erst nach dieser Rückfrage starten |
| `hinweis` | Hinweistext beim Anlegen einer Zeitschaltuhr |

## Achtung bei Markisen

Je nach Hersteller bedeutet „Öffnen“ bei einer Markise **einfahren** oder **ausfahren**. Vor der ersten Zeitschaltuhr bitte unter Aufsicht prüfen:

- „Öffnen“ und Position 100 fahren **ein**: `art: markise` setzen. Die Kachel zeigt dann „Einfahren/Ausfahren“ und „% ausgefahren“.
- „Öffnen“ und Position 100 fahren **aus**: `art: markise` weglassen. Die Kachel zeigt „Auf/Zu“, und „Auf“ fährt aus.

Die Kachel prüft weder Wind noch Regen. Der Schutz muss von der Markisensteuerung kommen.

## Gut zu wissen

- Rollladen: Position 100 bedeutet offen.
- Steht auf einer Licht- oder Schalterkachel „Zustand unbekannt“, schaltet kurzes Tippen immer ein. Ausschalten geht im Pop-up, oder mit
  `status` die einzelnen Geräte angeben, dann stimmt auch die Anzeige.
- ▲ ■ ▼ sind gesperrt, wenn das Gerät die Funktion in Home Assistant nicht meldet.
- Das Symbol wählt die Kachel nach der Geräteart, bei „steckdose“ im Entitätsnamen eine Steckdose. Mit `icon` lässt es sich festlegen.
- Lamellen werden 2 Minuten nach der Höhe gestellt, damit der Befehl die Fahrt nicht abbricht.
- Ein Zeitbereich dauert mindestens 2 Minuten, mit Lamellen am Beginn 4. Über Mitternacht geht er nur mit „Täglich“.
- Sonnenzeiten berechnet Home Assistant jeden Tag neu (Integration „Sonne“, `sun.sun`, mit eingestelltem Standort). Geschaltet wird auf wenige
  Minuten genau.
- „Aufgang“ und „Untergang“ ohne Abstand werden als +1 Minute gespeichert, −1 als −2 Minuten, weil der Scheduler sonst an manchen Tagen doppelt
  schaltet. Mit Lamellen sind es mindestens 4 Minuten Abstand.
- Ein Zeitbereich, dessen Ende je nach Jahreszeit vor dem Beginn läge (06:00 ein, bei Sonnenaufgang aus), wird abgelehnt.
- Neue Zeitschaltuhren heißen im Scheduler wie das Gerät, zum Beispiel „Flur · Uhr 1“. Eine bestehende Uhr bitte nicht umbenennen: Scheduler 3.3.9
  schaltet sie danach erst nach einem Neustart von Home Assistant wieder.
- War Home Assistant zur Schaltzeit aus, wird die Schaltung nicht nachgeholt.
- Zeitpläne, die mehr enthalten (Bedingungen, Endzeit, Datumsgrenzen, „Werktag/Wochenende“, einmalige Ausführung, mehrere
  Aktionen oder mehr als zwei Schaltzeiten), werden angezeigt, lassen sich aber nur in der
  [Scheduler card](https://github.com/nielsfaber/scheduler-card) ändern.

## Lizenz

[MIT](LICENSE)
