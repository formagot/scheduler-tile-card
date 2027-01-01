# scheduler-tile-card: Zeitschalt-Kachel für Home Assistant

**Deutsch** | [English](README.en.md)

*English: A dashboard card for Home Assistant that keeps the timers right at the device. Tap to switch, long press for controls and timers. The user
interface and the [instructions](README.en.md) are available in English.*

Eine Dashboard-Kachel, bei der die Zeitschaltuhren direkt am Gerät hängen: kurz tippen schaltet, lange drücken öffnet ein Pop-up mit
Bedienung und den Zeitschaltuhren nur dieses Geräts. Bei Rollläden und bei Szenenknöpfen mit Rückfrage öffnet schon kurzes Tippen das Pop-up.

> **Hobbyprojekt, ohne Support und ohne Gewähr.** Eigenständig, nicht Teil von Scheduler component oder Scheduler card. Die Oberfläche gibt es auf Deutsch und Englisch.

| Kacheln | Pop-up | Zeitbereich | Übersicht |
|---|---|---|---|
| ![Kacheln](bilder/kacheln.png) | ![Pop-up mit Zeitschaltuhren](bilder/popup.png) | ![Formular mit Zeitbereich](bilder/zeitbereich.png) | ![Übersicht aller Zeitschaltuhren](bilder/uebersicht.png) |

## Was sie kann

- **Licht, Steckdosen, Schalter:** kurz tippen schaltet, im Pop-up auch dimmen
- **Rollläden, Raffstores, Markisen:** ▲ ■ ▼ auf der Kachel, im Pop-up Höhe und Lamellen
- **Szenenknöpfe:** startet ein Skript, auf Wunsch mit Rückfrage
- **Melder-Sperre:** gesperrt oder aktiv, dazu die Bewegungsanzeige
- **Zeitschaltuhren:** Uhrzeit, Aktion und Wochentage; pausieren, ändern, löschen
- **Zeitbereich:** zum Beispiel 08:00 auf 80 %, 09:00 auf 30 % (nicht bei Szenenknöpfen)
- **Übersicht:** zweite Karte `custom:scheduler-tile-overview` mit allen Zeitschaltuhren; findet auch solche, deren Kachel gelöscht wurde
- **Sonnenauf- und -untergang:** mit Abstand in Minuten, höchstens 240, zum Beispiel Sonnenuntergang +30 Min., auch im Zeitbereich

Geschaltet wird im Scheduler, die Kachel ist nur die Oberfläche. Die Uhren laufen deshalb auch weiter, wenn die Kachel entfernt wird.

## Voraussetzungen

