// Test file: dashboard made of own building blocks (kit/) in the test stand. Not part of the shell.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.theme
import qs.services
import "kit" as Kit

ShellRoot {
    DashStats { id: st; active: dash.shown
        property var snap: ({ cpu, cores, ghz, maxGhz, governor, threads, load1, load5, procs, cpuTemp, ramUsed, ramTotal, cache, swapUsed, fans, gpu, vram, gpuClk, gpuTemp, gpuPower, cpuPower, down, up, rd, wr, diskPct, topProcs, kernel, shellName, packages, uptime }) }
    Kit.DashSurface { id: dash; stats: st.snap }
    Kit.ThemeStrip { id: themes }
    Kit.WallStrip { id: walls }
    IpcHandler {
        target: "probe"
        function toggle(): void { dash.toggle(); }
        function screen(k: string): void { (k === "themes" ? themes : walls).toggle(); }
        function theme(t: string): void { Theme.set(t); }
    }
}
