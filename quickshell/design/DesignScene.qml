// Native playback of a canvas taken apart by the design compiler (design/compiler):
// Bildplatten je Kachel, darueber echte Texte, animierte Teile (CSS-Keyframes nativ
// evaluated) and chaser lights on paths. Data values come in via vals[luecke].
import QtQuick
import "Css.js" as Css

Item {
    id: scene

    required property var sd        // scene object from <ordner>/scene.js
    required property url folder    // folder with the images
    property var vals: ({})         // slot name -> value (overrides the draft text)
    property bool running: visible
    property real t: 0              // time in ms for all animations

    readonly property var baseVals: ({ opacity: 1, tf: { tx: 0, ty: 0, r: 0, sx: 1, sy: 1 }, sdo: 0 })
    readonly property var groups: {
        const g = {};
        const add = (k, kind, i) => { g[k] = g[k] || { sprites: [], texts: [], dashes: [] }; g[k][kind].push(i); };
        sd.sprites.forEach((s, i) => add(s.tile, "sprites", i));
        sd.dashes.forEach((d, i) => add(d.tile, "dashes", i));
        sd.texts.forEach((x, i) => { if (x.sp < 0) add(x.tile, "texts", i); });
        return g;
    }
    readonly property var spriteTexts: {
        const g = {};
        sd.texts.forEach((x, i) => { if (x.sp >= 0) (g[x.sp] = g[x.sp] || []).push(i); });
        return g;
    }

    function tileItem(key) {
        for (let i = 0; i < tiles.count; i++)
            if (tiles.itemAt(i).key === key) return tiles.itemAt(i);
        return null;
    }

    width: sd.w
    height: sd.h

    FrameAnimation {
        running: scene.running
        onTriggered: { scene.t += frameTime * 1000; scene.fxStep(frameTime); }
    }

    component SceneText: Text {
        required property var d
        x: d.x
        y: d.y
        width: d.w
        height: d.h
        // real values: first per row (tile:slot#n), then per slot, otherwise the draft text
        readonly property var live: d.k && scene.vals[d.k] !== undefined ? scene.vals[d.k] : scene.vals[d.hole]
        readonly property string raw: live !== undefined ? String(live) : d.t
        readonly property string cased: d.tt === "uppercase" ? raw.toUpperCase() : d.tt === "lowercase" ? raw.toLowerCase() : raw
        // vertical text (writing-mode: vertical-*): characters below each other
        text: d.vert ? cased.split("").join("\n") : cased
        horizontalAlignment: d.vert ? Text.AlignHCenter : Text.AlignLeft
        lineHeightMode: d.vert ? Text.FixedHeight : Text.ProportionalHeight
        lineHeight: d.vert ? d.h / Math.max(1, cased.length) : 1
        color: d.c
        opacity: d.op
        font.family: d.fam
        font.pixelSize: d.px
        font.weight: d.wt
        font.letterSpacing: d.ls
        elide: d.el ? Text.ElideRight : Text.ElideNone
        clip: !d.vert && !d.el && d.w < implicitWidth - 0.5
        renderType: Text.NativeRendering
    }

    component Layer: Image {
        required property var modelData
        x: modelData.x
        y: modelData.y
        source: scene.folder + "/" + modelData.img
        smooth: false
    }

    Repeater {
        model: scene.sd.layers.filter(l => l.z === "under")
        Layer {}
    }

    // system values for the shaders (0..1, order as SZU in the design); phases run with the load
    property var fxVals: ({ d: [0.34, 0.4, 0.41, 0.7, 0.6, 0.33, 0.3, 0.5, 0.73, 0.3, 0.3, 0.3, 0.5, 0.5], ph: new Array(14).fill(0), x: new Array(48).fill(0.4) })
    property vector4d pointer: Qt.vector4d(-9999, -9999, 0, 0)
    function fxStep(dt) {
        const v = scene.fxVals, ph = v.ph.slice();
        for (let i = 0; i < 14; i++) ph[i] += dt * (0.3 + 1.2 * v.d[i]);
        scene.fxVals = { d: v.d, ph: ph, x: v.x };
    }

    DesignFx {
        visible: !!scene.sd.fx && !!scene.sd.fx.bg
        width: scene.sd.w
        height: scene.sd.h
        fragmentShader: visible ? scene.folder + "/" + scene.sd.fx.bg : ""
        maskSource: visible && scene.sd.fx.mask ? scene.folder + "/" + scene.sd.fx.mask : ""
        uT: scene.t / 1000
        uTd: scene.t / 1000
        uM: scene.pointer
        vals: scene.fxVals
    }

    Repeater {
        id: tiles
        model: scene.sd.tiles

        Item {
            id: tile
            required property var modelData
            readonly property string key: modelData.key
            readonly property var grp: scene.groups[key] || { sprites: [], texts: [], dashes: [] }
            x: modelData.x
            y: modelData.y
            width: modelData.w
            height: modelData.h

            Image {
                source: scene.folder + "/" + tile.modelData.img
                smooth: false
                cache: false
            }

            Repeater {
                model: tile.grp.sprites

                Item {
                    id: spr
                    required property int modelData
                    readonly property var d: scene.sd.sprites[modelData]
                    readonly property var kfs: d.a.map(a => Css.prepare(a.kf, d.bw, d.bh))
                    readonly property var st: {
                        const o = {};
                        for (let i = 0; i < d.a.length; i++) {
                            const p = Css.progress(scene.t, d.a[i]);
                            if (p !== null) Object.assign(o, Css.sample(kfs[i], p, scene.baseVals));
                        }
                        return o;
                    }
                    readonly property var tf: st.tf || scene.baseVals.tf
                    x: d.x
                    y: d.y
                    width: img.width
                    height: img.height
                    opacity: st.opacity !== undefined ? st.opacity : (d.op0 !== undefined ? d.op0 : 1)
                    transform: [
                        Scale { origin.x: spr.d.ox; origin.y: spr.d.oy; xScale: spr.tf.sx; yScale: spr.tf.sy },
                        Rotation { origin.x: spr.d.ox; origin.y: spr.d.oy; angle: spr.tf.r },
                        Translate { x: spr.tf.tx; y: spr.tf.ty }
                    ]

                    Image {
                        id: img
                        source: scene.folder + "/" + spr.d.img
                        smooth: true
                    }
                    Repeater {
                        model: scene.spriteTexts[spr.modelData] || []
                        SceneText { required property int modelData; d: scene.sd.texts[modelData] }
                    }
                }
            }

            Canvas {
                visible: tile.grp.dashes.length > 0
                anchors.fill: parent
                renderStrategy: Canvas.Cooperative
                property real t: tile.grp.dashes.length ? scene.t : 0
                onTChanged: requestPaint()
                onPaint: {
                    const c = getContext("2d");
                    c.reset();
                    c.clearRect(0, 0, width, height);
                    for (const i of tile.grp.dashes) {
                        const d = scene.sd.dashes[i];
                        let off = 0;
                        for (const a of d.a) {
                            const p = Css.progress(scene.t, a);
                            if (p === null) continue;
                            const s = Css.sample(Css.prepare(a.kf, 0, 0), p, scene.baseVals);
                            if (s.sdo !== undefined) off = s.sdo;
                        }
                        c.save();
                        c.setTransform(d.m[0], d.m[1], d.m[2], d.m[3], d.m[4], d.m[5]);
                        c.globalAlpha = d.op;
                        c.strokeStyle = d.stroke;
                        c.lineWidth = d.sw;
                        c.lineCap = d.cap;
                        if (d.da.length) c.setLineDash(d.da);
                        c.lineDashOffset = off;
                        c.path = d.d;
                        c.stroke();
                        c.restore();
                    }
                }
            }

            Repeater {
                model: tile.grp.texts
                SceneText { required property int modelData; d: scene.sd.texts[modelData] }
            }
        }
    }

    Repeater {
        model: scene.sd.layers.filter(l => l.z === "over")
        Layer {}
    }

    DesignFx {
        visible: !!scene.sd.fx && !!scene.sd.fx.fx
        width: scene.sd.w
        height: scene.sd.h
        fragmentShader: visible ? scene.folder + "/" + scene.sd.fx.fx : ""
        uT: scene.t / 1000
        uM: scene.pointer
    }
}
