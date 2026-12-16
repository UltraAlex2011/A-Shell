import QtQuick
import Quickshell
import Quickshell.Io

// Connection to dateien.py: commands as JSON lines, answers land in the
// callback, events (progress, results, folder changed) in the signal.
Item {
    id: backend

    signal ereignis(var e)

    property int naechste: 1
    property var warten: ({})
    property var schlange: []       // written before the process was running

    readonly property string home: Quickshell.env("HOME")

    function rufen(cmd, args, fertig) {
        const nr = naechste++;
        const b = Object.assign({ id: nr, cmd: cmd }, args || {});
        if (fertig)
            warten[nr] = fertig;
        const zeile = JSON.stringify(b) + "\n";
        if (proc.processId) proc.write(zeile);
        else schlange.push(zeile);
    }

    Process {
        id: proc
        running: true
        stdinEnabled: true
        command: [backend.home + "/.config/quickshell/scripts/py",
                  backend.home + "/.config/quickshell/dateien/dateien.py"]
        stdout: SplitParser {
            onRead: zeile => {
                let a;
                try { a = JSON.parse(zeile); } catch (e) { return; }
                if (a.ev) {
                    backend.ereignis(a);
                    return;
                }
                const f = backend.warten[a.id];
                if (f) {
                    delete backend.warten[a.id];
                    f(a);
                }
            }
        }
        stderr: SplitParser {
            onRead: zeile => console.warn("dateien.py:", zeile)
        }
        onStarted: {
            const s = backend.schlange;
            backend.schlange = [];
            for (const z of s) write(z);
        }
        // crashed? Restart, open callbacks get an error
        onRunningChanged: if (!running) {
            const offen = backend.warten;
            backend.warten = {};
            for (const k in offen)
                offen[k]({ ok: false, fehler: "Backend restarted" });
            neustart.start();
        }
    }

    Timer {
        id: neustart
        interval: 500
        onTriggered: proc.running = true
    }
}
