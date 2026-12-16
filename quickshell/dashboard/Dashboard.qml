// Dashboard (SUPER+SHIFT+D): made of own building blocks (kit/DashSurface) in the design's look, grows out of
// the island. Measurements from services/DashStats, only while it is open.
import Quickshell
import QtQuick
import qs.services
import "../kit" as Kit

Scope {
    id: root
    property var island: null           // the island the dashboard turns into
    function toggle() { surf.toggle(); }
    // open the detail view of a tile directly (cpu, ram, gpu, temp, net, disk, proc)
    function detail(k) { surf.detail(k); }
    function closeDetail() { return surf.closeDetail(); }
    signal lockRequested()              // Energie: SPERREN

    DashStats { id: stats; active: surf.shown }
    Kit.DashSurface {
        id: surf
        island: root.island
        onLockRequested: root.lockRequested()
        stats: ({ cpu: stats.cpu, cores: stats.cores, ghz: stats.ghz, maxGhz: stats.maxGhz, governor: stats.governor, threads: stats.threads,
            load1: stats.load1, load5: stats.load5, procs: stats.procs, cpuTemp: stats.cpuTemp, ramUsed: stats.ramUsed, ramTotal: stats.ramTotal,
            cache: stats.cache, swapUsed: stats.swapUsed, fans: stats.fans, gpu: stats.gpu, vram: stats.vram, gpuClk: stats.gpuClk, gpuTemp: stats.gpuTemp,
            gpuPower: stats.gpuPower, cpuPower: stats.cpuPower, down: stats.down, up: stats.up, rd: stats.rd, wr: stats.wr, diskPct: stats.diskPct,
            topProcs: stats.topProcs, kernel: stats.kernel, shellName: stats.shellName, packages: stats.packages, uptime: stats.uptime })
    }
}
