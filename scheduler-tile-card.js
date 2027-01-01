/* scheduler-tile-card, Zeitschalt-Kachel für Home Assistant (MIT-Lizenz, Copyright (c) 2026 formagot, Hobbyprojekt ohne Support und ohne Gewähr)
 * Kurz tippen = schalten, lange drücken = Pop-up mit Ein/Aus, Helligkeit und den Zeitschaltuhren dieses Geräts.
 * Rollläden, Raffstores, Markisen: ▲ ■ ▼ auf der Kachel, Tippen = Pop-up mit Höhe, Lamellen und Zeitschaltuhren.
 * Szenenknopf (script.…): Tippen startet, lange drücken = Pop-up mit Zeitschaltuhren dieser Szene.
 * Zeitbereich (aufklappbar): zweite Schaltzeit in derselben Uhr mit eigener Aktion, z. B. 08:00 ein, 09:00 auf 30 %.
 * Sonnenzeiten: Zeitpunkt = Uhrzeit, Sonnenaufgang oder Sonnenuntergang ± Minuten; ausgerechnet wird jeden Tag im Scheduler aus sun.sun.
 * Gespeichert und geschaltet wird im Scheduler (nielsfaber/scheduler-component); diese Datei ist nur die Oberfläche.
 * Ohne diese Kachel laufen die Uhren weiter und sind in der Scheduler-Karte änderbar.
 * Sprache: Deutsch oder Englisch, je nach Einstellung im Benutzerprofil von Home Assistant.
 * Zweite Karte in dieser Datei: custom:scheduler-tile-overview zeigt alle Uhren und findet solche, deren Kachel gelöscht wurde.
 *
 * type: custom:scheduler-tile-card
 * entity: light.…  | switch.… | input_boolean.… | script.… | cover.…  (Position 100 = offen; Markisen siehe art)
 * name: …          optional
 * icon: mdi:…      optional
 * status: [ … ]    optional: Zustand aus diesen Geräten lesen (Gruppe, die selbst keinen Zustand meldet); geschaltet wird entity
 *                  bei cover ab zwei Geräten gemischt „1 von 5 offen“; fehlt eines davon: „Zustand unbekannt“
 * zustand: false   optional, nur cover: keinen Zustand anzeigen (Gruppe aus Raffstores und Markisen)
 * position: false  optional, nur cover: kein Höhenregler und keine Uhr „Position“ (Gruppe, die keine Höhe annimmt)
 * art: sperre      optional: Texte „Melder gesperrt/aktiv“
 * art: markise     optional: Markise, die bei Position 100 und „Öffnen“ EINGEFAHREN ist. Fährt sie dabei aus, diese Option weglassen
 * kompakt: true    optional, Licht/Schalter: kleinere Darstellung, nächste Schaltzeit neben dem Zustand
 * daten: { … }     optional, nur script: Werte für das Skript; zu diesem Knopf gehören nur Uhren mit genau diesen Werten
 * titel: …         optional: Überschrift im Pop-up (Knopf „Ambiente“, Pop-up „Küche – Ambiente“)
 * frage: …         optional, nur script: Tippen öffnet das Pop-up mit dieser Frage, erst „Jetzt starten“ startet
 * hinweis: …       optional: Hinweis beim Anlegen und Ändern einer Zeitschaltuhr
 * bewegung: binary_sensor.…  optional: Bewegungsanzeige einer Melder-Sperre
 * erfassung: false optional: Die Sperre schaltet die ganze Bewegungserkennung ab → bei Sperre „Bewegung nicht erfasst“ anzeigen
 */
const VERSION = "1.8.0";
/* ---------- Sprache: Deutsch ist der Schlüssel, alle anderen Sprachen sehen Englisch ---------- */
let sprache = null;                                                // aus Home Assistant (Benutzerprofil); vor der ersten Karte die der Seite
const spracheAus = (hass) => (sprache = (hass && ((hass.locale && hass.locale.language) || hass.language)) || document.documentElement.lang || "de");
const deutsch = () => /^de\b|^gsw\b/i.test(sprache || spracheAus((document.querySelector("home-assistant") || {}).hass));
const ort = () => (deutsch() ? "de-DE" : "en-GB");                  // Uhrzeiten überall mit 24 Stunden
const T = (text, ...werte) => ((!deutsch() && ENGLISCH[text]) || text).replace(/\{(\d)\}/g, (x, i) => werte[i]);
const uebersetzt = (o) => { for (const teil of Object.values(o)) for (const [k, text] of Object.entries(teil)) if (text in ENGLISCH) Object.defineProperty(teil, k, { get: () => T(text), enumerable: true }); return o; };
const ENGLISCH = {
  "Ein": "On", "An": "On", "Aus": "Off", "Einschalten": "Turn on", "Ausschalten": "Turn off", "Melder gesperrt": "Sensor blocked", "Melder aktiv": "Sensor active",
  "Melder sperren": "Block sensor", "Melder aktivieren": "Activate sensor", "Offen": "Open", "Geschlossen": "Closed", "Auf": "Open", "Zu": "Close", "Öffnen": "Open",
  "Schließen": "Close", "Fährt auf …": "Opening …", "Fährt zu …": "Closing …", "Eingefahren": "Retracted", "Ausgefahren": "Extended", "Einfahren": "Retract",
  "Ausfahren": "Extend", "Fährt ein …": "Retracting …", "Fährt aus …": "Extending …", "Sonnenaufgang": "Sunrise", "Sonnenuntergang": "Sunset", "Aufgang": "Sunrise",
  "Untergang": "Sunset", "Mo": "Mo", "Di": "Tu", "Mi": "We", "Do": "Th", "Fr": "Fr", "Sa": "Sa", "So": "Su", "Täglich": "Daily", "Mo–Fr": "Mon–Fri",
  "Sa, So": "Sat, Sun", "Nicht verfügbar": "Unavailable", "Zustand unbekannt": "State unknown", "Szene": "Scene",
  "Bewegung nicht erfasst": "Motion not monitored", "Bewegung wird nicht erfasst": "Motion is not monitored", "Bewegung unbekannt": "Motion unknown",
  "Bewegung": "Motion", "Keine Bewegung": "No motion", "Bewegung erkannt": "Motion detected", "Erweiterter Zeitplan": "Advanced schedule",
  "Szene starten": "Start scene", "pausiert": "paused", "Gestartet": "Started", "Stopp": "Stop", "Jetzt starten": "Start now", "Farbe und Weiß …": "Colour and white …",
  "Höhe": "Height", "Helligkeit": "Brightness", "Lamellen": "Slats", "Zeitschaltuhren": "Timers", "+ Neue Zeitschaltuhr": "+ New timer",
  "Für dieses Gerät ist keine Zeitschaltuhr möglich, weil dafür weder Auf und Zu noch eine Position zur Verfügung steht.": "No timer is possible for this device, because neither open and close nor a position is available for it.",
  "Höhe: geschlossen": "Height: closed", "Lamellen: geschlossen": "Slats: closed", "Helligkeit –": "Brightness –", "Wird geladen …": "Loading …",
  "Noch keine Zeitschaltuhr angelegt.": "No timer yet.",
  "Dieser Zeitplan enthält mehr, als hier einstellbar ist. Bitte in der Scheduler-Karte ändern.": "This schedule contains more than can be set here. Please edit it in the Scheduler card.",
  "Diese Zeitschaltuhr lässt sich gerade nicht ändern, weil das Gerät nicht alle Angaben meldet.": "This timer cannot be edited right now, because the device does not report all details.",
  "Uhrzeit": "Time", "Bis": "Until", "Zeitbereich": "Time range", "Danach": "Then", "ohne Ende ▼": "no end ▼", "Speichern": "Save", "Löschen": "Delete",
  "Wirklich löschen?": "Delete this timer?", "Wirklich löschen": "Yes, delete", "Abbrechen": "Cancel",
  "Diese Zeitschaltuhr wurde inzwischen gelöscht.": "This timer has been deleted in the meantime.",
  "Diese Zeitschaltuhr wurde inzwischen an anderer Stelle geändert. Bitte neu öffnen.": "This timer has been changed elsewhere in the meantime. Please open it again.",
  "Diese Zeitschaltuhr wurde inzwischen an anderer Stelle geändert. Bitte noch einmal ansehen.": "This timer has been changed elsewhere in the meantime. Please check it again.",
  "Bitte eine Uhrzeit wählen.": "Please choose a time.", "Bitte mindestens einen Wochentag wählen.": "Please choose at least one weekday.",
  "Bitte bei „Bis“ eine Uhrzeit wählen.": "Please choose a time for “Until”.",
  "Home Assistant meldet gerade keinen Sonnenstand (sun.sun).": "Home Assistant is not reporting sun times right now (sun.sun).",
  "Home Assistant meldet gerade keinen Sonnenstand.": "Home Assistant is not reporting sun times right now.",
  "Bitte eine Uhrzeit bis 23:57 wählen, die Lamellen folgen 2 Minuten später.": "Please choose a time no later than 23:57, the slats follow 2 minutes later.",
  "„Bis“ muss ein anderer Zeitpunkt sein als der Beginn.": "“Until” must be a different point in time than the start.",
  "„Bis“ muss eine andere Uhrzeit sein als der Beginn.": "“Until” must be a different time than the start.",
  "Die Sonnenzeiten verschieben sich im Laufe des Jahres. Das Ende läge dann manchmal vor dem Beginn, und nach dem Beginn käme kein Ende mehr. Bitte andere Zeiten wählen.": "Sun times shift over the year. The end would sometimes fall before the start, and no end would follow the start. Please choose other times.",
  "Über Mitternacht geht der Zeitbereich nur mit „Täglich“.": "A time range past midnight only works with “Daily”.",
  " Beginn und Ende tun dasselbe.": " Start and end do the same thing.", "Zeitschaltuhr ändern": "Edit timer", "Neue Zeitschaltuhr": "New timer", "Zeitpunkt": "When",
  "Aktion": "Action", "Wochentage": "Weekdays", "Minuten, mit Minus für vorher": "Minutes, use minus for before", "5 Minuten früher": "5 minutes earlier",
  "5 Minuten später": "5 minutes later", "Prozent": "Percent", "Position": "Position", "Starten": "Start", "Alle Zeitschaltuhren": "All timers",
  "Keine Zeitschaltuhr ohne Kachel gefunden.": "No timer without a tile found.", "⚠ Ohne Kachel": "⚠ Without a tile", "Mit Kachel": "With a tile",
  "Andere Zeitpläne": "Other schedules", "Gerät gibt es nicht mehr": "Device no longer exists",
  "Schaltet erst nach einem Neustart von Home Assistant wieder": "Works again only after a restart of Home Assistant", "Ende: ": "End: ", "Beginn: ": "Start: ",
  "morgen ": "tomorrow ", "Nicht geschaltet: ": "Switching failed: ", "Nicht gestartet: ": "Starting failed: ", "Nicht gespeichert: ": "Saving failed: ",
  "Nicht gelöscht: ": "Deleting failed: ", "Zeitschaltuhren nicht erreichbar: ": "Timers not reachable: ",
  "Die Dashboards lassen sich nicht lesen. Ob eine Kachel fehlt, ist deshalb unbekannt. ": "The dashboards cannot be read, so it is unknown whether a tile is missing. ",
  "scheduler-tile-card: „entity“ fehlt": "scheduler-tile-card: “entity” is missing", "scheduler-tile-card: nur {0}": "scheduler-tile-card: only {0}",
  "{0} % ausgefahren": "{0}% extended", "{0} % offen": "{0}% open", "{0} von {1} ausgefahren": "{0} of {1} extended", "{0} von {1} offen": "{0} of {1} open",
  "Lam. {0} %": "slats {0}%", "Lamellen {0} %": "slats {0}%", "{0} %": "{0}%", "seit {0}": "since {0}", "{0} · Uhr {1}": "{0} · Timer {1}", "danach {0}": "then {0}",
  "Auf {0} %": "Set to {0}%", "Tippen: Bedienung und Zeitschaltuhren": "Tap: controls and timers",
  "Lange drücken oder Umschalt+Eingabe: Zeitschaltuhren": "Long press or Shift+Enter: timers", "{0} aktiv": "{0} active", "Höhe {0} % offen": "Height {0}% open",
  "Lamellen {0} % offen": "Slats {0}% open", "{0} {1} %": "{0} {1}%", "{0} bis {1} {2} aktiv": "{0} to {1} {2} active", "{0} {2} aktiv": "{0} {2} active",
  " am nächsten Tag": " the next day",
  "{0} läge im Laufe des Jahres nicht mehr am selben Tag. Bitte weniger Minuten wählen.": "{0} would not stay on the same day all year round. Please choose fewer minutes.",
  "Der Zeitbereich muss das ganze Jahr über mindestens {0} Minuten lang sein.": "The time range must be at least {0} minutes long all year round.",
  "Der Zeitbereich muss mindestens {0} Minuten lang sein.": "The time range must be at least {0} minutes long.",
  "Zwischen Ende und nächstem Beginn müssen mindestens {0} Minuten liegen.": "There must be at least {0} minutes between the end and the next start.",
  "Die Zeitschaltuhr startet ohne Rückfrage: {0}.": "The timer starts without confirmation: {0}.", "{0}, Minuten eingeben": "{0}, enter minutes",
  "Zurzeit um {0}": "Currently at {0}", "auf {0} %": "set to {0}%", "Position {0} %": "Position {0}%", "{0} + {1} weitere": "{0} + {1} more", "{0} Zeiten": "{0} slots",
  "{0} und {1} weitere": "{0} and {1} more",
  "Nicht lesbar: {0}. Eine Uhr unter „Ohne Kachel“ kann dort noch eine Kachel haben.": "Not readable: {0}. A timer listed under “Without a tile” may still have a tile there.",
  "{0}, {1} aktiv": "{0}, {1} active", " bis ": " to ", "{0}, {1} löschen": "Delete {0}, {1}", "{0} Min.": "{0} min", "um {0}": "at {0}", "bei {0}": "at {0}",
  "{0} Min. vor {1}": "{0} min before {1}", "{0} Min. nach {1}": "{0} min after {1}",
  "Schalten, dimmen, Rollläden fahren, Szenen starten und Zeitschaltuhren direkt am Gerät": "Switch, dim, move covers and start scenes, with timers right at the device",
  "Zeitschaltuhren-Übersicht": "Timer overview", "Alle Zeitschaltuhren, auch solche ohne Kachel": "All timers, including those without a tile",
};
const TAGE = [["mon", "Mo"], ["tue", "Di"], ["wed", "Mi"], ["thu", "Do"], ["fri", "Fr"], ["sat", "Sa"], ["sun", "So"]];
const ALLE = TAGE.map((t) => t[0]), WERKTAGE = ALLE.slice(0, 5), WOCHENENDE = ALLE.slice(5);
const BEREICHE = ["light", "switch", "input_boolean", "cover", "script"];
const HALTEN_MS = 500, DOPPELTIPP_MS = 350;
let ruheBis = 0;                                                   // für alle Kacheln: nach dem Schließen trifft der zweite Tipp eines Doppeltipps die Seite dahinter
const TEXTE = uebersetzt({
  normal: { an: "An", aus: "Aus", knopfAn: "Ein", knopfAus: "Aus", tuAn: "Einschalten", tuAus: "Ausschalten" },
  sperre: { an: "Melder gesperrt", aus: "Melder aktiv", knopfAn: "Melder gesperrt", knopfAus: "Melder aktiv", tuAn: "Melder sperren", tuAus: "Melder aktivieren" },
  cover: { an: "Offen", aus: "Geschlossen", knopfAn: "Auf", knopfAus: "Zu", tuAn: "Öffnen", tuAus: "Schließen", faehrtAn: "Fährt auf …", faehrtAus: "Fährt zu …" },
  markise: { an: "Eingefahren", aus: "Ausgefahren", knopfAn: "Einfahren", knopfAus: "Ausfahren", tuAn: "Einfahren", tuAus: "Ausfahren", faehrtAn: "Fährt ein …", faehrtAus: "Fährt aus …" },
});
const zuProzent = (b) => Math.max(1, Math.round(b / 2.55));
const zuHelligkeit = (p) => Math.max(1, Math.round(p * 2.55));       // wie die Scheduler-Karte (0–255)
const gleicheDaten = (a, b) => { const t = (d) => JSON.stringify(Object.entries(d || {}).sort((x, y) => (x[0] < y[0] ? -1 : 1))); return t(a) === t(b); };
const gehoertZu = (a, id, daten) => (id.startsWith("script.") ? (a.service === id && gleicheDaten(a.service_data, daten)) || ([].concat(a.entity_id || []).includes(id) && (a.service === "script.turn_on" ? gleicheDaten((a.service_data || {}).variables, daten) : !daten)) : [].concat(a.entity_id || []).includes(id));
const gleich = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

