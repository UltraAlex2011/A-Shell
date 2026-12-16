// Field at the top left: cover of the playing track, below it title, artist,
// album and a thin progress bar. Without a player a calm empty state.
import Quickshell
import Quickshell.Services.Mpris
import QtQuick
import QtQuick.Effects
import QtQuick.Shapes
import qs.motion
import "../services/qtlist.js" as QL

Frame {
    id: panel
    title: "musik"
    info: player ? (player.identity || "") : ""

    readonly property MprisPlayer player: {
        const ps = QL.toArray(Mpris.players.values);
        return ps.find(p => p.isPlaying) || ps[0] || null;
    }
    readonly property bool playing: !!player && player.isPlaying
    readonly property real length: player && player.length > 0 ? player.length : 0

    // MPRIS does not report the position by itself
    Timer {
        interval: 1000
        running: panel.playing
        repeat: true
        triggeredOnStart: true
        onTriggered: panel.player.positionChanged()
    }
    // keep running evenly between the reports; seeking jumps immediately
    Tween { id: progress }
    readonly property real target: player && length > 0 ? Math.max(0, Math.min(1, player.position / length)) : 0
    onTargetChanged: {
        const jump = Math.abs(target - progress.value) * length > 2.5 || !playing;
        if (jump) progress.jump(target);
        else progress.to(target, 1000, 0, Motion.linear);
    }

    // mood color for the whole exhibit wall: the strongest color of the cover
    // (without almost black, almost white and gray); without a cover empty = theme color
    ColorQuantizer {
        id: tones
        source: art.status === Image.Ready ? art.source : ""
        depth: 3
        rescaleSize: 64
        onColorsChanged: panel.pickTone()
    }
    function pickTone() {
        let best = null, score = 0.08;
        for (const c of tones.colors) {
            const l = c.hslLightness, sat = c.hslSaturation;
            if (l < 0.12 || l > 0.92) continue;
            const sc = sat * (1 - Math.abs(l - 0.5));
            if (sc > score) { score = sc; best = c; }
        }
        b.coverTone = best ? best : "transparent";
    }
    readonly property bool hasArt: art.status === Image.Ready
    onHasArtChanged: if (!hasArt) b.coverTone = "transparent"

    readonly property real inset: pad
    readonly property real coverSize: width - 2 * inset

    // ---- Cover
    Item {
        id: cover
        x: panel.inset
        y: panel.inset
        width: panel.coverSize
        height: panel.coverSize

        Rectangle {
            id: coverMask
            anchors.fill: parent
            radius: 8
            antialiasing: true
            color: "black"
            visible: false
            layer.enabled: true
        }
        Image {
            id: art
            anchors.fill: parent
            source: panel.player ? panel.player.trackArtUrl : ""
            sourceSize: Qt.size(panel.coverSize, panel.coverSize)
            fillMode: Image.PreserveAspectCrop
            asynchronous: true
            visible: false
        }
        MultiEffect {
            anchors.fill: parent
            source: art
            visible: art.status === Image.Ready
            // single-colored like the gray wallpaper, but in the tone of the second color (Clean: wallpaper color;
            // gray picture = gray). No saturation added: MultiEffect only desaturates after tinting.
            colorization: panel.b.cfg.gray ? 1 : 0
            colorizationColor: panel.b.rampHi
            maskEnabled: true
            maskSource: coverMask
            // soft mask edge instead of stairs
            maskThresholdMin: 0.5
            maskSpreadAtMin: 1.0
        }
        // without a picture: empty surface with a note made of dots
        Rectangle {
            anchors.fill: parent
            radius: 8
            antialiasing: true
            visible: art.status !== Image.Ready
            color: Qt.rgba(1, 1, 1, 0.035)
            Mono {
                b: panel.b
                anchors.centerIn: parent
                color: panel.b.dim
                text: panel.player ? "Kein Cover" : "It is quiet right now"
            }
        }
    }

    // ---- Titel, Kuenstler, Album
    Column {
        x: panel.inset
        y: cover.y + cover.height + Math.round(12 * b.u)
        width: panel.coverSize
        Mono {
            b: panel.b
            width: parent.width
            bold: true
            color: panel.b.ink
            text: panel.player && panel.player.trackTitle ? panel.player.trackTitle : "Nothing playing"
        }
        Mono {
            b: panel.b
            width: parent.width
            color: panel.b.text
            text: panel.player ? (panel.player.trackArtist || panel.player.identity || "") : ""
        }
        Mono {
            b: panel.b
            x: Math.round(2 * panel.b.cw)
            width: parent.width - x
            color: panel.b.dim
            text: panel.player ? (panel.player.trackAlbum || "") : ""
        }
    }

    // ---- Fortschritt
    Rectangle {
        x: panel.inset
        y: panel.height - panel.inset - height
        width: panel.coverSize
        height: Math.max(2, Math.round(3 * b.u))
        radius: height / 2
        color: panel.b.ghost
        Rectangle {
            id: fill
            width: Math.max(parent.height, parent.width * progress.value)
            height: parent.height
            radius: height / 2
            visible: panel.length > 0
            gradient: Gradient {
                orientation: Gradient.Horizontal
                GradientStop { position: 0; color: Qt.tint(panel.b.ghost, Qt.rgba(panel.b.mood.r, panel.b.mood.g, panel.b.mood.b, 0.5)) }
                GradientStop { position: 1; color: panel.b.mood }
            }
        }
        // head of the bar: bright dot with a soft halo
        Rectangle {
            visible: panel.length > 0
            readonly property real d: parent.height * 3
            width: d
            height: d
            radius: d / 2
            antialiasing: true
            x: fill.width - d / 2 - parent.height / 2
            y: (parent.height - d) / 2
            color: panel.b.ink
            Shape {
                id: halo
                anchors.centerIn: parent
                width: parent.width * 3
                height: width
                z: -1
                preferredRendererType: Shape.CurveRenderer
                ShapePath {
                    strokeColor: "transparent"
                    fillGradient: RadialGradient {
                        centerX: halo.width / 2; centerY: halo.height / 2; centerRadius: halo.width / 2
                        focalX: centerX; focalY: centerY
                        GradientStop { position: 0; color: Qt.rgba(panel.b.mood.r, panel.b.mood.g, panel.b.mood.b, 0.35) }
                        GradientStop { position: 1; color: Qt.rgba(panel.b.mood.r, panel.b.mood.g, panel.b.mood.b, 0) }
                    }
                    PathAngleArc {
                        centerX: halo.width / 2; centerY: halo.height / 2
                        radiusX: halo.width / 2; radiusY: halo.height / 2
                        startAngle: 0; sweepAngle: 360
                    }
                }
            }
        }
    }
}
