// A tile of the design as a native building block: frame, labels and data layers from the
// build data (kit/skins/<theme>.json, design/kit/extract.py), values from the value thread (put).
// shapes are triangulated outside the GUI thread (asynchronous) and are antialiased.
import QtQuick
import qs.theme
import qs.motion
import QtQuick.Shapes
import "../design/Dc.js" as Dc

Item {
    id: t
    required property var spec
    required property var keys           // Lueckennamen dieser Kachel (erste Stufe)
    property int renderer: Shape.CurveRenderer
    property var imgSrc: (ref) => ""     // image source for previews (real wallpapers)
    // fan (path dFanBl): blades once from the design logic (fanP at angle 0), then rotated every frame -
    // smooth at the screen's frame rate instead of the value rate, without recomputing paths.
    // (cx, cy, rh, rr) -> path; null = draw like any other path from the values
    property var fanShape: null
    readonly property var fanSpec: ({ c: [[74, 74], [198, 74], [322, 74]], rh: 8, rr: 28 })
    function spins(p) { return !!t.fanShape && p.dk === "dFanBl"; }
    // one cell per value: if a value changes, only the elements showing it are recomputed
    property var cells: ({})
    Component { id: cellC; QtObject { property var v } }
    Component.onCompleted: { const c = {}; for (const k of keys) c[k] = cellC.createObject(t); cells = c; }
    // cell missing (the key list was not finished when created): create it now, otherwise values would be lost
    function put(k, v) {
        let c = cells[k];
        if (!c) { c = cellC.createObject(t); const n = Object.assign({}, cells); n[k] = c; cells = n; }
        c.v = v; touched();
    }
    signal touched()                     // a value of the tile changed (island card: scan wipe)
    signal button(string key)            // a button was pressed (according to the design logic): real action behind it
    // text with slots ("↓ {{dNetDown}}")
    function tpl(s, item, alias_) { return s.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => Dc.s(t.g(k, item, alias_))); }
    // button: call a function of the design logic with an event as in the browser
    function fire(k, item, alias_, mx, my) { const f = t.g(k, item, alias_); if (typeof f === "function") f(Dc.event(mx, my)); }
    width: spec.rect[2]
    height: spec.rect[3]

    // value for a slot name ("dCpuA", "ph.threads", in lists "r.t")
    function g(k, item, alias_) {
        if (!k) return undefined;
        const p = k.split(".");
        let v;
        if (alias_ && p[0] === alias_) v = item;
        else { const c = t.cells[p[0]]; v = c ? c.v : undefined; }
        for (let i = 1; i < p.length && v !== undefined && v !== null; i++) v = v[p[i]];
        return v;
    }
    function circle(c, item, alias_) {
        const v = (x) => typeof x === "string" ? Dc.px(t.g(x, item, alias_)) : x;
        const cx = v(c[0]), cy = v(c[1]), r = v(c[2]);
        return r > 0 ? "M" + (cx - r) + " " + cy + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0Z" : "";
    }
    function caps(c) { return c === "round" ? ShapePath.RoundCap : c === "square" ? ShapePath.SquareCap : ShapePath.FlatCap; }
    function joins(j) { return j === "round" ? ShapePath.RoundJoin : j === "bevel" ? ShapePath.BevelJoin : ShapePath.MiterJoin; }

    component PathItem: Shape {
        id: ps
        required property var p
        property var item: null
        property string alias_: ""
        x: p.x || 0
        y: p.y || 0
        visible: !p.hide                      // island style: the island draws the island's edge itself
        opacity: p.op === undefined ? 1 : p.op
        transform: Scale { xScale: ps.p.s || 1; yScale: ps.p.s || 1 }
        // Paths made only of horizontal/vertical edges (pixel graphics, bars) need no antialiasing:
        // fast renderer outside the render thread. Everything with arcs/slants stays antialiased.
        readonly property string cur: ps.p.circ || t.spins(ps.p) ? "" : ps.p.dk ? Dc.s(t.g(ps.p.dk, ps.item, ps.alias_)) : (ps.p.d || "")
        property int kind: -1
        onCurChanged: if (kind < 0 && cur.length > 0) kind = /^[MmHhVvZz0-9.\s,-]*$/.test(cur) ? 1 : 0
        preferredRendererType: kind === 1 ? Shape.GeometryRenderer : t.renderer
        asynchronous: true
        antialiasing: false
        readonly property string stroke: p.strokek ? Dc.s(t.g(p.strokek, item, alias_)) : (p.stroke || "none")
        ShapePath {
            fillColor: Dc.col(ps.p.fillk ? t.g(ps.p.fillk, ps.item, ps.alias_) : (ps.p.fill || "none"))
            fillRule: ps.p.rule === "evenodd" ? ShapePath.OddEvenFill : ShapePath.WindingFill
            strokeColor: Dc.col(ps.stroke)
            strokeWidth: ps.stroke === "none" || ps.stroke === "" ? -1 : (ps.p.sw || 1)
            capStyle: t.caps(ps.p.cap)
            joinStyle: t.joins(ps.p.join)
            strokeStyle: ps.p.dash ? ShapePath.DashLine : ShapePath.SolidLine
            dashPattern: ps.p.dash ? Array.prototype.map.call(ps.p.dash, v => v / Math.max(0.01, ps.p.sw || 1)) : [1, 0]
            PathSvg { path: ps.p.circ ? t.circle(ps.p.circ, ps.item, ps.alias_) : ps.cur }
        }
    }

    // Turning fans: speed from "dFanR<i>" ("1098 RPM"), angular velocity as in the logic
    // (rpm * 4e-3 rad/s); only runs while the tile is visible
    component FanSpin: Item {
        id: fs
        required property var p
        x: p.x || 0
        y: p.y || 0
        transform: Scale { xScale: fs.p.s || 1; yScale: fs.p.s || 1 }
        readonly property string stroke: p.strokek ? Dc.s(t.g(p.strokek)) : (p.stroke || "none")
        Repeater {
            id: blades
            model: t.fanSpec.c
            Shape {
                id: fan
                required property var modelData
                required property int index
                property real deg: 0
                readonly property real rpm: Dc.px(t.g("dFanR" + index))
                preferredRendererType: t.renderer
                transform: Rotation { origin.x: fan.modelData[0]; origin.y: fan.modelData[1]; angle: fan.deg }
                ShapePath {
                    fillColor: Dc.col(fs.p.fillk ? t.g(fs.p.fillk) : (fs.p.fill || "none"))
                    strokeColor: Dc.col(fs.stroke)
                    strokeWidth: fs.stroke === "none" || fs.stroke === "" ? -1 : (fs.p.sw || 1)
                    capStyle: t.caps(fs.p.cap)
                    joinStyle: t.joins(fs.p.join)
                    fillRule: fs.p.rule === "evenodd" ? ShapePath.OddEvenFill : ShapePath.WindingFill
                    PathSvg { path: t.fanShape(fan.modelData[0], fan.modelData[1], t.fanSpec.rh, t.fanSpec.rr) }
                }
            }
        }
        FrameAnimation {
            running: fs.visible && t.visible && t.opacity > 0.002
            onTriggered: {
                const dt = Math.min(0.1, frameTime) * Motion.slowmo;
                for (let i = 0; i < blades.count; i++) {
                    const b = blades.itemAt(i);
                    if (b) b.deg = (b.deg + b.rpm * 4e-3 * 57.29578 * dt) % 360;
                }
            }
        }
    }

    // surface/frame (div with background/border in the design)
    component Box: Rectangle {
        id: bx
        required property var r
        property var item: null
        property string alias_: ""
        property int idx: -1
        visible: !r.hide                      // island style: the island card draws the card surface
        readonly property var oc: r.occ && idx >= 0 && idx < r.occ.length ? r.occ[idx] : null
        x: (r.xk ? Dc.px(t.g(r.xk, item, alias_)) : 0) + (oc ? oc[0] : (r.x || 0))
        y: (r.yk ? Dc.px(t.g(r.yk, item, alias_)) : 0) + (oc ? oc[1] : (r.y || 0))
        width: r.wk ? Dc.px(t.g(r.wk, item, alias_)) : r.w
        height: r.hk ? Dc.px(t.g(r.hk, item, alias_)) : r.h
        radius: r.rad || 0
        color: Dc.col(r.bgk ? t.g(r.bgk, item, alias_) : (r.bg || "transparent"))
        border.width: r.sides ? 0 : (r.bw || 0)
        border.color: Dc.col(r.bck ? t.g(r.bck, item, alias_) : (r.bc || "transparent"))
        antialiasing: radius > 0
        Repeater {
            model: bx.r.sides ? 4 : 0
            Rectangle {
                required property int index
                readonly property real w_: bx.r.sides[index]
                visible: w_ > 0
                color: bx.border.color.a > 0 ? bx.border.color : Dc.col(bx.r.bck ? t.g(bx.r.bck, bx.item, bx.alias_) : (bx.r.bc || "transparent"))
                x: index === 1 ? bx.width - w_ : 0
                y: index === 2 ? bx.height - w_ : 0
                width: index === 1 || index === 3 ? w_ : bx.width
                height: index === 0 || index === 2 ? w_ : bx.height
            }
        }
    }
    component Btn: MouseArea {
        required property var b
        visible: !b.hide; enabled: !b.hide       // island style: hidden decoration is not clickable
        property var item: null
        property string alias_: ""
        property int idx: -1
        readonly property var oc: b.occ && idx >= 0 && idx < b.occ.length ? b.occ[idx] : null
        x: (b.xk ? Dc.px(t.g(b.xk, item, alias_)) : 0) + (oc ? oc[0] : b.x)
        y: (b.yk ? Dc.px(t.g(b.yk, item, alias_)) : 0) + (oc ? oc[1] : b.y)
        width: b.w; height: b.h
        cursorShape: Qt.PointingHandCursor
        onClicked: (m) => { const p = mapToItem(t, m.x, m.y); t.fire(b.click, item, alias_, p.x + t.x, p.y + t.y); t.button(b.click); }
    }

    // picture that only reloads for a real new source (ignore short gaps in the value)
    component Img: Image {
        property string want: ""
        onWantChanged: if (want && want !== source.toString()) source = want
        fillMode: Image.PreserveAspectCrop; asynchronous: true; smooth: true; mipmap: true; cache: true
    }

    component Label: Text {
        id: lb
        required property var d
        property var item: null
        property string alias_: ""
        visible: !d.hide                      // island style: the header clock is the real island
        readonly property var fnt: d.fk ? Dc.font(t.g(d.fk, item, alias_)) : d.font
        readonly property string al: d.ak ? Dc.s(t.g(d.ak, item, alias_)) : d.align
        // lists: position from the values, centered in the line height; otherwise exactly the measured glyph position
        readonly property bool alLeft: al !== "center" && al !== "right" && al !== "end"
        property int idx: -1
        readonly property var oc: d.tocc && idx >= 0 && idx < d.tocc.length ? d.tocc[idx] : null
        x: d.list ? (d.xk ? Dc.px(t.g(d.xk, item, alias_)) + (d.x || 0) : (oc ? oc[0] : d.x)) : (alLeft ? d.tx : d.x)
        y: d.list ? (d.yk ? Dc.px(t.g(d.yk, item, alias_)) + (d.y || 0) : (oc ? oc[1] : d.y)) : d.y
        // Fixed label: the room is that of the old design font; if the theme font is wider, it shrinks
        // just enough to fit (instead of sticking out of pills and edges). Values (keys) keep their size.
        readonly property bool fixed: !d.list && !d.key && !d.tpl && !d.fk
        readonly property real room: alLeft ? d.x + d.w - d.tx : d.w
        width: d.list ? (d.wk ? Dc.px(t.g(d.wk, item, alias_)) : d.w) : (alLeft && !fixed ? implicitWidth : (alLeft ? room : d.w))
        height: d.list ? (d.lhk ? Dc.px(t.g(d.lhk, item, alias_)) : (d.lh || d.h)) : d.h
        fontSizeMode: fixed && room > 0 ? Text.HorizontalFit : Text.FixedSize
        minimumPointSize: font.pointSize * 0.82
        // as in the browser: text centered in its line height - fits that way for every theme font
        verticalAlignment: Text.AlignVCenter
        horizontalAlignment: al === "center" ? Text.AlignHCenter : (al === "right" || al === "end") ? Text.AlignRight : Text.AlignLeft
        readonly property string raw: d.key ? Dc.s(t.g(d.key, item, alias_)) : d.tpl ? t.tpl(d.tpl, item, alias_) : (d.text || "")
        // numbers glide to the new value ("4.5 GB" -> "4.9 GB") when only the number changes; otherwise immediately
        property string shown: raw
        text: shown
        property real glideV: 0
        property string glideP: ""
        property string glideS: ""
        property int glideD: 0
        property bool glideC: false
        onRawChanged: {
            const re = /^(\D*?)(-?\d+(?:[.,]\d+)?)(\D*)$/, m = re.exec(raw), o = re.exec(shown);
            if (!Fx.on || d.list || !m || !o || m[1] !== o[1] || m[3] !== o[3]) { glide.stop(); shown = raw; return; }
            const from = parseFloat(o[2].replace(",", ".")), to = parseFloat(m[2].replace(",", "."));
            if (from === to) { glide.stop(); shown = raw; return; }
            glideP = m[1]; glideS = m[3]; glideD = (m[2].split(/[.,]/)[1] || "").length; glideC = m[2].indexOf(",") >= 0;
            glide.from = from; glide.to = to; glide.restart();
        }
        onGlideVChanged: if (glide.running) { const v = glideV.toFixed(glideD); shown = glideP + (glideC ? v.replace(".", ",") : v) + glideS; }
        NumberAnimation { id: glide; target: lb; property: "glideV"; duration: 380; easing.type: Easing.OutCubic; onFinished: lb.shown = lb.raw }
        color: Dc.col(d.colork ? t.g(d.colork, item, alias_) : d.color)
        font.family: fnt ? fnt.fam : "JetBrains Mono"
        font.pointSize: (fnt ? fnt.size : 11) * 0.75 * Dc.sizeAdj(fnt ? fnt.fam : "")
        font.weight: Dc.weightAdj(fnt ? fnt.fam : "", fnt ? fnt.w : 400)
        font.capitalization: d.upper ? Font.AllUppercase : Font.MixedCase
        font.features: { "tnum": 1, "lnum": 1 }          // equal-width digits in normal form (serifs: no old-style figures)
        font.letterSpacing: d.ls || 0
        renderType: Text.NativeRendering
    }

    Repeater {
        model: t.spec.rects || []
        delegate: Box { required property var modelData; r: modelData }
    }
    Repeater {
        model: t.spec.paths
        delegate: PathItem { required property var modelData; p: modelData }
    }
    Repeater {
        model: t.fanShape ? (t.spec.paths || []).filter(p => t.spins(p) && !p.hide) : []
        delegate: FanSpin { required property var modelData; p: modelData }
    }
    Repeater {
        model: t.spec.texts
        delegate: Label { required property var modelData; d: modelData }
    }
    // lists (processes, calendar days, widget rows): paths and texts per entry
    Repeater {
        model: t.spec.lists
        delegate: Item {
            id: lst
            required property var modelData
            readonly property var arr: t.g(modelData.list) || []
            // count as its own integer: only reports on a real change, otherwise the repeater rebuilds every tick
            readonly property int count: Math.min(arr.length || 0, modelData.slots || 100000)
            Repeater {
                model: lst.count
                delegate: Item {
                    id: row
                    required property int index
                    readonly property var it: lst.arr[index]
                    Repeater { model: lst.modelData.items.rects || []; delegate: Box { required property var modelData; r: modelData; item: row.it; alias_: lst.modelData.as; idx: row.index } }
                    Repeater { model: lst.modelData.items.paths; delegate: PathItem { required property var modelData; p: modelData; item: row.it; alias_: lst.modelData.as } }
                    Repeater { model: lst.modelData.items.texts; delegate: Label { required property var modelData; d: modelData; item: row.it; alias_: lst.modelData.as; idx: row.index } }
                    Repeater { model: lst.modelData.items.images || []; delegate: Img { required property var modelData; x: (modelData.occ && modelData.occ[row.index] ? modelData.occ[row.index][0] : modelData.x) + (modelData.xk ? Dc.px(t.g(modelData.xk, row.it, lst.modelData.as)) : 0); y: (modelData.occ && modelData.occ[row.index] ? modelData.occ[row.index][1] : modelData.y) + (modelData.yk ? Dc.px(t.g(modelData.yk, row.it, lst.modelData.as)) : 0); width: modelData.w; height: modelData.h; want: t.imgSrc(Dc.s(t.g(modelData.refk, row.it, lst.modelData.as))); sourceSize.width: 480 } }
                    Repeater { model: lst.modelData.items.buttons || []; delegate: Btn { required property var modelData; b: modelData; item: row.it; alias_: lst.modelData.as; idx: row.index } }
                }
            }
        }
    }
    // real pictures (wallpaper previews)
    Repeater {
        model: t.spec.images || []
        delegate: Img {
            required property var modelData
            x: modelData.x; y: modelData.y; width: modelData.w; height: modelData.h
            want: t.imgSrc(modelData.refk ? Dc.s(t.g(modelData.refk)) : (modelData.ref || ""))
            sourceSize.width: 640
        }
    }
    Repeater {
        model: t.spec.buttons || []
        delegate: Btn { required property var modelData; b: modelData }
    }
    // Notizfeld
    Repeater {
        model: t.spec.inputs || []
        delegate: TextEdit {
            required property var modelData
            x: modelData.x; y: modelData.y; width: modelData.w; height: modelData.h
            wrapMode: TextEdit.Wrap
            color: Dc.col(modelData.color)
            font.family: modelData.font ? modelData.font.fam : "JetBrains Mono"
            font.pointSize: (modelData.font ? modelData.font.size : 11) * 0.75 * Dc.sizeAdj(modelData.font ? modelData.font.fam : "")
            font.weight: Dc.weightAdj(modelData.font ? modelData.font.fam : "", modelData.font ? modelData.font.w : 400)
            text: Dc.s(t.g(modelData.valuek))
            selectByMouse: true
        }
    }
}