function tageListe(w) {
  if (!w || !w.length || w.includes("daily")) return [...ALLE];
  return ALLE.filter((t) => w.includes(t) || (w.includes("workday") && WERKTAGE.includes(t)) || (w.includes("weekend") && WOCHENENDE.includes(t)));
}
// Raffstore: Lamellen als zweite Schaltzeit. Kommt der Befehl während der Fahrt, bricht mancher Aktor sie ab
const LAMELLEN_NACH_MIN = 2;
const minuten = (z) => Number(z.slice(0, 2)) * 60 + Number(z.slice(3, 5));
const uhrText = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/* ---------- Sonnenzeiten: „sunset+00:30:00“ wie im Scheduler ---------- */
const SONNE = uebersetzt({ sunrise: { wort: "Sonnenaufgang", knopf: "Aufgang", feld: "next_rising", icon: "mdi:weather-sunset-up" }, sunset: { wort: "Sonnenuntergang", knopf: "Untergang", feld: "next_setting", icon: "mdi:weather-sunset-down" } });
const VERSATZ_MAX = 240, SPIEL_MIN = 3;                            // Spiel: nach dem Untergang rechnet der Scheduler schon mit dem Wert von morgen (1–2 Minuten anders)
// Bei genau 0 schaltet der Scheduler zweimal, solange der Untergang (Frühjahr) bzw. Aufgang (Herbst) täglich später wird: Kurz nach dem Schalten
// rechnet er mit dem späteren Wert von morgen. Deshalb steht 0 als +1 und -1 als -2 Minuten im Zeitplan.
// Folgen die Lamellen nach 2 Minuten, braucht es 4 Minuten Abstand, sonst fällt eine der beiden Schaltzeiten aus (Jahr mit dem Ablauf von Scheduler 3.3.9 durchgerechnet)
const sicher = (v, lamellen) => (lamellen && Math.abs(v) < 4 ? (v < 0 ? -4 : 4) : v === 0 ? 1 : v === -1 ? -2 : v);
const sonne = (z) => { const m = /^(sunrise|sunset)([+-])(\d\d):(\d\d):00$/.exec(z || ""); if (!m) return null; const v = (m[2] === "-" ? -1 : 1) * (m[3] * 60 + +m[4]); return { art: m[1], echt: v, versatz: v === 1 ? 0 : v }; };
const sonnenZeit = (art, v) => `${art}${v < 0 ? "-" : "+"}${uhrText(Math.abs(v))}:00`;
const versatzText = (v) => (v ? ` ${v < 0 ? "−" : "+"}${T("{0} Min.", Math.abs(v))}` : "");
const plusMinuten = (z, n) => { const s = sonne(z); if (s) return sonnenZeit(s.art, s.echt + n); const m = minuten(z) + n; return m < 1440 ? uhrText(m) + ":00" : null; };
const zeitSatz = (z) => { const s = sonne(z); const wort = s && (deutsch() ? SONNE[s.art].wort : klein1(SONNE[s.art].wort)); return !s ? T("um {0}", z.slice(0, 5)) : !s.versatz ? T("bei {0}", wort) : T(s.versatz < 0 ? "{0} Min. vor {1}" : "{0} Min. nach {1}", Math.abs(s.versatz), wort); };
const zonen = new Map();
function ortsMinuten(d, zone) {                                    // Uhrzeit in der Zeitzone von Home Assistant, nicht in der des Handys
  if (!zonen.has(zone)) zonen.set(zone, new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone || undefined }));
  const t = Object.fromEntries(zonen.get(zone).formatToParts(d).map((x) => [x.type, +x.value]));
  return t.hour * 60 + t.minute;
}
// Auf- und Untergang für jeden Tag des Jahres (übliche Näherung, auf wenige Minuten genau): nur zum Prüfen, ob ein Zeitbereich im Jahreslauf umkippt
let jahr = null;
function sonnenJahr(c) {
  const key = [c.latitude, c.longitude, c.time_zone].join(), rad = Math.PI / 180;
  if (jahr && jahr.key === key) return jahr;
  jahr = { key, sunrise: [], sunset: [] };
  const y = new Date().getFullYear();
  for (let n = 0; n < 365; n++) {
    const g = 2 * Math.PI * n / 365;
    const gleichung = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dekl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const h = Math.acos(Math.cos(90.833 * rad) / (Math.cos(c.latitude * rad) * Math.cos(dekl)) - Math.tan(c.latitude * rad) * Math.tan(dekl)) / rad;
    if (isNaN(h)) continue;                                        // Polartag oder Polarnacht
    const um = (w) => ortsMinuten(new Date(Date.UTC(y, 0, 1 + n) + (720 - 4 * (c.longitude + w) - gleichung) * 6e4), c.time_zone);
    jahr.sunrise.push(um(h)); jahr.sunset.push(um(-h));
  }
  return jahr;
}
const ABSTAND_MIN = 2;                                             // der Scheduler wartet nach jeder Schaltzeit 1 Minute und übersieht, was in dieser Zeit liegt
const klein1 = (t) => (t.startsWith("Melder") ? t : t[0].toLowerCase() + t.slice(1));
const naechsteStunde = (zone) => uhrText((Math.floor(ortsMinuten(new Date(), zone) / 60) + 1) % 24 * 60);
const tagDort = (d, zone) => d.toLocaleDateString("de-DE", { timeZone: zone });            // Datum in der Zeitzone von Home Assistant
// Zeigt eine Scheduler-Karte dieses Gerät? Ohne include zeigt sie alles; Muster mit * oder /…/ wie dort (nur * wird ersetzt); customize zählt wie include, exclude geht vor
const passt = (muster, id) => {
  const m = String(muster), regel = /^\/.+\/$/.test(m) ? m.slice(1, -1) : m.includes("*") ? `^${m.replace(/\*/g, ".*")}$` : null;
  if (!regel) return m === id || m === id.split(".")[0];
  try { return new RegExp(regel).test(id); } catch (e) { return false; }
};
const zeigtKarte = (k, id) => [...[].concat(k.include || ["*"]), ...Object.keys(k.customize || {})].some((m) => passt(m, id)) && ![].concat(k.exclude || []).some((m) => passt(m, id));
const inhalt = (s) => JSON.stringify([s.weekdays, s.timeslots, s.start_date, s.end_date, s.repeat_type, s.name]);
function tageText(w) {
  const l = tageListe(w);
  if (l.length === 7) return T("Täglich");
  if (gleich(l, WERKTAGE)) return T("Mo–Fr");
  if (gleich(l, WOCHENENDE)) return T("Sa, So");
  return TAGE.filter((t) => l.includes(t[0])).map((t) => T(t[1])).join(" ");
}

/* ---------- Zeitpläne: einmal laden für alle Kacheln einer Verbindung ---------- */
class Speicher {
  constructor(conn) {
    this.conn = conn; this.liste = null; this.fehler = null; this.hoerer = new Set(); this.nr = 0;
    this.verbinden();
    conn.addEventListener("ready", () => this.verbinden());
    setInterval(() => this.hoerer.forEach((f) => f()), 60000);     // „morgen 06:30“ wird um Mitternacht zu „06:30“
  }
  static fuer(hass) {
    if (!Speicher.aktuell || Speicher.aktuell.conn !== hass.connection) Speicher.aktuell = new Speicher(hass.connection);
    return Speicher.aktuell;
  }
  // Nach einem HA-Neustart ist der Scheduler erst später da als die Oberfläche → alle 10 s neu versuchen, bis beides klappt
  async verbinden() {
    const lauf = this.lauf = (this.lauf || 0) + 1;
    clearTimeout(this.erneut);
    if (this.ab) { const ab = this.ab; this.ab = null; try { await ab(); } catch (e) { /* alte Verbindung ist weg */ } }
    if (lauf !== this.lauf) return;
    try {
      const ab = await this.conn.subscribeMessage(() => this.spaeter(), { type: "scheduler_updated" }, { resubscribe: false });
      if (lauf !== this.lauf) { Promise.resolve(ab()).catch(() => {}); return; }
      this.ab = ab;
    } catch (e) { /* unten neuer Versuch */ }
    await this.laden();
    if (lauf === this.lauf && (!this.ab || this.fehler)) this.erneut = setTimeout(() => this.verbinden(), 10000);
  }
  spaeter() { clearTimeout(this.timer); this.timer = setTimeout(() => this.laden(), 150); }
  async laden() {
    const nr = ++this.nr;
    let liste = null, fehler = null;
    try { liste = await this.conn.sendMessagePromise({ type: "scheduler" }); } catch (e) { fehler = fehlerText(e); }
    if (nr !== this.nr) return;                                    // eine neuere Abfrage läuft schon
    if (liste) this.liste = liste.filter((s) => s.timeslots && s.timeslots.length);   // deaktivierte Scheduler-Entitäten kommen ohne Schaltzeiten
    this.fehler = fehler;
    this.hoerer.forEach((f) => f());
  }
}
function fehlerText(e) { return (e && (e.message || (e.body && e.body.message) || e.error || e.code)) || String(e); }

