// Pruefdatei: native Flaechen des Designs einzeln im Pruefstand (qs ipc call probe toggle <art>). Nicht Teil der Shell.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.theme
import qs.design

ShellRoot {
    NativeSurface { id: dash; kind: "dashboard"; sceneId: Theme.current }
    NativeSurface { id: themes; kind: "themes"; sceneId: Theme.current }
    NativeSurface { id: wall; kind: "wallpaper"; sceneId: Theme.current }
    NativeSurface { id: lock; kind: "lock"; sceneId: Theme.current }
    IpcHandler {
        target: "probe"
        function toggle(k: string): void { ({ dashboard: dash, themes: themes, wallpaper: wall, lock: lock })[k].toggle(); }
        function theme(t: string): void { Theme.set(t); }
    }
}
