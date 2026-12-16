// Field at the bottom right: weather for the place from exhibit.json ("city"), from
// open-meteo.com (without a key). The last good state is in
// exhibit-wetter.json and is shown when there is no network.
import Quickshell.Io
import QtQuick

Frame {
    id: panel

    readonly property string city: b.cfg.city
    property var weather: null         // { city, at, current, daily }
    property string error: ""
    readonly property int maxAgeMs: 15 * 60 * 1000

    FileView {
        id: cache
        path: panel.b.stateDir + "/exhibit-wetter.json"
        printErrors: false             // missing on first start, that is not an error
        onLoaded: {
            try {
                const o = JSON.parse(text());
                if (o && o.city === panel.city) panel.weather = o;
            } catch (e) {}
            panel.refresh();
        }
        onLoadFailed: panel.refresh()
    }
    onCityChanged: { weather = null; error = ""; refresh(); }

    Timer {
        interval: panel.maxAgeMs
        running: true
        repeat: true
        onTriggered: panel.refresh()
    }

    function get(url, done) {
        const x = new XMLHttpRequest();
        x.onreadystatechange = () => {
            if (x.readyState !== XMLHttpRequest.DONE) return;
            if (x.status !== 200) { done(null); return; }
            try { done(JSON.parse(x.responseText)); } catch (e) { done(null); }
        };
        x.open("GET", url);
        x.send();
    }
    function refresh() {
        if (!city) return;
        if (weather && weather.city === city && Date.now() - weather.at < maxAgeMs) return;
        get("https://geocoding-api.open-meteo.com/v1/search?count=1&language=de&name=" + encodeURIComponent(city), geo => {
            const p = geo && geo.results && geo.results[0];
            if (!p) { error = geo ? "Place not found" : "No network right now"; return; }
            get("https://api.open-meteo.com/v1/forecast?latitude=" + p.latitude + "&longitude=" + p.longitude
                + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,uv_index"
                + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
                + "&timezone=auto&forecast_days=7", w => {
                if (!w || !w.current || !w.daily) { error = "No network right now"; return; }
                error = "";
                weather = { city: city, name: p.name, at: Date.now(), current: w.current, daily: w.daily };
                cache.setText(JSON.stringify(weather));
            });
        });
    }

    // WMO weather codes in English
    function describe(code) {
        const t = {
            0: "Klar", 1: "Mostly clear", 2: "Partly cloudy", 3: "Bedeckt", 45: "Nebel", 48: "Raureifnebel",
            51: "Leichter Niesel", 53: "Niesel", 55: "Starker Niesel", 56: "Gefrierender Niesel", 57: "Gefrierender Niesel",
            61: "Leichter Regen", 63: "Regen", 65: "Starker Regen", 66: "Gefrierender Regen", 67: "Gefrierender Regen",
            71: "Leichter Schnee", 73: "Schnee", 75: "Starker Schnee", 77: "Schneegriesel",
            80: "Leichte Schauer", 81: "Schauer", 82: "Heftige Schauer", 85: "Schneeschauer", 86: "Schneeschauer",
            95: "Gewitter", 96: "Thunderstorm with hail", 99: "Thunderstorm with hail"
        };
        return t[code] || "-";
    }
    function compass(deg) {
        const d = ["N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
        return d[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
    }
    function dayName(iso, i) {
        if (i === 0) return "heute";
        return new Date(iso + "T12:00:00").toLocaleDateString(Qt.locale("de_DE"), "ddd").replace(".", "").toLowerCase();
    }

    // Head: current conditions; below it one table row per day that fills the whole width
    readonly property var current: weather ? weather.current : null
    readonly property var days: {
        if (!weather) return [];
        const d = weather.daily;
        const room = Math.floor((height - 2 * pad) / b.lh) - 4 - (error ? 1 : 0);
        const n = Math.max(1, Math.min(d.time.length, room));
        const out = [];
        for (let i = 0; i < n; i++) out.push({
            name: dayName(d.time[i], i), desc: describe(d.weather_code[i]),
            rain: Math.round(d.precipitation_probability_max[i] || 0),
            lo: Math.round(d.temperature_2m_min[i]), hi: Math.round(d.temperature_2m_max[i])
        });
        return out;
    }
    // range of the whole week for the temperature bars
    readonly property real weekLo: days.reduce((a, d) => Math.min(a, d.lo), 99)
    readonly property real weekHi: days.reduce((a, d) => Math.max(a, d.hi), -99)
    readonly property string note: !city ? "No place set – add it at “city” in exhibit.json."
        : !weather ? (error || "Wird geladen …")
        : error ? "As of " + Qt.formatTime(new Date(weather.at), "HH:mm") + ", " + error : ""

    title: "wetter"
    info: weather ? weather.name : city

    readonly property real innerW: width - 2 * pad
    // the description gets room for "Freezing drizzle" (16 characters), the bar the rest
    readonly property real barW: Math.max(4 * b.cw, innerW - 46 * b.cw)

    Column {
        x: panel.pad
        y: panel.pad
        width: panel.innerW

        // ---- now
        Item {
            visible: !!panel.current
            width: parent.width
            height: 2 * panel.b.lh
            Mono {
                b: panel.b
                bold: true
                color: panel.b.ink
                text: panel.current ? Math.round(panel.current.temperature_2m) + "°C  " + panel.describe(panel.current.weather_code) : ""
            }
            Mono {
                b: panel.b
                anchors.right: parent.right
                horizontalAlignment: Text.AlignRight
                color: panel.b.dim
                text: panel.current ? "feels like " + Math.round(panel.current.apparent_temperature) + "°" : ""
            }
            Mono {
                b: panel.b
                y: panel.b.lh
                color: panel.b.dim
                text: panel.current ? "Wind " + Math.round(panel.current.wind_speed_10m) + " km/h " + panel.compass(panel.current.wind_direction_10m) : ""
            }
            Mono {
                b: panel.b
                y: panel.b.lh
                anchors.right: parent.right
                horizontalAlignment: Text.AlignRight
                color: panel.b.dim
                text: panel.current ? "Feuchte " + Math.round(panel.current.relative_humidity_2m) + " %  UV " + Math.round(panel.current.uv_index || 0) : ""
            }
        }
        Item { visible: !!panel.current; width: 1; height: panel.b.lh }

        // ---- Days: name, weather, rain, low ▬▬ high
        Repeater {
            model: panel.days
            Item {
                id: day
                required property var modelData
                required property int index
                width: parent.width
                height: panel.b.lh
                readonly property real span: Math.max(1, panel.weekHi - panel.weekLo)
                Mono {
                    b: panel.b
                    bold: day.index === 0
                    color: day.index === 0 ? panel.b.ink : panel.b.text
                    text: day.modelData.name
                }
                Mono {
                    b: panel.b
                    x: 6 * panel.b.cw
                    width: parent.width - x - panel.barW - 16 * panel.b.cw
                    color: panel.b.text
                    text: day.modelData.desc
                }
                Mono {
                    b: panel.b
                    x: parent.width - panel.barW - 15 * panel.b.cw
                    width: 5 * panel.b.cw
                    horizontalAlignment: Text.AlignRight
                    color: day.modelData.rain >= 50 ? panel.b.text : panel.b.dim
                    text: day.modelData.rain + "%"
                }
                Mono {
                    b: panel.b
                    x: parent.width - panel.barW - 9 * panel.b.cw
                    width: 4 * panel.b.cw
                    horizontalAlignment: Text.AlignRight
                    color: panel.b.dim
                    text: day.modelData.lo + "°"
                }
                // bar over the week's range, the position shows the low and high
                Rectangle {
                    x: parent.width - panel.barW - 4 * panel.b.cw
                    width: panel.barW - panel.b.cw
                    anchors.verticalCenter: parent.verticalCenter
                    height: Math.max(3, Math.round(panel.b.lh * 0.22))
                    radius: height / 2
                    antialiasing: true
                    color: panel.b.ghost
                    Rectangle {
                        x: (day.modelData.lo - panel.weekLo) / day.span * parent.width
                        width: Math.max(parent.height, (day.modelData.hi - day.modelData.lo) / day.span * parent.width)
                        height: parent.height
                        radius: height / 2
                        antialiasing: true
                        gradient: Gradient {
                            orientation: Gradient.Horizontal
                            GradientStop { position: 0; color: panel.b.shade(0.25) }
                            GradientStop { position: 1; color: panel.b.shade(1) }
                        }
                    }
                }
                Mono {
                    b: panel.b
                    anchors.right: parent.right
                    width: 3 * panel.b.cw
                    horizontalAlignment: Text.AlignRight
                    color: panel.b.ink
                    text: day.modelData.hi + "°"
                }
            }
        }
        Mono {
            visible: panel.note !== ""
            b: panel.b
            width: parent.width
            color: panel.b.dim
            wrapMode: Text.WordWrap
            height: implicitHeight
            text: panel.note
        }
    }
}