const STIL = `
:host{display:block;height:100%;--zk-akzent:var(--primary-color,#2f7de1);--zk-an:var(--state-light-active-color,#ffc338);
 --zk-flaeche:var(--secondary-background-color,#eceef1);--zk-grau:var(--secondary-text-color,#626a73);--zk-rand:var(--divider-color,#dde0e5)}
*{box-sizing:border-box}
button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:focus-visible,input:focus-visible,.kachel:focus-visible{outline:3px solid var(--zk-akzent);outline-offset:2px}
.kachel{height:100%;min-height:56px;display:flex;align-items:center;gap:10px;padding:8px 12px;cursor:pointer;user-select:none;-webkit-user-select:none;
 -webkit-touch-callout:none;touch-action:manipulation;background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color,#1c1f23);
 border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--zk-rand));border-radius:var(--ha-card-border-radius,12px);transition:transform .15s}
.kachel.druck{transform:scale(.97)}
.symbol{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--zk-flaeche);color:var(--zk-grau)}
.an .symbol{background:color-mix(in srgb,var(--zk-an) 28%,transparent);color:var(--zk-an)}
.text{min-width:0;flex:1}.name{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.klein{color:var(--zk-grau);font-size:13px;line-height:1.35}.uhr{flex:none;text-align:right}
.kachel.breit{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:0 10px;align-content:center;align-items:center}   /* Bewegung braucht die ganze Zeile */
.breit .text{display:contents}.breit .symbol{grid-row:1/3}.breit .uhr{grid-area:1/3}.breit .zustand{grid-area:2/2/3/4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cover{--zk-voll:var(--state-cover-active-color,#7a5bd0);--zk-an:color-mix(in srgb,var(--zk-voll) 50%,#fff)}
.kachel.cover.an .symbol{background:color-mix(in srgb,var(--zk-voll) 22%,transparent);color:var(--zk-voll)}
.cover .zustand{display:flex;gap:6px;white-space:nowrap}.cover .stand{min-width:0;overflow:hidden;text-overflow:ellipsis}.cover .zeit{flex:none}
.kachel.cover{padding-right:8px;gap:8px}.fahren{flex:none;display:flex;gap:4px}.fahren button{width:40px;height:40px;padding:0;border-radius:10px;background:var(--zk-flaeche);font-size:15px;line-height:1}
.fahren button:disabled{opacity:.5}dialog.cover .kopfreihe .knopf{padding:8px 2px;font-size:15px;white-space:nowrap}
.kompakt{padding:2px 8px;gap:8px}.kompakt .name{white-space:normal;font-size:14px;line-height:1.15;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}
.kompakt .symbol{width:36px;height:36px}.kompakt .zustand{display:flex;gap:6px;white-space:nowrap}
.kompakt .stand{min-width:0;overflow:hidden;text-overflow:ellipsis}.kompakt .zeit{flex:none}
.kachel.szene{display:grid;grid-template-columns:auto minmax(0,auto);gap:2px 6px;justify-content:center;align-content:center;text-align:center;padding:4px 6px}   /* oben Symbol und Uhr, unten Name */
.szene .text{display:contents}.szene .uhr{display:none}.szene .name{grid-area:2/1/3/3;line-height:1.25}.szene .zustand{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.szene .symbol{width:auto;height:22px;justify-self:center;border-radius:0;background:none;color:var(--state-icon-color,var(--zk-akzent));--mdc-icon-size:22px}.szene.ohne .symbol{grid-column:1/3}
.szene.weg .symbol{display:none}.szene.weg .zustand{grid-column:1/3}.cover.ohnestand .name{white-space:normal;line-height:1.2}
.szene.ohne .zustand{display:none}.szene.weg{opacity:.5}.frage{margin:0 0 12px;font-weight:500}.knopf.start{width:100%;background:var(--zk-an);color:#1c1f23}
.punkt{display:inline-block;width:10px;height:10px;border-radius:50%;border:2px solid var(--zk-grau);margin-right:5px}
.bewegt .punkt{background:var(--success-color,#1d7f43);border-color:var(--success-color,#1d7f43)}
.bewegt .wort{font-weight:600;color:color-mix(in srgb,var(--success-color,#1d7f43) 65%,var(--primary-text-color,#1c1f23))}
.bewegung{margin-top:12px;min-height:50px;padding:12px 14px;border-radius:12px;background:var(--zk-flaeche);display:flex;align-items:center;gap:5px}
.bewegung .punkt{flex:none}.bewegung .klein{margin-left:auto;flex:none}
dialog{border:0;padding:0;margin:auto;width:min(480px,100vw);max-width:100vw;max-height:min(860px,92dvh);border-radius:24px;overflow:hidden;font-size:16px;
 background:var(--ha-card-background,var(--card-background-color,#fff));color:var(--primary-text-color,#1c1f23);box-shadow:0 12px 50px #0008}
dialog:focus,dialog:focus-visible{outline:none}
dialog::backdrop{background:#0009}
.innen{max-height:min(860px,92dvh);overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;padding:0 20px calc(22px + env(safe-area-inset-bottom,0px))}
@media(max-width:600px){dialog{margin:auto 0 0;border-radius:24px 24px 0 0;height:92dvh;max-height:92dvh}.innen{height:100%;max-height:none}}
.kopf{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:8px;padding:16px 0 12px;background:inherit;
 background:var(--ha-card-background,var(--card-background-color,#fff))}
.kopf h2{flex:1;margin:0;font-size:20px;font-weight:600;overflow-wrap:anywhere}
.zu{flex:none;width:44px;height:44px;border-radius:50%;background:var(--zk-flaeche);font-size:20px}
.reihe{display:flex;gap:10px}.knopf{flex:1;min-height:50px;padding:8px;border-radius:12px;background:var(--zk-flaeche);font-weight:600}
.knopf.gewaehlt{background:var(--zk-an);color:#1c1f23}.haupt{width:100%;background:var(--zk-akzent);color:var(--text-primary-color,#fff)}
.weg{color:var(--error-color,#c0262d)}.knopf.sicher{background:var(--error-color,#c0262d);color:#fff}.knopf:disabled{opacity:.5}
.regler{position:relative;cursor:pointer;touch-action:pan-y;user-select:none;-webkit-user-select:none;margin-top:12px;height:50px;border-radius:12px;overflow:hidden;background:linear-gradient(90deg,var(--zk-an) var(--w,0%),var(--zk-flaeche) var(--w,0%))}
.regler span{position:absolute;inset:0;display:flex;align-items:center;padding:0 14px;font-weight:600;pointer-events:none}
.regler span.dunkel{color:#1c1f23;clip-path:inset(0 calc(100% - var(--w,0%)) 0 0)}
.regler input{width:100%;height:100%;margin:0;opacity:0;pointer-events:none}.regler:focus-within{outline:3px solid var(--zk-akzent)}
h3{margin:24px 0 10px;font-size:17px;font-weight:600}
.zeile{display:flex;align-items:center;border:1px solid var(--zk-rand);border-radius:14px;margin-bottom:10px}
.zeile .auf{flex:1;min-width:0;display:flex;align-items:center;gap:14px;text-align:left;padding:12px 4px 12px 14px;background:none}
.zeile strong{font-size:22px;line-height:1.2;min-width:66px}.zeile strong span{display:block}
.bereich{margin-top:14px;border:1px solid var(--zk-rand);border-radius:12px;padding:0 14px}.bereich.offen{border-color:var(--zk-akzent);box-shadow:inset 0 0 0 1px var(--zk-akzent);padding-bottom:14px}
.klappe{width:100%;min-height:50px;padding:0;display:flex;align-items:center;justify-content:space-between;background:none;font-weight:600}.klappe+div>.feld:first-child{margin-top:0}.satz{margin-top:12px}.pause .auf{opacity:.5}
.schalter{flex:none;width:72px;height:54px;background:none;display:grid;place-items:center}
.schalter i{width:46px;height:26px;border-radius:13px;background:var(--zk-grau);position:relative;transition:background .15s}
.schalter i:after{content:"";position:absolute;width:20px;height:20px;border-radius:50%;background:#fff;top:3px;left:3px;transition:left .15s}
.schalter[aria-checked=true] i{background:var(--zk-akzent)}.schalter[aria-checked=true] i:after{left:23px}
.feld{margin:18px 0 7px;font-size:14px;color:var(--zk-grau)}
input[type=time]{width:100%;height:62px;border:0;border-radius:12px;background:var(--zk-flaeche);color:inherit;font:inherit;font-size:30px;text-align:center;padding:0 14px;
 display:block;min-width:0;max-width:100%;margin:0;-webkit-appearance:none;appearance:none}
input[type=time]::-webkit-date-and-time-value{text-align:center;margin:0}
@supports (-webkit-touch-callout:none){input[type=time]{display:flex;align-items:center}input[type=time]::-webkit-date-and-time-value{flex:1}}
.zeitpunkt{gap:6px;margin-bottom:10px}.zeitpunkt .knopf{min-width:0;padding:8px 2px;font-size:14px;display:flex;align-items:center;justify-content:center;gap:3px;--mdc-icon-size:16px}
.zeitpunkt .knopf.gewaehlt{background:var(--zk-akzent);color:var(--text-primary-color,#fff)}
.versatz .knopf{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.versatz .knopf[aria-label^="5"]{flex:0 0 58px;font-size:24px;line-height:1}
.versatz input{flex:1;min-width:0;height:50px;border:0;border-radius:12px;background:var(--zk-flaeche);color:inherit;font:inherit;font-size:18px;text-align:center}.heute{margin-top:8px}
.sonne{display:flex;align-items:center;gap:4px;--mdc-icon-size:15px}.sonne ha-icon{flex:none}
.tage{display:flex;gap:5px;margin-bottom:10px}.tag{flex:1;min-width:0;height:44px;border-radius:22px;padding:0;background:var(--zk-flaeche)}
.tag[aria-pressed=true]{background:var(--zk-akzent);color:var(--text-primary-color,#fff)}
.kurz .knopf{min-height:44px;font-weight:500;font-size:14px}
.meldung{margin:12px 0;padding:11px 14px;border-radius:12px;background:color-mix(in srgb,var(--error-color,#c0262d) 15%,transparent)}
.leer{padding:14px;border:1px dashed var(--zk-rand);border-radius:14px;margin-bottom:10px}[hidden]{display:none!important}`;

const STIL_UEBERSICHT = `
:host{height:auto;font-size:16px;color:var(--primary-text-color,#1c1f23)}.liste{background:var(--ha-card-background,var(--card-background-color,#fff));border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--zk-rand));border-radius:var(--ha-card-border-radius,12px);padding:16px 14px 6px}
.titel{display:flex;justify-content:space-between;align-items:baseline;font-size:18px;font-weight:600;margin-bottom:12px}.titel .klein{font-size:16px;font-weight:400}
.zeile .auf{gap:10px;padding:10px 0 10px 12px}.zeile .auf>div{min-width:0;flex:1;font-size:15px;line-height:1.35}.zeile strong{font-size:18px;min-width:50px}.viele strong{font-size:14px}
.geraet{font-weight:600;overflow-wrap:anywhere}.zeile .schalter{width:58px}.tonne{flex:none;width:44px;height:54px;padding:0;background:none;color:var(--zk-grau)}.fehlt{color:var(--error-color,#c0262d)}.reihe.frage{margin:0 0 14px}`;

function el(tag, eig = {}, ...kinder) {                             // Texte immer als Text, nie als HTML
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(eig)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== "list") e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...kinder.filter((x) => x !== null && x !== undefined));
  return e;
}