- [Scheduler component](https://github.com/nielsfaber/scheduler-component), installiert und eingerichtet
- geprüft mit Home Assistant 2026.12 und Scheduler 3.3.9

## Einbauen mit HACS

1. In HACS oben rechts über die drei Punkte **Benutzerdefinierte Repositories** öffnen.
2. Als Repository `https://github.com/formagot/scheduler-tile-card` und als Typ **Dashboard** eintragen und hinzufügen.
3. In HACS nach „Scheduler Tile Card“ suchen und herunterladen. HACS trägt die Ressource selbst ein.
4. Browser oder App neu laden und eine Karte vom Typ `custom:scheduler-tile-card` anlegen.

Wer seine Ressourcen in YAML verwaltet, trägt sie selbst ein:

```yaml
lovelace:
  resource_mode: yaml
  resources:
    - url: /hacsfiles/scheduler-tile-card/scheduler-tile-card.js
      type: module
```

## Einbauen von Hand

1. `scheduler-tile-card.js` nach `config/www/scheduler-tile-card/` kopieren. Wurde der Ordner `www` dabei neu angelegt, Home Assistant einmal neu starten.
2. Unter **Einstellungen > Dashboards** über das Menü oben rechts **Ressourcen** öffnen und `/local/scheduler-tile-card/scheduler-tile-card.js?v=1` als
   **JavaScript-Modul** hinzufügen. Bei Ressourcen in YAML stattdessen wie oben eintragen, mit dieser Adresse.
3. Browser oder App neu laden und eine Karte vom Typ `custom:scheduler-tile-card` anlegen.

Bei einer neuen Fassung die Datei ersetzen und die Zahl hinter `?v=` erhöhen, sonst zeigt der Browser weiter die alte. Die eigene
Fassung steht oben in der Datei (`VERSION`) und in der Browser-Konsole. Was sich geändert hat, steht unter [Änderungen](#änderungen).

Beide Karten stehen in der Kartenauswahl. Der Karteneditor zeigt nur die wichtigsten Optionen, alle übrigen trägt man im YAML-Editor der Karte ein.

## Beispiele

```yaml
type: custom:scheduler-tile-card
entity: light.wohnzimmer
name: Wohnzimmer
```

Übersicht aller Zeitschaltuhren. `ohne_dashboards` ist freiwillig: Karten auf diesen Dashboards zählen nicht, zum Beispiel auf einem Test-Dashboard.
Das Standard-Dashboard heißt hier `lovelace`.

```yaml
type: custom:scheduler-tile-overview
ohne_dashboards:
  - test-dashboard
```

Lichtgruppe, die selbst keinen Zustand meldet:

```yaml
type: custom:scheduler-tile-card
entity: light.flur_gruppe
name: Flur
status:
  - light.flur_1
  - light.flur_2
```

Szenenknopf mit Rückfrage:

```yaml
type: custom:scheduler-tile-card
entity: script.gute_nacht
name: Gute Nacht
icon: mdi:bed
daten:
  helligkeit: 10
frage: Gute-Nacht-Szene jetzt starten?
```

## Optionen

| Option | Bedeutung |
|---|---|
| `entity` | Pflicht: `light`, `switch`, `input_boolean`, `cover` oder `script` |
| `name`, `icon` | Anzeige auf der Kachel |
| `titel` | andere Überschrift im Pop-up |
| `status` | Liste von Geräten, aus denen der Zustand gelesen wird; geschaltet wird `entity` |
| `kompakt: true` | Licht und Schalter: kleinere Darstellung, die nächste Schaltzeit steht neben dem Zustand. Wirkt nicht zusammen mit `bewegung` |
| `position: false` | Rollladen ohne Höhenregler |
| `zustand: false` | Rollladen ohne Zustandsanzeige |
| `art: markise` | nur für Markisen, die bei Position 100 und „Öffnen“ **eingefahren** sind, siehe Warnung unten |
| `art: sperre` | Schalter, der einen Bewegungsmelder sperrt: Texte „Melder gesperrt/aktiv“ |
| `bewegung` | `binary_sensor` für die Bewegungsanzeige einer Melder-Sperre |
| `erfassung: false` | Die Sperre schaltet die Bewegungserkennung ganz ab: bei Sperre „Bewegung nicht erfasst“ |
| `daten` | Werte für das Skript eines Szenenknopfs. Zum Knopf gehören nur Zeitschaltuhren mit genau diesen Werten, siehe unten |
| `frage` | Szenenknopf: erst nach dieser Rückfrage starten |
| `hinweis` | Hinweistext beim Anlegen und Ändern einer Zeitschaltuhr |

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
- Symbol: erst `icon`, dann das in Home Assistant gesetzte, sonst nach der Geräteart (bei „steckdose“ in der Entitäts-ID eine Steckdose).
- Lamellen werden 2 Minuten nach der Höhe gestellt, damit der Befehl die Fahrt nicht abbricht.
- Ein Zeitbereich dauert mindestens 2 Minuten, mit Lamellen am Beginn 4. Mit einer Sonnenzeit sind es 5 und 7 Minuten. Dieselbe Pause gilt zwischen
  Ende und nächstem Beginn. Über Mitternacht geht er nur mit „Täglich“.
- Mit Lamellen ist 23:57 die späteste Uhrzeit.
- Sonnenzeiten berechnet Home Assistant jeden Tag neu (Integration „Sonne“, `sun.sun`, mit eingestelltem Standort). Geschaltet wird auf wenige
  Minuten genau.
- „Aufgang“ und „Untergang“ ohne Abstand werden als +1 Minute gespeichert, −1 als −2 Minuten, weil der Scheduler sonst an manchen Tagen doppelt
  schaltet. Mit Lamellen sind es mindestens 4 Minuten Abstand.
- Ein Zeitbereich, dessen Ende je nach Jahreszeit vor dem Beginn läge (06:00 ein, bei Sonnenaufgang aus), wird abgelehnt.
- Neue Zeitschaltuhren heißen im Scheduler wie das Gerät, zum Beispiel „Flur · Uhr 1“. Eine bestehende Uhr bitte nicht umbenennen: Scheduler 3.3.9
  schaltet sie danach erst nach einem Neustart von Home Assistant wieder.
- Werden die `daten` eines Szenenknopfs geändert, zeigt er seine bisherigen Zeitschaltuhren nicht mehr. Sie **schalten aber weiter** und stehen in der
  Übersicht unter „Ohne Kachel“. Deshalb vorher löschen und danach neu anlegen.
- Entitäts-ID geändert? Bei Geräten zieht der Scheduler seine Uhren selbst nach, nur `entity` in der Kachel anpassen. Bei Skripten läuft die alte Uhr
  unverändert weiter, gehört aber nicht mehr zum Knopf: erst in der Übersicht löschen, dann neu anlegen, sonst startet das Skript doppelt.
- Jeder angemeldete Benutzer von Home Assistant kann Zeitschaltuhren anlegen, ändern und löschen, auch ohne Administratorrechte.
- Die Sprache richtet sich nach dem Benutzerprofil in Home Assistant: Deutsch, bei allen anderen Sprachen Englisch. Die meisten Optionen heißen immer deutsch.
  Uhrzeiten stehen immer im 24-Stunden-Format, nur das Eingabefeld richtet sich nach dem Browser.
- War Home Assistant zur Schaltzeit aus, wird die Schaltung nicht nachgeholt.
- Zeitpläne, die mehr enthalten (Bedingungen, Endzeit, Datumsgrenzen, „Werktag/Wochenende“, einmalige Ausführung, mehrere
  Aktionen oder mehr als zwei Schaltzeiten), werden angezeigt, lassen sich aber nur in der
  [Scheduler card](https://github.com/nielsfaber/scheduler-card) ändern.

## Übersicht: was unter „Ohne Kachel“ steht

- **Ohne Kachel:** Zu dieser Uhr wurde auf keinem lesbaren Dashboard eine Kachel dieses Projekts und keine passende Scheduler-Karte gefunden. Das können
  auch Zeitpläne sein, die woanders angelegt wurden. **Vor dem Löschen bitte prüfen**, ob sie noch gebraucht werden.
- **Mit Kachel:** Das Gerät hat eine Kachel dieses Projekts.
- **Andere Zeitpläne:** Eine Scheduler-Karte zeigt mindestens eines der Geräte. `include`, `exclude` und `customize` werden beachtet, `tags` nicht.
  Die Scheduler-Karte selbst zeigt einen Zeitplan mit mehreren Geräten nur, wenn alle passen.
  Diese lassen sich hier nur pausieren.
  Eine Scheduler-Karte ohne `include` und ohne `exclude` zeigt alles, dann steht nichts unter „Ohne Kachel“.
- Nicht erkannt werden Kacheln, die erst eine andere Karte erzeugt, zum Beispiel über Vorlagen oder automatische Listen.

## Änderungen

- **1.8.0:** Oberfläche und Anleitung auch auf Englisch; erste öffentliche Fassung, neuer Name `scheduler-tile-card`
- **1.7.1:** Übersicht beachtet Platzhalter und Ausnahmen der Scheduler-Karte; Szenenknopf geht auch bei geänderter Entitäts-ID des Skripts;
  Rollladen bietet in der Zeitschaltuhr nur an, was er kann; Zeiten immer in der Zeitzone von Home Assistant; Fahrenheit
- **1.7.0:** Übersicht aller Zeitschaltuhren, Namen im Scheduler
- **1.6.0:** Sonnenaufgang und Sonnenuntergang mit Abstand
- **1.5.0:** erste Fassung

## Lizenz

[MIT](LICENSE)
