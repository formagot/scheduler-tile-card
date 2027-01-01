# scheduler-tile-card: timers right at the device for Home Assistant

[Deutsch](README.md) | **English**

A dashboard card that keeps the timers right at the device: a short tap switches, a long press opens a pop-up with the controls and only the timers
of this device. For covers, and for scene buttons with a confirmation, a short tap already opens the pop-up.

> **Hobby project, without support and without warranty.** Independent, not part of Scheduler component or Scheduler card. The user interface is available in German and English.

| Tiles | Pop-up | Time range | Overview |
|---|---|---|---|
| ![Tiles](bilder/en_kacheln.png) | ![Pop-up with timers](bilder/en_popup.png) | ![Form with time range](bilder/en_zeitbereich.png) | ![Overview of all timers](bilder/en_uebersicht.png) |

## What it does

- **Lights, sockets, switches:** a short tap switches, the pop-up also dims
- **Roller shutters, venetian blinds, awnings:** ▲ ■ ▼ on the tile, height and slats in the pop-up
- **Scene buttons:** start a script, with a confirmation if you like
- **Motion sensor blocking:** blocked or active, plus a motion indicator
- **Timers:** time, action and weekdays; pause, edit, delete
- **Time range:** for example 08:00 to 80%, 09:00 to 30% (not for scene buttons)
- **Overview:** a second card, `custom:scheduler-tile-overview`, lists all timers, including those whose tile has been deleted
- **Sunrise and sunset:** with an offset in minutes, 240 at most, for example sunset +30 min, also in a time range

The Scheduler does the switching, the card is only the user interface. The timers therefore keep running when the card is removed.

## Requirements

