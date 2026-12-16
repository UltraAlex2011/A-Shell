// Pruefdatei: Sitzungssperre im Pruefstand (qs ipc call probe lock / unlock). Nicht Teil der Shell.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.design

ShellRoot {
    LockScreen { id: ls }
    IpcHandler {
        target: "probe"
        function lock(): void { ls.lock(); }
        function unlock(): void { ls.unlock(); }
        function auth(pw: string): void { ls.auth(pw, (ok) => console.log("PAM-ERGEBNIS", ok)); }
    }
}
