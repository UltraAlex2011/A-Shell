// Field on the right: month calendar like "cal", week starting Monday, on the left the
// calendar week, today highlighted. The columns fill the whole width.
import QtQuick

Frame {
    id: panel
    title: "cal"
    info: today.toLocaleDateString(Qt.locale("de_DE"), "MMMM yyyy")

    property date today: new Date()
    // um Mitternacht weiterschalten
    Timer {
        interval: 60000
        running: true
        repeat: true
        onTriggered: { const d = new Date(); if (d.getDate() !== panel.today.getDate()) panel.today = d; }
    }

    function isoWeek(d) {
        const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        const day = t.getUTCDay() || 7;
        t.setUTCDate(t.getUTCDate() + 4 - day);
        const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
        return Math.ceil(((t - y0) / 86400000 + 1) / 7);
    }

    // weeks as lists of days (0 = empty)
    readonly property var weeks: {
        const y = today.getFullYear(), m = today.getMonth();
        const lead = (new Date(y, m, 1).getDay() + 6) % 7;
        const days = new Date(y, m + 1, 0).getDate();
        const out = [];
        let w = [];
        for (let i = 0; i < lead; i++) w.push(0);
        for (let d = 1; d <= days; d++) {
            w.push(d);
            if (w.length === 7) { out.push(w); w = []; }
        }
        if (w.length) { while (w.length < 7) w.push(0); out.push(w); }
        return out;
    }

    readonly property real kwW: 3 * b.cw
    readonly property real cell: (width - 2 * pad - kwW) / 7

    Column {
        x: panel.pad
        y: Math.round((panel.height - (panel.weeks.length + 1) * panel.b.lh) / 2)
        width: panel.width - 2 * panel.pad

        Row {
            Mono { b: panel.b; width: panel.kwW; color: panel.b.faint; text: "KW" }
            Repeater {
                model: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]
                Mono {
                    required property string modelData
                    required property int index
                    b: panel.b
                    width: panel.cell
                    horizontalAlignment: Text.AlignHCenter
                    bold: true
                    color: index >= 5 ? panel.b.dim : panel.b.ink
                    text: modelData
                }
            }
        }
        Repeater {
            model: panel.weeks
            Row {
                id: week
                required property var modelData
                readonly property int firstDay: modelData.find(d => d > 0)
                Mono {
                    b: panel.b
                    width: panel.kwW
                    color: panel.b.faint
                    text: panel.isoWeek(new Date(panel.today.getFullYear(), panel.today.getMonth(), week.firstDay))
                }
                Repeater {
                    model: week.modelData
                    Item {
                        id: day
                        required property int modelData
                        required property int index
                        readonly property bool isToday: modelData === panel.today.getDate()
                        width: panel.cell
                        height: panel.b.lh
                        Rectangle {
                            visible: day.isToday
                            anchors.centerIn: parent
                            width: Math.round(3.2 * panel.b.cw)
                            height: Math.round(panel.b.lh * 0.92)
                            radius: 5
                            antialiasing: true
                            color: panel.b.ink
                        }
                        Mono {
                            b: panel.b
                            width: parent.width
                            horizontalAlignment: Text.AlignHCenter
                            bold: day.isToday
                            color: day.isToday ? panel.b.inkText : day.index >= 5 ? panel.b.dim : panel.b.text
                            text: day.modelData > 0 ? day.modelData : ""
                        }
                    }
                }
            }
        }
    }
}