class ZeitschaltKachel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._neu = () => this._aktualisieren();
    this._sperreKlickBis = 0;
  }
  setConfig(config) {
    if (!config || !config.entity) throw new Error(T("scheduler-tile-card: „entity“ fehlt"));
    if (!BEREICHE.includes(config.entity.split(".")[0])) throw new Error(T("scheduler-tile-card: nur {0}", BEREICHE.join(", ")));
    this._config = config;
    this._status = [].concat(config.status || []);
    const cover = config.entity.startsWith("cover."), szene = config.entity.startsWith("script.");
    if (this._gebaut && (cover !== this._cover || szene !== this._szene)) {                   // im Karteneditor kann die Geräteart wechseln → neu aufbauen
      this._abbauen();
    }
    this._cover = cover; this._szene = szene;
    this._bewegungId = (!cover && !szene && config.bewegung) || null;
    if (!this._gebaut && this._hass) this._bauen();
    if (this._gebaut) this._aktualisieren();
  }
  _abbauen() { if (this._dialog.open) this._dialog.close(); this.shadowRoot.replaceChildren(); this._gebaut = false; }
  static getStubConfig(hass) { return { entity: Object.keys(hass.states).find((e) => e.startsWith("light.")) || "light.beispiel" }; }
  static getConfigForm() {
    return { schema: [
      { name: "entity", required: true, selector: { entity: { domain: BEREICHE } } },
      { name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } },
      { name: "status", selector: { entity: { domain: BEREICHE, multiple: true } } },
      { name: "bewegung", selector: { entity: { domain: "binary_sensor" } } },
    ] };
  }
  getCardSize() { return 1; }
  getGridOptions() { if (this._szene) return { columns: 4, rows: 1, min_columns: 3, min_rows: 1 }; return { columns: this._bewegungId || this._cover ? 12 : 6, rows: 1, min_columns: 6, min_rows: 1 }; }

  set hass(hass) {
    const alt = this._hass;
    this._hass = hass;
    if (spracheAus(hass) !== this._spr && this._gebaut) this._abbauen();
    this._spr = sprache;
    const neu = !this._gebaut;                                     // auch nach einem Sprachwechsel: Home Assistant kennt die Profilsprache erst kurz nach dem Start
    if (neu) this._bauen();
    this._anmelden();
    const ids = [this._config.entity, ...this._status, ...(this._bewegungId ? [this._bewegungId] : [])];
    if (!alt || neu || ids.some((i) => alt.states[i] !== hass.states[i]) || alt.connected !== hass.connected) this._aktualisieren();
  }
  connectedCallback() { if (this._hass) { this._anmelden(); this._aktualisieren(); } }
  disconnectedCallback() {
    clearTimeout(this._halten);
    if (this._speicher) { this._speicher.hoerer.delete(this._neu); this._speicher = null; }
    if (this._dialog && this._dialog.open) this._dialog.close();
  }
  _anmelden() {
    if (!this.isConnected) return;
    const s = Speicher.fuer(this._hass);
    if (s === this._speicher) return;
    if (this._speicher) this._speicher.hoerer.delete(this._neu);
    this._speicher = s; s.hoerer.add(this._neu);
  }

  /* ---------- Zustand ---------- */
  get _st() { return this._hass.states[this._config.entity]; }
  get _markise() { return this._cover && this._config.art === "markise"; }
  get _texte() {
    if (this._cover) return this._markise ? TEXTE.markise : TEXTE.cover;
    return TEXTE[this._config.art] || TEXTE.normal;
  }
  _kann(bit) { return this._cover && !!this._st && !!(this._st.attributes.supported_features & bit); }
  _kannUhr(bit) { return !this._cover || !this._st || this._kann(bit); }   // unbekanntes Gerät: nichts ausschließen
  get _hatHoehe() { return this._config.position !== false && this._kann(4); }
  get _hatLamellen() { return this._kann(128); }
  _hoeheText(p) { return this._markise ? T("{0} % ausgefahren", 100 - p) : p ? T("{0} % offen", p) : T("Geschlossen"); }
  _zustandCover() {                                                // an = Symbol farbig: Rollladen nicht zu, Markise nicht eingefahren
    const da = !!this._st && this._st.state !== "unavailable";
    const quelle = (this._status.length ? this._status : [this._config.entity]).map((i) => this._hass.states[i]).filter((s) => s && s.state !== "unavailable" && s.state !== "unknown");
    const bekannt = da && quelle.length > 0 && quelle.length >= this._status.length && this._config.zustand !== false, gibt = (x) => bekannt && quelle.some((s) => s.state === x);
    const mittel = (feld) => { const l = quelle.map((s) => s.attributes[feld]); return bekannt && l.every((x) => typeof x === "number") ? Math.round(l.reduce((x, y) => x + y, 0) / l.length) : null; };
    const hoehe = mittel("current_position"), lamellen = this._hatLamellen ? mittel("current_tilt_position") : null;
    const lage = (s) => { const p = s.attributes.current_position; return typeof p !== "number" ? ({ open: 1, closed: -1 }[s.state] || 0) : p >= 99 ? 1 : p <= 2 ? -1 : 0; };   // 1 = ganz oben, -1 = ganz unten (nach dem Wenden meldet der Aktor 1 %)
    const oben = bekannt && quelle.every((s) => lage(s) > 0), unten = bekannt && quelle.every((s) => lage(s) < 0);
    const gruppe = this._status.length > 1 ? T(this._markise ? "{0} von {1} ausgefahren" : "{0} von {1} offen", quelle.filter((s) => (this._markise ? lage(s) < 1 : lage(s) > -1)).length, quelle.length) : "";
    return { da, bekannt, gruppe, hoehe, lamellen, oben, unten, faehrt: gibt("opening") ? "an" : gibt("closing") ? "aus" : null,
             an: bekannt && (this._markise ? !oben : !(unten && !lamellen)) };
  }
  _zustandTextCover(z, kurz) {
    const t = this._texte;
    if (z.faehrt) return z.faehrt === "an" ? t.faehrtAn : t.faehrtAus;
    if (z.oben) return t.an;
    const lam = z.lamellen !== null && !kurz ? " · " + T(z.unten ? "Lam. {0} %" : "Lamellen {0} %", z.lamellen) : "";
    if (z.unten) return z.lamellen ? t.aus + lam : t.aus;   // sonst am iPhone neben den Knöpfen abgeschnitten
    if (z.gruppe) return z.gruppe;
    return z.hoehe === null ? t.an : this._hoeheText(z.hoehe) + lam;
  }
  _zustand() {
    if (this._cover) return this._zustandCover();
    if (this._szene) return { da: !!this._st && this._st.state !== "unavailable", bekannt: true, an: false, prozent: null };
    const quelle = (this._status.length ? this._status : [this._config.entity]).map((i) => this._hass.states[i]).filter(Boolean);
    const bekannt = quelle.filter((s) => s.state === "on" || s.state === "off");
    const an = bekannt.filter((s) => s.state === "on");
    const hell = an.map((s) => s.attributes.brightness).filter((b) => typeof b === "number");
    return { da: !!this._st && this._st.state !== "unavailable", bekannt: bekannt.length > 0, an: an.length > 0,
             prozent: hell.length ? zuProzent(hell.reduce((a, b) => a + b, 0) / hell.length) : null };
  }
  get _dimmbar() {
    const m = this._st && this._st.attributes.supported_color_modes;
    return this._config.entity.startsWith("light.") && !!m && m.some((x) => x !== "onoff" && x !== "unknown");
  }
  get _kompakt() { return !!this._config.kompakt && !this._cover && !this._szene && !this._bewegungId; }
  get _farbig() { const m = this._st && this._st.attributes.supported_color_modes; return this._config.entity.startsWith("light.") && !!m && m.some((x) => !["onoff", "brightness", "unknown"].includes(x)); }
  get _titel() { return this._config.titel || this._name; }
  get _name() { return this._config.name || (this._st && this._st.attributes.friendly_name) || this._config.entity; }
  _zustandText(z, kurz = false) {
    if (!z.da) return T("Nicht verfügbar");
    if (!z.bekannt) return this._cover && this._config.zustand === false ? "" : T("Zustand unbekannt");
    if (this._cover) return this._zustandTextCover(z, kurz);
    if (this._szene) return T("Szene");
    if (kurz && z.an && this._dimmbar && z.prozent) return T("{0} %", z.prozent);
    return z.an ? this._texte.an + (this._dimmbar && z.prozent ? " · " + T("{0} %", z.prozent) : "") : this._texte.aus;
  }

  _bewegung(z) {                                                   // null = dieses Gerät hat keine Bewegungsanzeige
    const s = this._bewegungId && this._hass.states[this._bewegungId];
    if (!s) return null;
    if (z.an && this._config.erfassung === false) return { an: false, kurz: T("Bewegung nicht erfasst"), lang: T("Bewegung wird nicht erfasst"), seit: "" };
    if (s.state !== "on" && s.state !== "off") return { an: false, kurz: T("Bewegung unbekannt"), lang: T("Bewegung unbekannt"), seit: "" };
    const an = s.state === "on", d = new Date(s.last_changed), zone = (this._hass.config || {}).time_zone, heute = !isNaN(d) && tagDort(d, zone) === tagDort(new Date(), zone);
    const seit = isNaN(d) ? "" : T("seit {0}", d.toLocaleString(ort(), { ...(heute ? {} : { day: "2-digit", month: deutsch() ? "2-digit" : "short" }), hour: "2-digit", minute: "2-digit", timeZone: zone }));
    return { an, kurz: an ? T("Bewegung") : T("Keine Bewegung"), lang: an ? T("Bewegung erkannt") : T("Keine Bewegung"), seit };
  }

  /* ---------- Zeitpläne dieses Geräts ---------- */
  _uhren() {
    const meine = (a) => gehoertZu(a, this._config.entity, this._config.daten);
    const start = (s) => this._uhrzeit(s.timeslots[0].start) || "99";
    return ((this._speicher && this._speicher.liste) || [])
      .filter((s) => s.timeslots.some((t) => t.actions.some(meine)))
      .sort((a, b) => start(a).localeCompare(start(b)));
  }
  // Name im Scheduler, damit man die Uhr dort wiederfindet. Nur beim Anlegen und ohne Uhrzeit: Ändert man den Namen einer bestehenden Uhr,
  // entfernt Scheduler 3.3.9 ihre Entität und legt sie erst beim nächsten Neustart wieder an, bis dahin schaltet sie nicht
  _neuerName() {
    const basis = (this._szene && this._config.titel) || (this._st && this._st.attributes.friendly_name) || this._name, da = ((this._speicher && this._speicher.liste) || []).map((s) => s.name);
    let n = 1; while (da.includes(T("{0} · Uhr {1}", basis, n))) n++;
    return T("{0} · Uhr {1}", basis, n);
  }
  /* ---------- Sonnenzeiten ---------- */
  _sonneRoh(art) {                                                 // nächster Auf- oder Untergang als Minute des Tages, null = Home Assistant meldet keinen
    const s = this._hass.states["sun.sun"], d = s && new Date(s.attributes[SONNE[art].feld]);
    return d && !isNaN(d) ? ortsMinuten(d, (this._hass.config || {}).time_zone) : null;
  }
  _uhrzeit(z) {                                                    // „17:00“, bei Sonnenzeiten mit dem nächsten Auf- oder Untergang gerechnet; "" = unbekannt
    if (/^\d\d:\d\d/.test(z || "")) return z.slice(0, 5);
    const s = sonne(z), m = s && this._sonneRoh(s.art);
    return m === null ? "" : uhrText(Math.min(1439, Math.max(0, m + s.echt)));
  }
  _jahreszeiten(z) {                                               // Minute des Tages für jeden Tag des Jahres; bei Sonnenzeiten auch < 0 oder > 1439 möglich
    const s = sonne(z), c = this._hass.config || {};
    if (!s) return Array(365).fill(minuten(z));
    const l = typeof c.latitude === "number" && typeof c.longitude === "number" ? sonnenJahr(c)[s.art] : [], heute = this._sonneRoh(s.art);
    return (l.length === 365 ? l : Array(365).fill(heute === null ? 720 : heute)).map((m) => m + s.echt);
  }
  _lage(von, bis) {                                                // nacht: Ende immer am nächsten Tag (true), nie (false) oder je nach Jahreszeit (null)
    const a = this._jahreszeiten(von), d = this._jahreszeiten(bis).map((e, i) => e - a[i]), dauer = d.map((x) => (x + 1440) % 1440);
    return { nacht: d.every((x) => x < 0) ? true : d.every((x) => x > 0) ? false : null, kurz: Math.min(...dauer), lang: Math.max(...dauer) };
  }
  _sonnenZeilen(phasen) {                                          // Liste: „Sonnenuntergang +30 Min.“
    return phasen.map((p, i) => [sonne(p.start), phasen.length > 1 ? (i ? T("Ende: ") : T("Beginn: ")) : ""]).filter(([s]) => s)
      .map(([s, wo]) => el("div", { className: "klein sonne" }, el("ha-icon", { icon: SONNE[s.art].icon }), wo + SONNE[s.art].wort + versatzText(s.versatz)));
  }
  // Nach dem Ändern der Entitäts-ID heißt die Aktion eines Skripts weiter wie vorher: dann über script.turn_on starten
  _skriptAktion() {
    const id = this._config.entity, daten = { ...(this._config.daten || {}) }, da = (this._hass.services || {}).script;
    return !da || da[id.slice(7)] ? { service: id, service_data: daten } : { service: "script.turn_on", entity_id: id, service_data: Object.keys(daten).length ? { variables: daten } : {} };
  }
  _phasen(s) {                                                    // [{ i, start, a, b }] für Beginn und Ende (b = Lamellen); null = enthält mehr, als das Formular verlustfrei ändern kann
    if (s.start_date || s.end_date || s.repeat_type !== "repeat") return null;
    if ((s.weekdays || []).some((w) => w === "workday" || w === "weekend")) return null;
    if (s.timeslots.some((t) => !(/^\d\d:\d\d:\d\d$/.test(t.start) || sonne(t.start)) || t.stop || (t.conditions || []).length || t.actions.length !== 1)) return null;
    const l = [];
    for (let i = 0; i < s.timeslots.length; i++) {
      const { start, actions: [a] } = s.timeslots[i];
      if (!this._bekannteAktion(a)) return null;
      const p = { i, start, a, b: null };
      if (a.service === "cover.set_cover_position" && this._hatLamellen) {   // Raffstore: Lamellen nach der Fahrt
        const t = s.timeslots[++i], b = t && t.actions[0], bd = (b && b.service_data) || {};
        if (!b || t.start !== plusMinuten(start, LAMELLEN_NACH_MIN) || b.entity_id !== this._config.entity || b.service !== "cover.set_cover_tilt_position"
          || Object.keys(bd).length !== 1 || typeof bd.tilt_position !== "number") return null;
        p.b = b;
      }
      l.push(p);
    }
    if (!l.length || l.length > (this._szene ? 1 : 2)) return null;
    return l[1] && tageListe(s.weekdays).length < 7 && this._lage(l[0].start, l[1].start).nacht !== false ? null : l;   // über Mitternacht nur täglich
  }
  _bekannteAktion(a) {
    const id = this._config.entity, daten = a.service_data || {}, k = Object.keys(daten);
    if (this._szene) return a.service === "script.turn_on" ? a.entity_id === id && k.every((x) => x === "variables") && gleicheDaten(daten.variables, this._config.daten)
      : !a.entity_id && a.service === id && gleicheDaten(daten, this._config.daten);
    const [art, dienst] = a.service.split(".");
    if (a.entity_id !== id || art !== id.split(".")[0]) return false;
    if (this._cover) return dienst === "open_cover" || dienst === "close_cover" ? k.length === 0
      : dienst === "set_cover_position" && k.length === 1 && typeof daten.position === "number" && this._hatHoehe;
    if (dienst === "turn_off") return k.length === 0;
    return dienst === "turn_on" && (k.length === 0 || (k.length === 1 && this._dimmbar && typeof daten.brightness === "number" && daten.brightness > 0));
  }
  _aktionTexte(s) {                                                // eine Zeile je Schaltzeit
    const l = this._phasen(s);
    return l ? l.map((p, i) => (i ? T("danach {0}", klein1(this._phaseText(p))) : this._phaseText(p))) : [s.name || T("Erweiterter Zeitplan")];
  }
  _phaseText({ a, b }) {
    if (this._szene) return T("Szene starten");
    if (this._cover) {
      if (a.service.endsWith("set_cover_position")) return this._hoeheText(a.service_data.position) + (b ? ", " + T("Lamellen {0} %", b.service_data.tilt_position) : "");
      return a.service.endsWith("open_cover") ? this._texte.tuAn : this._texte.tuAus;
    }
    if (a.service.endsWith("turn_off")) return this._texte.tuAus;
    return a.service_data && a.service_data.brightness ? T("Auf {0} %", zuProzent(a.service_data.brightness)) : this._texte.tuAn;
  }
  _naechste(uhren, kurz = false) {
    const l = uhren.filter((s) => s.enabled).flatMap((s) => (this._phasen(s) || [{ i: (s.next_entries || [])[0] }]).map((p) => (s.timestamps || [])[p.i]))   // ohne die Lamellen-Zeit
      .map((t) => new Date(t)).filter((d) => d > new Date()).sort((a, b) => a - b);
    if (!l.length) return "";
    const d = l[0], morgen = new Date(), zone = (this._hass.config || {}).time_zone; morgen.setDate(morgen.getDate() + 1);
    const zeit = d.toLocaleTimeString(ort(), { hour: "2-digit", minute: "2-digit", timeZone: zone });
    if (tagDort(d, zone) === tagDort(new Date(), zone)) return zeit;
    return (!kurz && tagDort(d, zone) === tagDort(morgen, zone) ? T("morgen ") : d.toLocaleDateString(ort(), { weekday: "short", timeZone: zone }) + " ") + zeit;
  }

  /* ---------- Aufbau ---------- */
  _bauen() {
    this._gebaut = true;
    const k = this._kachel = el("div", { className: "kachel", tabIndex: 0, role: "button" });
    this._symbol = el("ha-icon");
    this._nameEl = el("div", { className: "name" });
    this._zustandEl = el("div", { className: "klein zustand" });
    this._uhrEl = el("div", { className: "klein uhr" });
    k.append(el("div", { className: "symbol" }, this._symbol), el("div", { className: "text" }, this._nameEl, this._zustandEl), this._uhrEl);
    if (this._cover) {
      this._fahrKnoepfe = this._fahren((zeichen) => ({ textContent: zeichen }));
      const reihe = el("div", { className: "fahren" }, ...this._fahrKnoepfe);
      ["pointerdown", "click", "keydown"].forEach((t) => reihe.addEventListener(t, (e) => e.stopPropagation()));   // gehört nicht zu den Gesten der Kachel
      k.append(reihe);
    }
    this._gesten(k);
    this._innen = el("div", { className: "innen" });
    this._dialog = el("dialog", {}, this._innen);
    if (this._cover) { k.classList.add("cover"); this._dialog.classList.add("cover"); }
    if (this._szene) k.classList.add("szene");
    // Nach langem Drücken liegt der Finger noch auf dem Schirm: sein Loslassen darf im Pop-up nichts auslösen
    this._dialog.addEventListener("click", (e) => {
      if (Date.now() < this._sperreKlickBis) { e.stopPropagation(); e.preventDefault(); }
      else if (e.target === this._dialog && this._druckAussen) this._schliessen();
    }, true);
    this._dialog.addEventListener("pointerdown", (e) => { this._druckAussen = e.target === this._dialog; }, true);   // innen drücken, außen loslassen schließt nicht
    // Das Ereignis kommt manchmal erst, wenn das Fenster schon wieder offen ist: dann nicht leeren
    this._dialog.addEventListener("close", () => { if (this._dialog.open) return; this._form = null; this._kopfTeile = null; this._innen.replaceChildren(); if (this._mitFinger) this._kachel.blur(); });
    // Seite dahinter festhalten: Passt der Inhalt ganz ins Fenster oder liegt der Finger daneben, würde sonst das Dashboard scrollen
    const festhalten = (e) => {
      if (e.cancelable && !e.ctrlKey && (e.target === this._dialog || this._innen.scrollHeight <= this._innen.clientHeight)) e.preventDefault();
    };
    ["touchmove", "wheel"].forEach((t) => this._dialog.addEventListener(t, festhalten, { passive: false }));
    this._dialog.addEventListener("cancel", (e) => { if (this._form) { e.preventDefault(); this._listeZeigen(); } });
    this.shadowRoot.append(el("style", { textContent: STIL }), k, this._dialog);
  }
  _gesten(k) {
    let x = 0, y = 0, lang = false, unten = false;
    const ende = () => { clearTimeout(this._halten); unten = false; k.classList.remove("druck"); };
    k.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary || Date.now() < ruheBis) return;
      x = e.clientX; y = e.clientY; lang = false; unten = true; k.classList.add("druck");
      clearTimeout(this._halten);
      this._halten = setTimeout(() => {
        if (!unten) return;
        lang = true; ende();
        this._sperreKlickBis = Infinity;
        const los = () => { this._sperreKlickBis = Date.now() + DOPPELTIPP_MS; ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach((t) => window.removeEventListener(t, los, true)); };
        ["pointerup", "pointercancel", "touchend", "touchcancel"].forEach((t) => window.addEventListener(t, los, true));
        this._oeffnen(true);
      }, HALTEN_MS);
    });
    k.addEventListener("pointermove", (e) => { if (unten && Math.hypot(e.clientX - x, e.clientY - y) > 10) { ende(); lang = true; } });
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => k.addEventListener(t, ende));
    k.addEventListener("click", (e) => { e.stopPropagation(); if (Date.now() < ruheBis) return; if (lang) { lang = false; return; } this._umschalten(true); });
    k.addEventListener("contextmenu", (e) => e.preventDefault());
    k.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.key === "Enter" && e.shiftKey) { e.preventDefault(); this._oeffnen(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._umschalten(); }
    });
  }

  _aktualisieren() {
    if (!this._gebaut || !this._hass) return;
    const z = this._zustand(), b = this._bewegung(z), uhren = this._uhren(), aktiv = uhren.filter((s) => s.enabled).length;
    this._kachel.classList.toggle("an", z.an);
    this._dialog.style.colorScheme = this._hass.themes && this._hass.themes.darkMode ? "dark" : "light";   // Uhrsymbol im Zeitfeld
    this._kachel.setAttribute("aria-label", `${[this._name, this._zustandText(z)].filter(Boolean).join(", ")}${b ? ", " + b.lang : ""}. ${this._cover || (this._szene && this._config.frage) ? T("Tippen: Bedienung und Zeitschaltuhren") : T("Lange drücken oder Umschalt+Eingabe: Zeitschaltuhren")}`);
    const icon = this._config.icon || (this._st && this._st.attributes.icon)
      || (this._cover ? (this._markise ? "mdi:awning-outline" : this._hatLamellen ? "mdi:blinds-horizontal" : "mdi:window-shutter")
        : this._texte === TEXTE.sperre ? "mdi:motion-sensor-off" : this._config.entity.startsWith("light.") ? "mdi:lightbulb" : /steckdose/.test(this._config.entity) ? "mdi:power-socket-de" : "mdi:toggle-switch");
    if (this._symbol.icon !== icon) { this._symbol.icon = icon; this._symbol.setAttribute("icon", icon); }
    this._nameEl.textContent = this._name;
    this._zustandEl.classList.toggle("bewegt", !!b && b.an);
    this._zustandEl.replaceChildren(this._zustandText(z) + (b ? " · " : ""), ...(b ? [el("span", { className: "punkt" }), el("span", { className: "wort", textContent: b.kurz })] : []));
    const n = this._naechste(uhren, !!b || this._cover || this._szene || this._kompakt), kurzUhr = uhren.length ? "⏱ " + (n || (aktiv ? T("{0} aktiv", aktiv) : T("pausiert"))) : "";
    this._kachel.classList.toggle("kompakt", this._kompakt); this._kachel.classList.toggle("breit", !!b);
    if (this._szene) {
      this._kachel.classList.toggle("weg", !z.da);
      const text = !z.da ? T("Nicht verfügbar") : Date.now() < this._gestartetBis ? T("Gestartet") : kurzUhr;
      this._zustandEl.textContent = text; this._kachel.classList.toggle("ohne", !text);
    } else if (this._cover || this._kompakt) {
      this._zustandEl.replaceChildren(el("span", { className: "stand", textContent: this._zustandText(z, uhren.length > 0) }),
        ...(kurzUhr ? [el("span", { className: "zeit", textContent: kurzUhr })] : []));
      this._kachel.classList.toggle("ohnestand", this._cover && !this._zustandEl.textContent);
      if (this._cover) this._fahrKnoepfe.forEach((x, i) => { x.disabled = !z.da || !this._kann([1, 8, 2][i]); });
    }
    this._uhrEl.hidden = this._cover || this._szene || this._kompakt;
    if (this._uhrEl.hidden) this._uhrEl.replaceChildren();
    else if (b) this._uhrEl.textContent = kurzUhr;
    else this._uhrEl.replaceChildren(...(uhren.length ? ["⏱ " + (aktiv ? T("{0} aktiv", aktiv) : T("pausiert")), ...(n ? [el("br"), n] : [])] : []));
    if (this._dialog.open && !this._form) {
      const zeile = this._kopfTeile.bewegung;
      zeile.hidden = !b;
      if (b) { zeile.classList.toggle("bewegt", b.an); zeile.replaceChildren(el("span", { className: "punkt" }), el("span", { className: "wort", textContent: b.lang }), el("span", { className: "klein", textContent: b.seit })); }
      this._kopfAktualisieren(z); this._zeilenAktualisieren();
    }
  }

  /* ---------- Schalten ---------- */
  async _dienst(dienst, daten = {}, ziel = this._config.entity) {
    try {
      await this._hass.callService(ziel.split(".")[0], dienst, { entity_id: ziel, ...daten });
      if (!this._form) this._melden("");
      return true;
    } catch (e) { this._melden(T("Nicht geschaltet: ") + fehlerText(e)); return false; }
  }
  async _starten() {                                               // Szene: Skript mit den Werten dieses Knopfs aufrufen
    if (Date.now() < this._startSperre) return;                    // Doppeltipp startet nur einmal (Lamellen-Befehl während der Fahrt bricht sie ab)
    this._startSperre = Date.now() + 1500;
    try {
      const a = this._skriptAktion();
      await this._hass.callService("script", a.service.slice(7), { ...a.service_data, ...(a.entity_id ? { entity_id: a.entity_id } : {}) });
      this._gestartetBis = Date.now() + 2000; setTimeout(() => this._aktualisieren(), 2050);
      if (this._dialog.open && !this._form) this._schliessen();
      this._aktualisieren();
    } catch (e) { this._startSperre = 0; this._melden(T("Nicht gestartet: ") + fehlerText(e)); }
  }
  _fahren(eig) {                                                   // ▲ ■ ▼ für Kachel und Pop-up
    const t = this._texte;
    return [["▲", t.knopfAn, "open_cover"], ["■", T("Stopp"), "stop_cover"], ["▼", t.knopfAus, "close_cover"]]
      .map(([zeichen, text, dienst]) => el("button", { type: "button", "aria-label": text, ...eig(zeichen, text), onclick: () => { if (Date.now() >= ruheBis) this._dienst(dienst); } }));
  }
  _umschalten(mitFinger = false) {
    if (this._cover) {                                             // nicht aus Versehen fahren: Tippen öffnet nur das Pop-up
      this._sperreKlickBis = Date.now() + DOPPELTIPP_MS;           // zweiter Tipp eines Doppeltipps darf darin nichts auslösen
      return this._oeffnen(mitFinger);
    }
    if (this._szene) {
      if (!this._config.frage) return this._starten();
      this._sperreKlickBis = Date.now() + DOPPELTIPP_MS;
      return this._oeffnen(mitFinger);
    }
    const z = this._zustand();
    if (z.da) this._dienst(z.an ? "turn_off" : "turn_on");
  }
  _melden(text) {
    if (this._dialog.open && this._fehlerEl) { this._fehlerEl.textContent = text; this._fehlerEl.hidden = !text; if (text) this._fehlerEl.scrollIntoView({ block: "nearest" }); }
    else if (text) this.dispatchEvent(new CustomEvent("hass-notification", { bubbles: true, composed: true, detail: { message: text } }));
  }

  /* ---------- Pop-up: Übersicht ---------- */
  _oeffnen(mitFinger = false) {
    if (this._dialog.open) return;
    this._mitFinger = mitFinger;                                   // danach kein Fokusrahmen um die Kachel; bei Tastatur bleibt er
    if (this._speicher) this._speicher.laden();
    this._dialog.showModal();
    this._listeZeigen();
  }
  _schliessen() { ruheBis = Date.now() + DOPPELTIPP_MS; this._dialog.close(); }
  _kopf(titel) {
    this._fehlerEl = el("div", { className: "meldung", role: "alert", hidden: true });
    return [el("div", { className: "kopf" }, el("h2", { textContent: titel }),
      el("button", { className: "zu", type: "button", "aria-label": T("Schließen"), textContent: "✕", onclick: () => this._schliessen() })), this._fehlerEl];
  }
  _listeZeigen() {
    this._form = null;
    const t = this._texte, k = this._kopfTeile = {};
    k.an = el("button", { className: "knopf", type: "button", textContent: t.knopfAn, onclick: () => this._dienst("turn_on") });
    k.aus = el("button", { className: "knopf", type: "button", textContent: t.knopfAus, onclick: () => this._dienst("turn_off") });
    k.start = this._szene ? el("button", { className: "knopf start", type: "button", textContent: T("Jetzt starten"), onclick: async () => { k.start.disabled = true; await this._starten(); k.start.disabled = false; } }) : null;
    k.farbe = this._farbig ? el("button", { className: "knopf", type: "button", style: "width:100%;margin-top:12px", textContent: T("Farbe und Weiß …"), onclick: () => {
      this._schliessen();                                          // das HA-Fenster läge sonst hinter dem Pop-up
      this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: this._config.entity } }));
    } }) : null;
    k.zustand = el("div", { className: "klein", style: "margin-top:10px" });
    const stellen = (titel, dienst, optionen) => {                 // nach dem Stellen kurz den Wunschwert stehen lassen
      const r = this._regler(titel, (p) => { r.warteBis = Date.now() + 3000; this._dienst(...dienst(p)); setTimeout(() => this._aktualisieren(), 3100); }, optionen);
      return r;
    };
    k.regler = this._cover ? stellen(this._markise ? T("Ausgefahren") : T("Höhe"), (p) => ["set_cover_position", { position: this._markise ? 100 - p : p }], { ...this._hoeheOptionen(), abbruchGilt: false })
      : stellen(T("Helligkeit"), (p) => ["turn_on", { brightness: zuHelligkeit(p) }]);
    k.lamellen = this._cover ? stellen(T("Lamellen"), (p) => ["set_cover_tilt_position", { tilt_position: p }], { ...this._lamellenOptionen(), abbruchGilt: false }) : null;
    k.fahren = this._cover ? this._fahren((zeichen, text) => ({ className: "knopf", textContent: `${zeichen} ${text}` })) : null;
    k.bewegung = el("div", { className: "bewegung" });
    this._zeilenEl = el("div");
    this._zeilenStand = null;
    const bedienung = this._szene ? [this._config.frage ? el("p", { className: "frage", textContent: this._config.frage }) : null, k.start]
      : [el("div", { className: "reihe kopfreihe" }, ...(k.fahren || [k.an, k.aus])), k.regler, k.lamellen, k.farbe];
    this._innen.replaceChildren(...this._kopf(this._titel), ...bedienung.filter(Boolean), k.zustand, k.bewegung,
      el("h3", { textContent: T("Zeitschaltuhren") }), this._zeilenEl,
      this._kannUhr(3) || this._hatHoehe ? el("button", { className: "knopf haupt", type: "button", textContent: T("+ Neue Zeitschaltuhr"), onclick: () => this._formZeigen(null) })
        : el("div", { className: "leer klein", textContent: T("Für dieses Gerät ist keine Zeitschaltuhr möglich, weil dafür weder Auf und Zu noch eine Position zur Verfügung steht.") }));
    this._innen.scrollTop = 0;
    this._aktualisieren();
  }
  _hoeheOptionen() { return { min: 0, worte: (p) => (this._markise ? T("{0} % ausgefahren", p) : p ? T("Höhe {0} % offen", p) : T("Höhe: geschlossen")) }; }
  _lamellenOptionen() { return { min: 0, worte: (p) => (p ? T("Lamellen {0} % offen", p) : T("Lamellen: geschlossen")) }; }
  _regler(titel, fertig, { min = 1, worte: beschriften = (p) => T("{0} {1} %", titel, p), abbruchGilt = true } = {}) {
    const text = el("span"), dunkel = el("span", { className: "dunkel", "aria-hidden": "true" });   // dunkler Text nur über dem gelben Teil
    const eingabe = el("input", { type: "range", min, max: 100, step: 1, "aria-label": titel });
    const r = el("div", { className: "regler" }, eingabe, text, dunkel);
    const zeigen = (breite, worte) => { r.style.setProperty("--w", breite + "%"); text.textContent = dunkel.textContent = worte; };
    r.setzen = (p, beschriftung) => {
      if (typeof p === "number" && p >= min) eingabe.value = p;
      zeigen(p || 0, beschriftung || beschriften(p));
    };
    r.wert = () => Number(eingabe.value);
    // Eigene Fingerbedienung: iOS lässt einen Browser-Regler nur am (hier unsichtbaren) Knopf ziehen. Tastatur läuft über das Eingabefeld.
    // Die erste deutliche Bewegung entscheidet: waagerecht = Regler, senkrecht = Fenster scrollen (Regler bleibt stehen).
    let zug = null;
    const anX = (e) => { const b = r.getBoundingClientRect(); return Math.min(100, Math.max(min, Math.round((e.clientX - b.left) / b.width * 100))); };
    const ende = (uebernehmen) => {
      const z = zug; zug = null; r.zieht = false;
      if (uebernehmen) fertig(r.wert());
      else if (z) { eingabe.value = z.wert; zeigen(z.breite, z.worte); this._aktualisieren(); }   // Zustand kann sich inzwischen geändert haben
    };
    r.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary || Date.now() < this._sperreKlickBis) return;
      zug = { x: e.clientX, y: e.clientY, richtung: e.pointerType === "mouse" ? "quer" : null, wert: r.wert(), breite: parseFloat(r.style.getPropertyValue("--w")) || 0, worte: text.textContent };
      r.zieht = true;
      try { r.setPointerCapture(e.pointerId); } catch (x) { /* ohne Capture geht es auch */ }
    });
    r.addEventListener("pointermove", (e) => {
      if (!zug || !e.isPrimary) return;
      const dx = Math.abs(e.clientX - zug.x), dy = Math.abs(e.clientY - zug.y);
      if (!zug.richtung && Math.max(dx, dy) > 4) zug.richtung = dx >= dy ? "quer" : "hoch";
      if (zug.richtung === "quer") r.setzen(anX(e));
    });
    r.addEventListener("pointerup", (e) => {
      if (!zug || !e.isPrimary) return;
      if (zug.richtung !== "hoch") r.setzen(anX(e));               // auch einfaches Antippen
      ende(zug.richtung !== "hoch");
    });
    r.addEventListener("pointercancel", (e) => { if (zug && e.isPrimary) ende(abbruchGilt && zug.richtung === "quer"); });   // nimmt das Handy die Geste weg, gilt der gezogene Wert (nicht beim Fahren)
    // iOS: waagerechtes Ziehen nicht als Schieben der Seite werten
    let start = null;
    r.addEventListener("touchstart", (e) => { start = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, quer: null } : null; }, { passive: true });
    r.addEventListener("touchmove", (e) => {
      if (!start) return;
      const dx = Math.abs(e.touches[0].clientX - start.x), dy = Math.abs(e.touches[0].clientY - start.y);
      if (start.quer === null && ((zug && zug.richtung) || Math.max(dx, dy) > 4)) {                   // eine Entscheidung für Regler und Scrollen
        start.quer = zug && zug.richtung ? zug.richtung === "quer" : dx >= dy;
        if (zug) zug.richtung = start.quer ? "quer" : "hoch";
      }
      if (start.quer && e.cancelable) e.preventDefault();
    }, { passive: false });
    eingabe.addEventListener("input", () => { r.zieht = true; r.setzen(r.wert()); });
    eingabe.addEventListener("change", () => { r.zieht = false; fertig(r.wert()); });
    return r;
  }
  _kopfAktualisieren(z) {
    const k = this._kopfTeile;
    if (this._szene) { k.start.hidden = !z.da; k.zustand.hidden = z.da; k.zustand.textContent = T("Nicht verfügbar"); return; }
    if (this._cover) {
      k.fahren.forEach((x, i) => { x.disabled = !z.da || !this._kann([1, 8, 2][i]); x.classList.toggle("gewaehlt", (i === 0 && z.faehrt === "an") || (i === 2 && z.faehrt === "aus")); });
      k.regler.hidden = !this._hatHoehe || !z.da; k.lamellen.hidden = !this._hatLamellen || !z.da;
      k.zustand.hidden = (z.bekannt && !z.faehrt) || (z.da && this._config.zustand === false); k.zustand.textContent = this._zustandText(z);
      const setzen = (r, p, titel) => { if (!r.zieht && !(Date.now() < r.warteBis)) r.setzen(p === null ? 0 : p, p === null ? titel + " –" : null); };
      setzen(k.regler, z.hoehe === null ? null : this._markise ? 100 - z.hoehe : z.hoehe, this._markise ? T("Ausgefahren") : T("Höhe")); setzen(k.lamellen, z.lamellen, T("Lamellen"));
      return;
    }
    k.an.classList.toggle("gewaehlt", z.bekannt && z.an); k.aus.classList.toggle("gewaehlt", z.bekannt && !z.an);
    k.an.setAttribute("aria-pressed", z.bekannt && z.an); k.aus.setAttribute("aria-pressed", z.bekannt && !z.an);
    k.an.disabled = k.aus.disabled = !z.da;
    k.regler.hidden = !this._dimmbar || !z.da;
    k.zustand.hidden = z.da && z.bekannt; k.zustand.textContent = this._zustandText(z);
    if (!k.regler.zieht && !(Date.now() < k.regler.warteBis)) k.regler.setzen(z.an ? z.prozent : 0, z.an && z.prozent ? null : T("Helligkeit –"));
  }
  _zeilenAktualisieren() {
    const s = this._speicher, uhren = this._uhren();
    const stand = JSON.stringify([s && s.fehler, !!(s && s.liste), uhren, uhren.map((u) => this._uhrzeit(u.timeslots[0].start))]);
    if (stand === this._zeilenStand) return;                       // nichts Neues → Zeilen nicht unter dem Finger austauschen
    this._zeilenStand = stand;
    const teile = [];
    if (s && s.fehler) teile.push(el("div", { className: "meldung", textContent: T("Zeitschaltuhren nicht erreichbar: ") + s.fehler }));
    else if (!s || !s.liste) teile.push(el("div", { className: "leer klein", textContent: T("Wird geladen …") }));
    else if (!uhren.length) teile.push(el("div", { className: "leer klein", textContent: T("Noch keine Zeitschaltuhr angelegt.") }));
    for (const u of uhren) {
      const phasen = this._phasen(u), start = u.timeslots[0].start || "", texte = this._aktionTexte(u);
      const zeit = this._uhrzeit(start) || (/sun/.test(start) ? "☀" : "–"), bis = phasen && phasen[1] && (this._uhrzeit(phasen[1].start) || "☀");
      const an = el("button", { className: "schalter", type: "button", role: "switch", "aria-checked": String(!!u.enabled), "aria-label": T(bis ? "{0} bis {1} {2} aktiv" : "{0} {2} aktiv", zeit, bis, texte.join(", ")) }, el("i"));
      an.addEventListener("click", async () => {
        an.disabled = true;
        await this._dienst(u.enabled ? "turn_off" : "turn_on", {}, u.entity_id);
        an.disabled = false; if (this._speicher) this._speicher.spaeter();
      });
      teile.push(el("div", { className: "zeile" + (u.enabled ? "" : " pause") },
        el("button", { className: "auf", type: "button", onclick: () => phasen ? this._formZeigen(u)
          : this._melden(T("Dieser Zeitplan enthält mehr, als hier einstellbar ist. Bitte in der Scheduler-Karte ändern.")) },
          el("strong", {}, zeit, bis ? el("span", { textContent: bis }) : null), el("div", {}, ...texte.map((x) => el("div", { textContent: x })), ...this._sonnenZeilen(phasen || [{ start }]), el("div", { className: "klein", textContent: tageText(u.weekdays) + (u.enabled ? "" : " · " + T("pausiert")) }))),
        an));
    }
    this._zeilenEl.replaceChildren(...teile);
  }

  /* ---------- Pop-up: anlegen und ändern ---------- */
  _formZeigen(u) {
    const schaltzeiten = u ? this._phasen(u) : [];
    if (!schaltzeiten) return this._melden(T("Diese Zeitschaltuhr lässt sich gerade nicht ändern, weil das Gerät nicht alle Angaben meldet."));   // z. B. Gerät inzwischen ausgefallen
    const [p1, p2] = schaltzeiten;
    const f = this._form = { id: u && u.schedule_id, tage: u ? tageListe(u.weekdays) : [...ALLE] };
    const zeit = this._zeitwahl(p1 ? p1.start : naechsteStunde((this._hass.config || {}).time_zone), T("Uhrzeit"), () => zeigen());
    const beginn = this._wahl(p1, "an", () => zeigen());
    // Zeitbereich: zugeklappt = eine Schaltzeit wie immer, aufgeklappt = zweite Schaltzeit mit eigener Aktion
    let offen = !!p2, bis = null, danach = null, bisSelbst = !!p2, danachSelbst = !!p2;
    const satz = el("div", { className: "klein satz" }), pfeil = el("span", { "aria-hidden": "true" });
    const bereichKnopf = el("button", { className: "klappe", type: "button", onclick: () => {
      offen = !offen; bereichBauen(); zeigen();
      if (offen) bereich.scrollIntoView({ block: "nearest" });
    } }, el("span", { textContent: T("Zeitbereich") }), pfeil);
    const inhaltEl = el("div"), bereich = el("div", { className: "bereich" }, bereichKnopf, inhaltEl);
    const bereichBauen = () => {
      if (offen && !bis) {
        bis = this._zeitwahl(p2 ? p2.start : "", T("Bis"), () => { bisSelbst = true; zeigen(); });
        danach = this._wahl(p2, "aus", () => { danachSelbst = true; zeigen(); });
      }
      inhaltEl.replaceChildren(...(offen ? [el("div", { className: "feld", textContent: T("Bis") }), ...bis.teile, el("div", { className: "feld", textContent: T("Danach") }), ...danach.teile, satz] : []));
    };
    const tage = TAGE.map(([wert, text]) => { const b = el("button", { className: "tag", type: "button", textContent: T(text), onclick: () => { f.tage = ALLE.filter((x) => (x === wert) !== f.tage.includes(x)); zeigen(); } }); b.wert = wert; return b; });
    const kurz = [[T("Täglich"), ALLE], [T("Mo–Fr"), WERKTAGE], [T("Sa, So"), WOCHENENDE]]
      .map(([text, l]) => el("button", { className: "knopf", type: "button", textContent: text, onclick: () => { f.tage = [...l]; zeigen(); } }));
    const zeigen = () => {
      this._melden("");                                            // nach jeder Änderung ist die alte Meldung überholt
      tage.forEach((b) => b.setAttribute("aria-pressed", f.tage.includes(b.wert)));
      bereich.classList.toggle("offen", offen); bereichKnopf.setAttribute("aria-expanded", offen); pfeil.textContent = offen ? "▲" : bis ? T("ohne Ende ▼") : "▼";
      if (!offen) return;
      const von = zeit.wert(), s = sonne(von);
      if (!bisSelbst && von) bis.setzen(!s ? uhrText((minuten(von) + 60) % 1440) : s.art === "sunset" && s.versatz <= 60 ? "23:00" : sonnenZeit(s.art, Math.min(VERSATZ_MAX, s.versatz + 60)));
      if (!danachSelbst) danach.setzen(beginn.aktion() === "aus" || (this._markise && beginn.aktion() === "prozent") ? "an" : "aus");   // Vorgabe: das Gegenteil; Markise fährt wieder ein
      const ende = bis.wert(), text = von && ende ? `${zeitSatz(von)} ${klein1(this._phaseText(beginn.phase()))}, ${zeitSatz(ende)}${this._lage(von, ende).nacht ? T(" am nächsten Tag") : ""} ${klein1(this._phaseText(danach.phase()))}.` : "";
      const gleichesTun = text && JSON.stringify(beginn.phase()) === JSON.stringify(danach.phase()) ? T(" Beginn und Ende tun dasselbe.") : "";
      satz.textContent = text && text[0].toUpperCase() + text.slice(1) + gleichesTun;
    };
    bereichBauen();
    const speichern = el("button", { className: "knopf haupt", type: "button", style: "margin-top:24px", textContent: T("Speichern") });
    const weg = u ? el("button", { className: "knopf weg", type: "button", textContent: T("Löschen") }) : null;
    const absenden = async (pfad, daten) => {
      this._melden(""); speichern.disabled = true; if (weg) weg.disabled = true;
      try {
        if (f.id && this._speicher) {                              // inzwischen anderswo gelöscht oder geändert? Der Scheduler meldet das nicht
          await this._speicher.laden();
          if (this._speicher.fehler) throw new Error(this._speicher.fehler);
          const jetzt = this._speicher.liste.find((s) => s.schedule_id === f.id);
          if (!jetzt) throw new Error(T("Diese Zeitschaltuhr wurde inzwischen gelöscht."));
          if (inhalt(jetzt) !== inhalt(u)) throw new Error(T("Diese Zeitschaltuhr wurde inzwischen an anderer Stelle geändert. Bitte neu öffnen."));
        }
        await this._hass.callApi("POST", "scheduler/" + pfad, daten);
        if (this._speicher) { await this._speicher.laden(); this._speicher.spaeter(); }
        if (this._form === f) this._listeZeigen();
      } catch (e) {
        if (this._form === f) { this._melden(T("Nicht gespeichert: ") + fehlerText(e)); speichern.disabled = false; if (weg) weg.disabled = false; }
      }
    };
    speichern.addEventListener("click", () => {
      const von = zeit.wert(), ende = offen ? bis.wert() : "";
      if (!von) return this._melden(T("Bitte eine Uhrzeit wählen."));
      if (!f.tage.length) return this._melden(T("Bitte mindestens einen Wochentag wählen."));
      if (offen && !ende) return this._melden(T("Bitte bei „Bis“ eine Uhrzeit wählen."));
      const phasen = this._szene ? [{ z: von, a: this._skriptAktion() }]
        : [{ z: von, ...beginn.phase() }, ...(offen ? [{ z: ende, ...danach.phase() }] : [])];
      const timeslots = [];
      phasen.forEach((p) => { const s = p.b && sonne(p.z); if (s) p.z = sonnenZeit(s.art, sicher(s.echt, true)); });
      for (const { z, a, b } of phasen) {
        if (sonne(z)) {
          if (this._sonneRoh(sonne(z).art) === null) return this._melden(T("Home Assistant meldet gerade keinen Sonnenstand (sun.sun)."));
          if (this._jahreszeiten(z).some((m) => m < 0 || m > 1439 - (b ? LAMELLEN_NACH_MIN : 0))) return this._melden(T("{0} läge im Laufe des Jahres nicht mehr am selben Tag. Bitte weniger Minuten wählen.", SONNE[sonne(z).art].wort + versatzText(sonne(z).versatz)));
        }
        timeslots.push({ start: z, actions: [a] });
        if (!b) continue;
        const start = plusMinuten(z, LAMELLEN_NACH_MIN);
        if (!start) return this._melden(T("Bitte eine Uhrzeit bis 23:57 wählen, die Lamellen folgen 2 Minuten später."));
        timeslots.push({ start, actions: [b] });
      }
      if (offen) {
        const { nacht, kurz: dauer, lang } = this._lage(phasen[0].z, phasen[1].z), spiel = sonne(von) || sonne(ende) ? SPIEL_MIN : 0;
        const brauchen = (p) => ABSTAND_MIN + (p.b ? LAMELLEN_NACH_MIN : 0) + spiel;
        if (von === ende) return this._melden(spiel ? T("„Bis“ muss ein anderer Zeitpunkt sein als der Beginn.") : T("„Bis“ muss eine andere Uhrzeit sein als der Beginn."));
        if (nacht === null) return this._melden(T("Die Sonnenzeiten verschieben sich im Laufe des Jahres. Das Ende läge dann manchmal vor dem Beginn, und nach dem Beginn käme kein Ende mehr. Bitte andere Zeiten wählen."));
        if (nacht && f.tage.length < 7) return this._melden(T("Über Mitternacht geht der Zeitbereich nur mit „Täglich“."));
        if (dauer < brauchen(phasen[0])) return this._melden(T(spiel ? "Der Zeitbereich muss das ganze Jahr über mindestens {0} Minuten lang sein." : "Der Zeitbereich muss mindestens {0} Minuten lang sein.", brauchen(phasen[0])));
        if (1440 - lang < brauchen(phasen[1])) return this._melden(T("Zwischen Ende und nächstem Beginn müssen mindestens {0} Minuten liegen.", brauchen(phasen[1])));
      }
      const daten = { weekdays: f.tage.length === 7 ? ["daily"] : f.tage, repeat_type: "repeat", timeslots };
      absenden(f.id ? "edit" : "add", f.id ? { ...daten, schedule_id: f.id } : { ...daten, name: this._neuerName() });
    });
    if (weg) weg.addEventListener("click", () => {
      if (!weg.classList.contains("sicher")) { weg.classList.add("sicher"); weg.textContent = T("Wirklich löschen?"); return; }
      absenden("remove", { schedule_id: f.id });
    });
    this._innen.replaceChildren(...this._kopf(u ? T("Zeitschaltuhr ändern") : T("Neue Zeitschaltuhr")),
      el("div", { className: "klein", textContent: this._titel }),
      el("div", { className: "feld", textContent: T("Zeitpunkt") }), ...zeit.teile,
      ...(this._szene ? [] : [el("div", { className: "feld", textContent: T("Aktion") }), ...beginn.teile, bereich]),
      el("div", { className: "feld", textContent: T("Wochentage") }), el("div", { className: "tage" }, ...tage), el("div", { className: "reihe kurz" }, ...kurz),
      ...[this._config.frage ? T("Die Zeitschaltuhr startet ohne Rückfrage: {0}.", this._titel) : null, this._config.hinweis].filter(Boolean).map((h) => el("div", { className: "leer klein hinweis", style: "margin:18px 0 0", textContent: h })),
      speichern, el("div", { className: "reihe", style: "margin-top:10px" },
        el("button", { className: "knopf", type: "button", textContent: T("Abbrechen"), onclick: () => this._listeZeigen() }), weg));
    this._innen.scrollTop = 0;
    zeigen();
  }
  // Zeitpunkt einer Schaltzeit im Formular: Uhrzeit oder Sonnenauf-/-untergang ± Minuten; wert = Schreibweise des Schedulers, "" = keine Uhrzeit gewählt
  _zeitwahl(start, name, geaendert) {
    let art = "uhr", versatz = 0, warten = null, gehalten = false;
    const uhr = el("input", { type: "time", required: true, "aria-label": name });
    ["input", "change"].forEach((t) => uhr.addEventListener(t, geaendert));
    const knoepfe = [["uhr", T("Uhrzeit")], ["sunrise", SONNE.sunrise.knopf], ["sunset", SONNE.sunset.knopf]].map(([wert, text]) => {
      const k = el("button", { className: "knopf", type: "button", onclick: () => { if (art !== wert) { fertig(); if (wert === "uhr" && !uhr.value) uhr.value = this._uhrzeit(sonnenZeit(art, sicher(versatz))); art = wert; zeigen(); geaendert(); } } }, wert === "uhr" ? null : el("ha-icon", { icon: SONNE[wert].icon }), text);
      k.wert = wert; return k;
    });
    const stellen = (v) => { versatz = Math.min(VERSATZ_MAX, Math.max(-VERSATZ_MAX, v)); zeigen(); geaendert(); };
    const schritt = (r) => { fertig(); stellen(r > 0 ? Math.floor(versatz / 5) * 5 + 5 : Math.ceil(versatz / 5) * 5 - 5); };
    const taste = (text, label, r) => {                            // tippen = 5 Minuten, halten = läuft weiter
      const k = el("button", { className: "knopf", type: "button", textContent: text, "aria-label": label, onclick: () => { if (!gehalten) schritt(r); gehalten = false; } });
      const ende = () => clearTimeout(warten), lauf = () => { if (!k.isConnected) return; gehalten = true; schritt(r); warten = setTimeout(lauf, 130); };
      k.addEventListener("pointerdown", () => { fertig(); ende(); gehalten = false; warten = setTimeout(lauf, HALTEN_MS); });
      ["pointerup", "pointercancel", "pointerleave"].forEach((t) => k.addEventListener(t, ende));
      k.addEventListener("contextmenu", (e) => e.preventDefault());
      return k;
    };
    const eingabe = el("input", { type: "number", min: -VERSATZ_MAX, max: VERSATZ_MAX, step: 1, hidden: true, "aria-label": T("Minuten, mit Minus für vorher") });
    const fertig = () => { if (eingabe.hidden) return; eingabe.hidden = true; anzeige.hidden = false; const v = Math.round(Number(eingabe.value)); if (eingabe.value !== "" && !isNaN(v)) stellen(v); };
    eingabe.addEventListener("blur", fertig);
    eingabe.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); fertig(); } });
    const anzeige = el("button", { className: "knopf", type: "button", onclick: () => { eingabe.value = versatz || ""; anzeige.hidden = true; eingabe.hidden = false; eingabe.focus(); eingabe.select(); } });
    const reihe = el("div", { className: "reihe versatz" }, taste("−", T("5 Minuten früher"), -1), anzeige, eingabe, taste("+", T("5 Minuten später"), 1));
    const heute = el("div", { className: "klein heute" });
    const wert = () => (art !== "uhr" ? sonnenZeit(art, sicher(versatz)) : /^\d\d:\d\d/.test(uhr.value) ? uhr.value.slice(0, 5) + ":00" : "");
    const zeigen = () => {
      const s = art !== "uhr";
      knoepfe.forEach((k) => { k.classList.toggle("gewaehlt", k.wert === art); k.setAttribute("aria-pressed", k.wert === art); });
      uhr.hidden = s; reihe.hidden = heute.hidden = !s;
      if (!s) return;
      const jetzt = this._uhrzeit(wert());
      anzeige.textContent = SONNE[art].knopf + versatzText(versatz); anzeige.setAttribute("aria-label", T("{0}, Minuten eingeben", SONNE[art].wort + versatzText(versatz)));
      heute.textContent = jetzt ? T("Zurzeit um {0}", jetzt) : T("Home Assistant meldet gerade keinen Sonnenstand.");
    };
    const setzen = (z) => { const s = sonne(z); if (s) { art = s.art; versatz = s.versatz; } else { art = "uhr"; uhr.value = z.slice(0, 5); } zeigen(); };
    setzen(start);
    return { teile: [el("div", { className: "reihe zeitpunkt" }, ...knoepfe), uhr, reihe, heute], wert: () => { fertig(); return wert(); }, setzen };
  }
  // Aktion einer Schaltzeit im Formular: Knöpfe und Regler; phase = vorhandene Schaltzeit oder leer
  _wahl(phase, vorgabe, geaendert) {
    const { a, b } = phase || {}, t = this._texte, sagt = (d) => !!a && a.service.endsWith(d), hell = a && a.service_data && a.service_data.brightness;
    let aktion = !a ? vorgabe : sagt("turn_off") || sagt("close_cover") ? "aus" : sagt("set_cover_position") || hell ? "prozent" : "an";
    // erst nach dem Antippen melden, sonst rückt der Inhalt unter dem Finger weg und der Tipp trifft einen Wochentag
    const spaeter = () => setTimeout(geaendert, 100);
    const regler = this._cover ? this._regler(this._markise ? T("Ausgefahren") : T("Höhe"), spaeter, this._hoeheOptionen()) : this._regler(T("Helligkeit"), spaeter);
    const lamellen = this._cover && this._hatLamellen ? this._regler(T("Lamellen"), spaeter, this._lamellenOptionen()) : null;
    if (lamellen) lamellen.setzen(b ? b.service_data.tilt_position : 50);
    if (this._cover) { const p = sagt("set_cover_position") ? a.service_data.position : 50; regler.setzen(this._markise ? 100 - p : p); }
    else regler.setzen(hell ? zuProzent(hell) : 50);
    const geht = { an: this._kannUhr(1) || aktion === "an" && !!a, aus: this._kannUhr(2) || aktion === "aus" && !!a };   // eine vorhandene Uhr behält ihre Aktion
    const knoepfe = [...[["an", t === TEXTE.normal ? t.knopfAn : t.tuAn], ["aus", t === TEXTE.normal ? t.knopfAus : t.tuAus]].filter(([w]) => geht[w]), ...(this._dimmbar ? [["prozent", T("Prozent")]] : this._hatHoehe ? [["prozent", T("Position")]] : [])]
      .map(([wert, text]) => { const k = el("button", { className: "knopf", type: "button", textContent: text, onclick: () => { setzen(wert); geaendert(); } }); k.wert = wert; return k; });
    const setzen = (wert) => {
      if (!knoepfe.some((k) => k.wert === wert)) wert = knoepfe[0].wert;
      aktion = wert;
      knoepfe.forEach((k) => { k.classList.toggle("gewaehlt", k.wert === wert); k.setAttribute("aria-pressed", k.wert === wert); });
      regler.hidden = wert !== "prozent";
      if (lamellen) lamellen.hidden = regler.hidden;
    };
    setzen(aktion);
    const tun = (service, service_data = {}) => ({ service, entity_id: this._config.entity, service_data });
    return {
      teile: [el("div", { className: "reihe" }, ...knoepfe), regler, ...(lamellen ? [lamellen] : [])], setzen, aktion: () => aktion,
      phase: () => {
        if (!this._cover) return { a: tun(`${this._config.entity.split(".")[0]}.${aktion === "aus" ? "turn_off" : "turn_on"}`, aktion === "prozent" ? { brightness: zuHelligkeit(regler.wert()) } : {}), b: null };
        if (aktion !== "prozent") return { a: tun(aktion === "an" ? "cover.open_cover" : "cover.close_cover"), b: null };
        return { a: tun("cover.set_cover_position", { position: this._markise ? 100 - regler.wert() : regler.wert() }), b: lamellen ? tun("cover.set_cover_tilt_position", { tilt_position: lamellen.wert() }) : null };
      },
    };
  }
}

