// Lock screen from the design (<Theme>Sperre, design/<theme>/lock) as a real Wayland session lock.
// PAM checks the password; the flow (clock, input, failed attempts, unlock animation) is the design's.
// Emergency exit if something hangs: from a console (Ctrl+Alt+F2) "qs ipc call lock unlock".
import Quickshell
import Quickshell.Wayland
import Quickshell.Services.Pam
import QtQuick
import qs.theme

Scope {
    id: ls
    property var wallpaper: null
    property bool active: false

    function lock() { active = true; }
    function unlock() { active = false; }

    // PAM: one attempt per input; the result goes back to the design logic
    property var pending: null
    property string secret: ""
    function auth(pw, cb) {
        if (pam.active) pam.abort();
        secret = pw; pending = cb;
        pam.start();
    }
    PamContext {
        id: pam
        onPamMessage: if (responseRequired) respond(ls.secret)
        onCompleted: (result) => {
            ls.secret = "";
            const cb = ls.pending; ls.pending = null;
            if (cb) cb(result === PamResult.Success);
        }
        onError: (err) => {
            ls.secret = "";
            const cb = ls.pending; ls.pending = null;
            if (cb) cb(false);
        }
    }

    WlSessionLock {
        id: sl
        locked: ls.active

        WlSessionLockSurface {
            id: surf
            color: "black"
            // the main screen (the largest) shows the design, the others only the wallpaper
            readonly property bool main: {
                const s = Quickshell.screens; let m = s[0];
                for (const x of s) if (x.width * x.height > m.width * m.height) m = x;
                return screen === m;
            }
            Image {
                anchors.fill: parent
                source: ls.wallpaper && ls.wallpaper.bild ? "file://" + ls.wallpaper.bild : ""
                fillMode: Image.PreserveAspectCrop
                asynchronous: true
            }
            Item {
                anchors.fill: parent
                focus: true
                Keys.onPressed: (ev) => {
                    const h = host.item;
                    if (!h || !h.comp) return;
                    const names = { [Qt.Key_Return]: "Enter", [Qt.Key_Enter]: "Enter", [Qt.Key_Backspace]: "Backspace", [Qt.Key_Escape]: "Escape", [Qt.Key_Space]: " " };
                    const k = names[ev.key] || ev.text;
                    if (!k) return;
                    if (!h.logic.typeKey(h.comp, k)) h.comp.key(h.logic.keyEvent(k, ev.modifiers & Qt.ShiftModifier));
                    ev.accepted = true;
                }
                Loader {
                    id: host
                    active: surf.main && ls.active
                    x: Math.round((parent.width - 2560) / 2)
                    width: 2560; height: 1080
                    source: Theme.base + "/lock/Surface.qml"
                    onLoaded: {
                        const h = item, L = h.logic;
                        h.reset();
                        L.bind(h.comp, { auth: (pw, cb) => ls.auth(pw, cb), wallpapers: [], setTheme: () => {}, setWallpaper: () => {} });
                        L.openNow(h.comp);
                        h.fps = Qt.binding(() => h.comp && !L.isStill(h.comp) ? 120 : 30);
                        h.frame.connect(() => { if (L.unlocked(h.comp)) ls.unlock(); });
                    }
                }
            }
        }
    }
}