- [Scheduler component](https://github.com/nielsfaber/scheduler-component), installed and set up
- tested with Home Assistant 2026.12 and Scheduler 3.3.9

## Installation with HACS

1. In HACS, open **Custom repositories** from the three-dot menu at the top right.
2. Enter `https://github.com/formagot/scheduler-tile-card` as the repository and **Dashboard** as the type, then add it.
3. Search HACS for “Scheduler Tile Card” and download it. HACS adds the resource itself.
4. Reload the browser or app and add a card of the type `custom:scheduler-tile-card`.

If you manage your resources in YAML, add the resource yourself:

```yaml
lovelace:
  resource_mode: yaml
  resources:
    - url: /hacsfiles/scheduler-tile-card/scheduler-tile-card.js
      type: module
```

## Manual installation

1. Copy `scheduler-tile-card.js` to `config/www/scheduler-tile-card/`. If the folder `www` had to be created, restart Home Assistant once.
2. Go to **Settings > Dashboards**, open **Resources** from the menu at the top right and add `/local/scheduler-tile-card/scheduler-tile-card.js?v=1` as a
   **JavaScript module**. If your resources are in YAML, add it as shown above, with this address.
3. Reload the browser or app and add a card of the type `custom:scheduler-tile-card`.

For a new version, replace the file and increase the number after `?v=`, otherwise the browser keeps showing the old one. Your version is shown at the
top of the file (`VERSION`) and in the browser console. See [Changes](#changes) for what is new.

Both cards are listed in the card picker. The card editor only shows the most important options, enter all others in the YAML editor of the card.

## Examples

```yaml
type: custom:scheduler-tile-card
entity: light.living_room
name: Living room
```

Overview of all timers. `ohne_dashboards` (“without dashboards”) is optional: cards on these dashboards do not count, for example on a test dashboard.
The default dashboard is called `lovelace` here.

```yaml
type: custom:scheduler-tile-overview
ohne_dashboards:
  - test-dashboard
```

Light group that does not report a state itself:

```yaml
type: custom:scheduler-tile-card
entity: light.hall_group
name: Hall
status:
  - light.hall_1
  - light.hall_2
```

Scene button with a confirmation:

```yaml
type: custom:scheduler-tile-card
entity: script.good_night
name: Good night
icon: mdi:bed
daten:
  brightness: 10
frage: Start the good night scene now?
```

## Options

Most option names are German, whatever the language.

| Option | Meaning |
|---|---|
| `entity` | required: `light`, `switch`, `input_boolean`, `cover` or `script` |
| `name`, `icon` | shown on the tile |
| `titel` | different title in the pop-up |
| `status` | list of devices the state is read from; `entity` is what gets switched |
| `kompakt: true` | lights and switches: smaller layout, the next switching time is shown next to the state. Has no effect together with `bewegung` |
| `position: false` | cover without a height slider |
| `zustand: false` | cover without a state |
| `art: markise` | only for awnings that are **retracted** at position 100 and on “open”, see the warning below |
| `art: sperre` | switch that blocks a motion sensor: texts “Sensor blocked/active” |
| `bewegung` | `binary_sensor` for the motion indicator of a blocked sensor switch |
| `erfassung: false` | blocking turns motion detection off completely: shows “Motion not monitored” while blocked |
| `daten` | data for the script of a scene button. Only timers with exactly this data belong to the button, see below |
| `frage` | scene button: start only after this question has been confirmed |
| `hinweis` | note shown when a timer is created or edited |

## Caution with awnings

Depending on the manufacturer, “open” makes an awning **retract** or **extend**. Please check this under supervision before you create the first timer:

- “Open” and position 100 **retract** it: set `art: markise`. The card then shows “Retract/Extend” and “% extended”.
- “Open” and position 100 **extend** it: leave `art: markise` out. The card shows “Open/Close”, and “Open” extends it.

The card checks neither wind nor rain. Protection has to come from the awning controller.

## Good to know

- Covers: position 100 means open.
- If a light or switch tile shows “State unknown”, a short tap always turns it on. Turn it off in the pop-up, or list the individual devices in
  `status`, then the state is shown correctly as well.
- ▲ ■ ▼ are disabled if the device does not report the function in Home Assistant.
- Icon: first `icon`, then the one set in Home Assistant, otherwise by type of device (a socket if the entity ID contains “steckdose”).
- Slats are set 2 minutes after the height, so that the command does not interrupt the movement.
- A time range lasts at least 2 minutes, 4 if slats are set at the start. With a sun time it is 5 and 7 minutes. The same gap applies between the end
  and the next start. Past midnight it only works with “Daily”.
- With slats, 23:57 is the latest time.
- Home Assistant calculates sun times anew every day (integration “Sun”, `sun.sun`, with your location set). Switching is accurate to a few minutes.
- “Sunrise” and “Sunset” without an offset are stored as +1 minute, −1 as −2 minutes, because the Scheduler would otherwise switch twice on some days.
  With slats the offset is at least 4 minutes.
- A time range whose end would fall before its start at some time of the year (on at 06:00, off at sunrise) is rejected.
- New timers are named after the device in the Scheduler, for example “Hall · Timer 1”. Please do not rename an existing timer: Scheduler 3.3.9 then
  only runs it again after a restart of Home Assistant.
- Changed an entity ID? For devices the Scheduler updates its timers itself, just adjust `entity` in the card. For scripts the old timer keeps running
  unchanged but no longer belongs to the button: delete it in the overview first, then create a new one, otherwise the script starts twice.
- If you change the `daten` of a scene button, it no longer shows its previous timers. They **keep switching** and are listed in the overview under
  “Without a tile”. So delete them first and create them again afterwards.
- Every signed-in Home Assistant user can create, edit and delete timers, even without administrator rights.
- The language follows the user profile in Home Assistant: German, or English for all other languages. Times are always shown in 24-hour format, only the
  time input field follows the browser.
- If Home Assistant was off at the switching time, the action is skipped and not run later.
- Schedules that contain more (conditions, end time, date limits, “workday/weekend”, single execution, several actions or more than two switching
  times) are shown but can only be edited in the [Scheduler card](https://github.com/nielsfaber/scheduler-card).

## Overview: what is listed under “Without a tile”

- **Without a tile:** no timer tile and no matching Scheduler card was found for this timer on any readable dashboard. These can also be schedules
  created elsewhere. **Please check before deleting** whether they are still needed.
- **With a tile:** the device has a timer tile.
- **Other schedules:** a Scheduler card shows at least one of the devices. `include`, `exclude` and `customize` are taken into account, `tags` are not.
  The Scheduler card itself shows a schedule with several devices only if all of them match.
  These can only be paused here. A Scheduler card without `include` and without `exclude` shows everything, so nothing is listed under “Without a tile”.
- Tiles that are only generated by another card, for example through templates or automatic lists, are not detected.

## Changes

- **1.8.0:** user interface and instructions also in English; first public version, new name `scheduler-tile-card`
- **1.7.1:** overview respects wildcards and exclusions of the Scheduler card; scene buttons also work when the entity ID of the script was changed;
  cover timers only offer what the cover supports; times always in the time zone of Home Assistant; Fahrenheit
- **1.7.0:** overview of all timers, names in the Scheduler
- **1.6.0:** sunrise and sunset with an offset
- **1.5.0:** first version

## License

[MIT](LICENSE)
