import QtQuick

// mouse wheel like in Zen, for every Flickable (also ListView/GridView):
//   ListView { RadScroll {} }
//
// Zen rollt pro Raststufe 3 Zeilen mal 200 % (mousewheel.default.
// delta_multiplier_y = 200), about 115 px, and drives the target with a
// critically damped spring (general.smoothScroll.msdPhysics,
// spring constant 650). That is exactly what happens here: every notch pushes the target
// further, the spring keeps its velocity - fast spinning
// so gets faster and never jerky. High-resolution wheels (e.g.
// free spin) deliver fractions of 120 and go through the same spring,
// touchpads with pixel values move the content directly (also 200 %).
//
// Ein senkrechtes Rad bewegt waagrechte Listen seitwaerts.
WheelHandler {
    id: rad

    // Declared in the Flickable, the handler lands, depending on the Qt version, on the
    // Flickable or its contentItem - both lead to the Flickable.
    property Item flick: parent instanceof Flickable ? parent : parent.parent

    // px per notch (120 units) and spring strength as in Zen, times the
    // scroll speed from the settings
    property real step: 115 * ScrollSpeed.faktor
    property real touchpadFaktor: 2 * ScrollSpeed.faktor
    property real feder: Math.sqrt(650)

    readonly property bool quer: flick.flickableDirection === Flickable.HorizontalFlick
        || (flick.orientation !== undefined && flick.orientation === ListView.Horizontal)
    readonly property real minPos: quer ? flick.originX - flick.leftMargin : flick.originY - flick.topMargin
    readonly property real maxPos: Math.max(minPos, quer
        ? flick.originX + flick.contentWidth + flick.rightMargin - flick.width
        : flick.originY + flick.contentHeight + flick.bottomMargin - flick.height)

    property real ziel: 0
    property real tempo: 0
    property real gesetzt: 0

    acceptedDevices: PointerDevice.Mouse | PointerDevice.TouchPad
    // nothing to scroll: pass the wheel on to an outer Flickable
    enabled: flick.interactive && maxPos > minPos

    function pos() { return quer ? flick.contentX : flick.contentY; }
    function setze(p) {
        gesetzt = p;
        if (quer) flick.contentX = p; else flick.contentY = p;
    }
    function klemme(p) { return Math.max(minPos, Math.min(maxPos, p)); }
    function halt() { lauf.stop(); tempo = 0; }

    onWheel: event => {
        const d = quer && event.angleDelta.x !== 0 ? event.angleDelta.x : event.angleDelta.y;
        const px = quer && event.pixelDelta.x !== 0 ? event.pixelDelta.x : event.pixelDelta.y;
        if (d === 0 && px === 0)
            return;
        if (px !== 0 && event.device.type === PointerDevice.TouchPad) {
            halt();
            setze(klemme(pos() - px * touchpadFaktor));
            return;
        }
        ziel = klemme((lauf.running ? ziel : pos()) - d / 120 * step);
        if (!lauf.running) {
            tempo = 0;
            gesetzt = pos();
            lauf.start();
        }
    }

    // critically damped spring, solved exactly - stable at any frame rate
    // (WheelHandler has no default property, children need one)
    readonly property FrameAnimation lauf: FrameAnimation {
        onTriggered: {
            // if someone else changed the position (key, scrollTo),
            // they win.
            if (Math.abs(rad.pos() - rad.gesetzt) > 1) {
                rad.halt();
                return;
            }
            const w = rad.feder, t = Math.min(frameTime, 0.05);
            const e0 = rad.gesetzt - rad.ziel, v0 = rad.tempo;
            const k = Math.exp(-w * t), c = v0 + w * e0;
            const e = (e0 + c * t) * k;
            rad.tempo = (v0 - w * c * t) * k;
            if (Math.abs(e) < 0.5 && Math.abs(rad.tempo) < 20) {
                rad.setze(rad.ziel);
                rad.halt();
            } else {
                rad.setze(rad.klemme(rad.ziel + e));
            }
        }
    }

    // if the user drags themselves, that takes priority.
    readonly property Connections ziehen: Connections {
        target: rad.flick
        function onDragStarted() { rad.halt(); }
        function onFlickStarted() { rad.halt(); }
    }
}
