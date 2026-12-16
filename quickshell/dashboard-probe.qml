// Test file: dashboard alone in the test stand (qs ipc call probe toggle). Not part of the shell.
import Quickshell
import Quickshell.Io
import QtQuick
import qs.dashboard

ShellRoot {
    Dashboard { id: dash }
    IpcHandler {
        target: "probe"
        function toggle(): void { dash.toggle(); }
        function state(): string { return JSON.stringify(dash.q) + " open=" + dash.open; }
    }
}
