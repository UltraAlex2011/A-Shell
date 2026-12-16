// Runs a generated design scene: the design's logic (logic.js) computes, the scene
// (Scene.qml) shows it. Pointer and clicks go to the logic as in the browser.
import QtQuick
import "Dc.js" as Dc

Item {
    id: host
    required property var logic          // generierte logic.js
    required property Component scene    // generierte Scene.qml
    property var props: ({})
    property bool running: true
    property real fps: 30                // how often the design logic computes new values (as in the browser)
    property var comp: null
    property var vals: ({})
    property var fx: null                // the design's shader uniforms (logic.fxu)
    property url folder: ""              // folder of the scene (shaders, mask)
    property var stats: null             // echte Messwerte (services/DashStats) -> logic.feed
    readonly property alias item: loader.item
    property var clickFilter: null       // (x, y) -> bool: only there do clicks belong to the scene
    signal frame()
    width: 2560; height: 1080

    function reset() { comp = logic.create(props); t0 = Date.now(); last = 0; }
    property double t0: 0
    property double last: 0
    Component.onCompleted: reset()

    FrameAnimation {
        running: host.running && host.comp !== null
        onTriggered: {
            const now = Date.now() - host.t0;
            if (host.logic.pump) host.logic.pump(now); else host.logic.setNow(now);
            host.comp.tick(now);
            if (now - host.last >= 1000 / host.fps - 2) {
                host.last = now;
                host.vals = host.logic.post(Object.assign({}, host.props, host.comp.renderVals()));
                if (host.logic.fxu) host.fx = host.logic.fxu(host.comp, now);
            }
            host.frame();
        }
    }
    // clicks beside the buttons go to the surface's click (like bubbling in the DOM)
    MouseArea {
        anchors.fill: parent
        onClicked: (m) => {
            if (host.clickFilter && !host.clickFilter(m.x, m.y)) { m.accepted = false; return; }
            if (host.comp) host.comp.click(Dc.event(m.x, m.y));
        }
    }
    // Only pass changed values to the scene: every slot has its own property there (k_<name>),
    // so only the bindings whose value really moved are recomputed.
    property var sent: ({})
    onValsChanged: push()
    function push() {
        const it = loader.item;
        if (!it) return;
        const v = vals, s = sent;
        for (const k in v) {
            if (!(("k_" + k) in it)) continue;
            const nv = v[k];
            let key = nv;
            if (nv !== null && typeof nv === "object") key = JSON.stringify(nv);
            if (s[k] === key && k in s) continue;
            s[k] = key;
            it["k_" + k] = nv;
        }
    }
    onStatsChanged: feedNow()
    function feedNow() { if (comp && stats && logic.feed) logic.feed(comp, stats); }
    Loader {
        id: loader
        sourceComponent: host.scene
        onLoaded: {
            host.sent = {};
            host.push();
            item.fxBg = fxBgC;
            if (host.logic.wpSrc) item.wpSrc = host.logic.wpSrc;
            item.fxFx = fxFxC;
        }
    }
    Component {
        id: fxBgC
        DesignFx {
            fragmentShader: host.folder + "/fxbg.frag.qsb"
            maskSource: host.folder + "/fxbg-mask.png"
            visible: !!host.fx && host.fx.kbg > 0
            uK: host.fx ? host.fx.kbg : 0
            uT: host.fx ? host.fx.t : 0
            uM: host.fx ? Qt.vector4d(host.fx.m[0], host.fx.m[1], host.fx.m[2], host.fx.m[3]) : Qt.vector4d(-9999, -9999, 0, 0)
            uB: host.fx ? Qt.vector3d(host.fx.base[0], host.fx.base[1], host.fx.base[2]) : Qt.vector3d(0, 0, 0)
            uWk: host.fx ? host.fx.wk : -1
            uZ: host.fx && host.fx.su ? Qt.vector3d(host.fx.su.z[0], host.fx.su.z[1], host.fx.su.z[2]) : Qt.vector3d(0, 0, 0)
            uZw: host.fx ? Qt.vector2d(host.fx.zw[0], host.fx.zw[1]) : Qt.vector2d(-9999, -9999)
            vals: host.fx ? host.fx.su : null
        }
    }
    Component {
        id: fxFxC
        DesignFx {
            fragmentShader: host.folder + "/fxfx.frag.qsb"
            maskSource: host.folder + "/fxfx-mask.png"
            visible: !!host.fx && host.fx.kfx > 0
            uK: host.fx ? host.fx.kfx : 0
            uT: host.fx ? host.fx.t : 0
            uM: host.fx ? Qt.vector4d(host.fx.m[0], host.fx.m[1], host.fx.m[2], host.fx.m[3]) : Qt.vector4d(-9999, -9999, 0, 0)
            uB: host.fx ? Qt.vector3d(host.fx.base[0], host.fx.base[1], host.fx.base[2]) : Qt.vector3d(0, 0, 0)
            uWk: host.fx ? host.fx.wk : -1
            uZ: host.fx && host.fx.su ? Qt.vector3d(host.fx.su.z[0], host.fx.su.z[1], host.fx.su.z[2]) : Qt.vector3d(0, 0, 0)
            uZw: host.fx ? Qt.vector2d(host.fx.zw[0], host.fx.zw[1]) : Qt.vector2d(-9999, -9999)
            vals: host.fx ? host.fx.su : null
        }
    }
    Connections {
        target: loader.item
        ignoreUnknownSignals: true
        function onPress(fn, x, y) { const e = Dc.event(x, y); if (!Dc.fire(fn, e) && host.comp) host.comp.click(e); }
        function onChange(fn, value) { if (typeof fn === "function") fn({ target: { value: value } }); }
    }
    HoverHandler {
        onPointChanged: if (host.comp && hovered) {
            const e = Dc.event(point.position.x, point.position.y);
            if (host.comp.move) host.comp.move(e);
            if (host.logic.dispatch) host.logic.dispatch("pointermove", e);
        }
        onHoveredChanged: if (host.comp && !hovered) host.comp.leave()
    }
}
