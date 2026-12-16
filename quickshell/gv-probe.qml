// Test file: native Gruvbox scene at original size for the picture comparison. Not part of the shell.
import Quickshell
import Quickshell.Wayland
import QtQuick
import qs.theme
import qs.design
import qs.services
import "design/gruvbox/dashboard/logic.js" as GvLogic

ShellRoot {
    PanelWindow {
        anchors.top: true
        anchors.left: true
        implicitWidth: 2560
        implicitHeight: 1080
        exclusiveZone: 0
        color: "#151210"
        WlrLayershell.layer: WlrLayer.Overlay
        DcHost {
            readonly property int fonts: Theme.fontFiles.length
            logic: GvLogic
            scene: Qt.createComponent("design/gruvbox/dashboard/Scene.qml")
            props: ({ insel: true, hintergrund: true, shader: true, shaderStaerke: 100 })
            folder: Qt.resolvedUrl("design/gruvbox/dashboard")
            stats: st.snap
            DashStats { id: st; active: true; property var snap: ({ cpu, cores, ghz, maxGhz, governor, threads, load1, load5, procs, cpuTemp, ramUsed, ramTotal, cache, swapUsed, fans, gpu, vram, gpuClk, gpuTemp, gpuPower, cpuPower, down, up, rd, wr, diskPct, topProcs, kernel, shellName, packages, uptime }) }
        }
    }
}
