// Login screen (SDDM) from the Claude design: <Theme>Anmeldung, translated 1:1 to native
// (design/compiler/build.py -> login/design/<theme>). The design's logic drives the flow
// (user, session, password, failed attempts, power); real are the users and sessions from SDDM,
// the check (sddm.login) and standby/restart/power off. Which theme and which wallpaper apply
// is written by login/sync into theme.conf - the greeter runs as the user sddm and cannot reach ~/.
import QtQuick
import QtQuick.Window

Item {
    id: root
    width: Screen.width
    height: Screen.height

    function cfg(k, d) { const v = config[k]; return (v === undefined || v === null || String(v).length === 0) ? d : v; }
    readonly property string theme: cfg("theme", "tokyonight")

    Repeater {
        model: String(cfg("fonts", "")).split(",").filter(f => f.length)
        Item { required property string modelData; FontLoader { source: "fonts/" + modelData } }
    }

    // users and sessions can only be read via delegates
    Item {
        visible: false
        Repeater { id: users; model: userModel; delegate: Item { required property string name; required property string realName } }
        Repeater { id: sessions; model: sessionModel; delegate: Item { required property string name } }
    }
    function userList() {
        const l = [];
        for (let i = 0; i < users.count; i++) { const u = users.itemAt(i); if (u) l.push({ n: u.name, real: u.realName }); }
        return l;
    }
    function sessionList() {
        const l = [];
        for (let i = 0; i < sessions.count; i++) { const s = sessions.itemAt(i); if (s) l.push(s.name); }
        return l;
    }

    // answer from SDDM to the design logic
    property var pending: null
    Connections {
        target: sddm
        function onLoginFailed() { const cb = root.pending; root.pending = null; if (cb) cb(false); }
        function onLoginSucceeded() { const cb = root.pending; root.pending = null; if (cb) cb(true); }
    }

    Rectangle { anchors.fill: parent; color: "black" }
    Image {
        anchors.fill: parent
        source: cfg("background", "") ? Qt.resolvedUrl(cfg("background", "")) : ""
        fillMode: Image.PreserveAspectCrop
        sourceSize.width: root.width; sourceSize.height: root.height
        asynchronous: true
    }

    Item {
        id: stage
        anchors.fill: parent
        focus: true
        Keys.onPressed: (ev) => {
            const h = host.item;
            if (!h || !h.comp) return;
            if (ev.key === Qt.Key_CapsLock) { h.comp.setState({ caps: !h.comp.state.caps }); return; }
            const names = { [Qt.Key_Return]: "Enter", [Qt.Key_Enter]: "Enter", [Qt.Key_Backspace]: "Backspace", [Qt.Key_Escape]: "Escape",
                            [Qt.Key_Space]: " ", [Qt.Key_Up]: "ArrowUp", [Qt.Key_Down]: "ArrowDown", [Qt.Key_Left]: "ArrowLeft",
                            [Qt.Key_Right]: "ArrowRight", [Qt.Key_Tab]: "Tab", [Qt.Key_F2]: "F2", [Qt.Key_F3]: "F3" };
            const k = names[ev.key] || ev.text;
            if (!k) return;
            if (!h.logic.typeKey(h.comp, k)) h.comp.key(h.logic.keyEvent(k, ev.modifiers & Qt.ShiftModifier));
            ev.accepted = true;
        }
        // The design is drawn for 2560 x 1080: centered at the top, scaled down on narrower screens
        Loader {
            id: host
            readonly property real k: Math.min(1, root.width / 2560)
            x: Math.round((root.width - 2560 * k) / 2)
            width: 2560; height: 1080
            scale: k
            transformOrigin: Item.TopLeft
            // only load once the repeaters have built users and sessions
            active: false
            Component.onCompleted: Qt.callLater(() => host.active = true)
            source: "design/" + root.theme + "/Surface.qml"
            onLoaded: {
                const h = item, L = h.logic;
                h.reset();
                L.bind(h.comp, {
                    users: root.userList(), sess: root.sessionList(),
                    user: Math.max(0, userModel.lastIndex), session: Math.max(0, sessionModel.lastIndex),
                    host: sddm.hostName,
                    auth: (pw, cb) => {
                        const c = h.comp, u = root.userList()[c.state.u];
                        if (!u) { cb(false); return; }
                        root.pending = cb;
                        sddm.login(u.n, pw, c.state.sess);
                    },
                    power: (kind) => {
                        if (kind === "sleep" && sddm.canSuspend) sddm.suspend();
                        else if (kind === "reboot" && sddm.canReboot) sddm.reboot();
                        else if (kind === "off" && sddm.canPowerOff) sddm.powerOff();
                    },
                    wallpapers: [], setTheme: () => {}, setWallpaper: () => {}
                });
                h.comp.setState({ caps: keyboard.capsLock });
                L.openNow(h.comp);
                h.fps = Qt.binding(() => h.comp && !L.isStill(h.comp) ? 120 : 30);
            }
        }
    }
}