/* ---------- Übersicht: alle Zeitschaltuhren, auch solche, deren Kachel gelöscht wurde ----------
 * type: custom:scheduler-tile-overview
 * ohne_dashboards: [ … ]   optional: Adressen von Dashboards, deren Karten nicht zählen (z. B. ein Test-Dashboard); das Standard-Dashboard heißt lovelace
 */
class ZeitschaltUebersicht extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this._neu = () => { if (this._karten && this._karten.fehler) this._suchen(); this._zeigen(); }; }
  setConfig(config) { this._config = config || {}; this._karten = null; if (this._hass) this._suchen(); }
  static getStubConfig() { return {}; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  set hass(hass) {
    const alt = this._hass;
    this._hass = hass;
    if (!this._liste) {
      this._liste = el("div", { className: "liste" });
      this.shadowRoot.append(el("style", { textContent: STIL + STIL_UEBERSICHT }), this._liste);
    }
    this._anmelden();
    if (spracheAus(hass) !== this._spr) { this._spr = sprache; this._stand = null; }
    if (!alt || !this._stand || alt.states["sun.sun"] !== hass.states["sun.sun"] || this._tot() !== this._totStand) this._zeigen();
  }
  _tot() { return ((this._speicher && this._speicher.liste) || []).filter((u) => !this._hass.states[u.entity_id]).map((u) => u.schedule_id).join(); }   // Uhr ohne Entität: im Scheduler umbenannt, schaltet erst nach einem Neustart wieder
  connectedCallback() { if (this._hass) this._anmelden(); }
  disconnectedCallback() { this._loeschen = null; this._meldung = ""; if (this._speicher) { this._speicher.hoerer.delete(this._neu); this._speicher = null; } }
  _anmelden() {
    if (!this.isConnected) return;
    const s = Speicher.fuer(this._hass);
    if (s === this._speicher) return;
    if (this._speicher) this._speicher.hoerer.delete(this._neu);
    this._speicher = s; s.hoerer.add(this._neu);
    this._suchen(); this._zeigen();                                // bei jedem Öffnen der Seite neu, die Dashboards können sich geändert haben
  }
  // Auf welchen Dashboards steht für welches Gerät eine Kachel? Scheduler-Karten zählen getrennt.
  async _suchen() {
    const lauf = this._lauf = (this._lauf || 0) + 1, senden = (m) => this._hass.connection.sendMessagePromise(m);
    const k = { kacheln: [], andere: [], unlesbar: [], fehler: null };
    try {
      const ohne = [].concat(this._config.ohne_dashboards || []), alle = [{ url_path: null, title: "Standard" }, ...await senden({ type: "lovelace/dashboards/list" })];
      await Promise.all(alle.filter((d) => !ohne.includes(d.url_path || "lovelace")).map(async (d) => {
        try { this._sammeln(await senden({ type: "lovelace/config", url_path: d.url_path, force: false }), k); }
        catch (e) { if (!e || typeof e.code !== "string") throw e;       // Verbindung weg: nichts behaupten, später neu suchen
          if (e.code !== "config_not_found") k.unlesbar.push(d.title || d.url_path); }                  // nicht gefunden = automatisch erzeugtes Dashboard ohne eigene Karten
      }));
    } catch (e) { k.fehler = fehlerText(e); }
    if (lauf !== this._lauf) return;
    this._karten = k; this._zeigen();
  }
  _sammeln(o, k) {
    if (!o || typeof o !== "object") return;
    if (o.type === "custom:scheduler-tile-card" && o.entity) k.kacheln.push(o);
    if (o.type === "custom:scheduler-card") k.andere.push(o);
    Object.values(o).forEach((v) => this._sammeln(v, k));
  }
  _einordnen(u) {
    const aktionen = u.timeslots.flatMap((t) => t.actions), ziele = [...new Set(aktionen.flatMap((a) => (a.entity_id ? [].concat(a.entity_id) : [a.service])))];
    const kachel = this._karten.kacheln.find((k) => aktionen.some((a) => gehoertZu(a, k.entity, k.daten)));
    const fehlt = ziele.filter((z) => (aktionen.some((a) => [].concat(a.entity_id || []).includes(z)) || (z.startsWith("script.") && !((this._hass.services || {}).script || {})[z.slice(7)])) && !this._hass.states[z]);
    const andere = ziele.some((z) => this._karten.andere.some((k) => zeigtKarte(k, z)));
    return { u, ziele, kachel, fehlt, gruppe: this._karten.fehler ? "offen" : kachel ? "mit" : andere ? "andere" : "ohne" };
  }
  _angaben({ u, ziele, kachel, gruppe }) {                         // Name, Uhrzeiten und Aktion einer Uhr, möglichst mit den Worten der Kachel
    const a = u.timeslots[0].actions[0], id = ziele[0], st = this._hass.states[id], h = new ZeitschaltKachel();
    h._hass = this._hass;
    let phasen = null, texte;
    if (gruppe !== "andere" && ziele.length === 1 && BEREICHE.includes(id.split(".")[0])) {
      h._gebaut = true; h._aktualisieren = () => {};               // nur zum Rechnen, wird nie angezeigt
      h._config = kachel || { entity: id, ...(a.service === id ? { daten: a.service_data } : a.service === "script.turn_on" ? { daten: (a.service_data || {}).variables } : {}) };
      h._cover = id.startsWith("cover."); h._szene = id.startsWith("script.");
      phasen = h._phasen(u);
    }
    const zeit = (z) => h._uhrzeit(z) || "–";
    let zeiten = (phasen ? phasen.map((p) => p.start) : u.timeslots.map((t) => t.start)).map(zeit);
    if (phasen) {
      texte = h._aktionTexte(u);
      const werte = h._szene && !kachel ? Object.values(h._config.daten || {}).filter((v) => typeof v !== "object") : [];
      if (werte.length) texte.push(werte.join(", "));               // ohne Kachel fehlt deren Name: „haus, aus“ zeigt, welcher Knopf es war
    } else {
      const wort = { brightness: (v) => T("auf {0} %", zuProzent(v)), position: (v) => T("Position {0} %", v), tilt_position: (v) => T("Lamellen {0} %", v), temperature: (v) => `${v} ${((this._hass.config || {}).unit_system || {}).temperature || "°C"}` };
      const tun = ({ actions }) => actions.length > 1 ? T("{0} + {1} weitere", eins(actions[0]), actions.length - 1) : eins(actions[0]);
      const eins = (x) => { const w = Object.entries(x.service_data || {}), d = x.service.split(".")[1]; return w.length ? w.map(([n, v]) => (typeof v === "object" ? "…" : wort[n] ? wort[n](v) : v)).join(", ") : { turn_on: T("Einschalten"), turn_off: T("Ausschalten"), open_cover: T("Öffnen"), close_cover: T("Schließen") }[d] || (x.service.startsWith("script.") ? T("Starten") : d); };
      texte = zeiten.length === 1 ? [tun(u.timeslots[0])] : u.timeslots.map((t, i) => `${zeiten[i]}: ${tun(t)}`);
      if (zeiten.length > 2) zeiten = [T("{0} Zeiten", zeiten.length)];
    }
    const geraet = (kachel && h._szene && kachel.titel) || (st && st.attributes.friendly_name) || (kachel && kachel.name) || id;
    return { name: gruppe === "andere" && u.name ? u.name : ziele.length > 1 ? T("{0} und {1} weitere", geraet, ziele.length - 1) : geraet, zeiten, texte, sonne: h._sonnenZeilen(phasen || (u.timeslots.length === 1 ? u.timeslots : [])) };
  }
  _zeigen() {
    if (!this._liste || !this._speicher) return;
    const s = this._speicher, k = this._karten, teile = [];
    const fertig = s.liste && k, zeilen = fertig ? s.liste.map((u) => this._einordnen(u)).map((e) => ({ ...e, ...this._angaben(e) })) : [];
    zeilen.sort((a, b) => a.name.localeCompare(b.name, "de") || a.zeiten[0].localeCompare(b.zeiten[0]));
    const stand = JSON.stringify([s.fehler, !!s.liste, k, this._loeschen, this._meldung, this._tot(), zeilen.map((z) => [z.u, z.gruppe, z.name, z.zeiten, z.texte, z.fehlt])]);
    if (stand === this._stand) return;                             // nichts Neues → Zeilen nicht unter dem Finger austauschen
    this._stand = stand; this._totStand = this._tot();
    teile.push(el("div", { className: "titel" }, el("span", { textContent: T("Alle Zeitschaltuhren") }), el("span", { className: "klein", textContent: fertig ? String(zeilen.length) : "" })));
    if (this._meldung) teile.push(el("div", { className: "meldung", role: "alert", textContent: this._meldung }));
    if (s.fehler) teile.push(el("div", { className: "meldung", textContent: T("Zeitschaltuhren nicht erreichbar: ") + s.fehler }));
    else if (!fertig) teile.push(el("div", { className: "leer klein", textContent: T("Wird geladen …") }));
    if (fertig) {
      if (k.fehler) teile.push(el("div", { className: "meldung", textContent: T("Die Dashboards lassen sich nicht lesen. Ob eine Kachel fehlt, ist deshalb unbekannt. ") + k.fehler }));
      if (k.unlesbar.length) teile.push(el("div", { className: "meldung", textContent: T("Nicht lesbar: {0}. Eine Uhr unter „Ohne Kachel“ kann dort noch eine Kachel haben.", k.unlesbar.join(", ")) }));
      if (!k.fehler && !zeilen.some((z) => z.gruppe === "ohne")) teile.push(el("div", { className: "leer klein", textContent: T("Keine Zeitschaltuhr ohne Kachel gefunden.") }));
      for (const [gruppe, titel] of [["ohne", T("⚠ Ohne Kachel")], ["mit", T("Mit Kachel")], ["andere", T("Andere Zeitpläne")], ["offen", T("Zeitschaltuhren")]]) {
        const l = zeilen.filter((z) => z.gruppe === gruppe);
        if (l.length) teile.push(el("h3", { textContent: titel }), ...l.map((z) => this._zeile(z)));
      }
    }
    this._liste.replaceChildren(...teile);
  }
  _zeile({ u, gruppe, fehlt, name, zeiten, texte, sonne: sonnenZeilen }) {
    const an = el("button", { className: "schalter", type: "button", role: "switch", "aria-checked": String(!!u.enabled), "aria-label": T("{0}, {1} aktiv", name, zeiten.join(T(" bis "))) }, el("i"));
    an.addEventListener("click", async () => {
      an.disabled = true;
      try { await this._hass.callService("switch", u.enabled ? "turn_off" : "turn_on", { entity_id: u.entity_id }); this._melden(""); } catch (e) { this._melden(T("Nicht geschaltet: ") + fehlerText(e)); }
      an.disabled = false; if (this._speicher) this._speicher.spaeter();
    });
    const tot = !this._hass.states[u.entity_id]; an.disabled = tot;
    const darf = gruppe === "ohne" || gruppe === "mit";             // andere Zeitpläne werden in ihrer Scheduler-Karte gelöscht
    const weg = darf ? el("button", { className: "tonne", type: "button", "aria-label": T("{0}, {1} löschen", name, zeiten[0]), onclick: () => { this._loeschen = u.schedule_id; this._zeigen(); } }, el("ha-icon", { icon: "mdi:delete-outline" })) : null;
    const zeile = el("div", { className: "zeile" + (u.enabled ? "" : " pause") }, el("div", { className: "auf" + (zeiten[0].length > 5 ? " viele" : "") }, el("strong", {}, ...zeiten.map((z) => el("span", { textContent: z }))),
      el("div", {}, el("div", { className: "geraet", textContent: name }), ...texte.map((x) => el("div", { textContent: x })), ...sonnenZeilen,
        fehlt.length ? el("div", { className: "klein fehlt", textContent: T("Gerät gibt es nicht mehr") }) : null,
        tot ? el("div", { className: "klein fehlt", textContent: T("Schaltet erst nach einem Neustart von Home Assistant wieder") }) : null,
        el("div", { className: "klein", textContent: tageText(u.weekdays) + (u.enabled ? "" : " · " + T("pausiert")) }))), an, weg);
    if (!darf || this._loeschen !== u.schedule_id) return zeile;
    const ja = el("button", { className: "knopf sicher", type: "button", textContent: T("Wirklich löschen"), onclick: () => { ja.disabled = true; this._entfernen(u); } });
    return el("div", {}, zeile, el("div", { className: "reihe frage" }, el("button", { className: "knopf", type: "button", textContent: T("Abbrechen"), onclick: () => { this._loeschen = null; this._zeigen(); } }), ja));
  }
  _melden(text) { this._meldung = text; this._zeigen(); }
  async _entfernen(u) {
    const s = this._speicher;
    try {
      await s.laden();                                             // inzwischen anderswo gelöscht oder geändert? Der Scheduler meldet das nicht
      if (s.fehler) throw new Error(s.fehler);
      const jetzt = s.liste.find((x) => x.schedule_id === u.schedule_id);
      if (jetzt && inhalt(jetzt) !== inhalt(u)) throw new Error(T("Diese Zeitschaltuhr wurde inzwischen an anderer Stelle geändert. Bitte noch einmal ansehen."));
      if (jetzt) await this._hass.callApi("POST", "scheduler/remove", { schedule_id: u.schedule_id });
      this._meldung = "";
    } catch (e) { this._meldung = T("Nicht gelöscht: ") + fehlerText(e); }
    this._loeschen = null;
    await s.laden(); s.spaeter(); this._zeigen();
  }
}

if (!customElements.get("scheduler-tile-card")) {
  customElements.define("scheduler-tile-overview", ZeitschaltUebersicht);
  customElements.define("scheduler-tile-card", ZeitschaltKachel);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "scheduler-tile-card", name: "Scheduler Tile Card", get description() { return T("Schalten, dimmen, Rollläden fahren, Szenen starten und Zeitschaltuhren direkt am Gerät"); } },
    { type: "scheduler-tile-overview", get name() { return T("Zeitschaltuhren-Übersicht"); }, get description() { return T("Alle Zeitschaltuhren, auch solche ohne Kachel"); } });
  console.info(`scheduler-tile-card ${VERSION}`);
}
