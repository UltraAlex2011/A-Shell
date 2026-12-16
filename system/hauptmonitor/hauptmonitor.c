/* hauptmonitor: setzt in Xwayland den Hauptmonitor (RandR "primary").
 *
 * Warum: Wine/Proton und viele X11-Spiele starten auf dem primaeren
 * Ausgang. Xwayland setzt keinen, dann nimmt Wine den ersten in der
 * Liste - hier den Zweitmonitor. Das Programm setzt den gewuenschten
 * Ausgang und wiederholt das bei jeder Ausgangsaenderung (Anstecken,
 * Modus-Wechsel), weil Xwayland den Wert dabei verwerfen kann.
 *
 * Aufruf: hauptmonitor AUSGANG   (z.B. DP-3; laeuft bis Xwayland endet)
 *         hauptmonitor -1 AUSGANG (einmal setzen und beenden)
 */
#include <stdio.h>
#include <string.h>
#include <X11/Xlib.h>
#include <X11/extensions/Xrandr.h>

static int set_primary(Display *dpy, Window root, const char *name)
{
    XRRScreenResources *res = XRRGetScreenResourcesCurrent(dpy, root);
    if (!res)
        return 0;
    int found = 0;
    for (int i = 0; i < res->noutput && !found; i++) {
        XRROutputInfo *info = XRRGetOutputInfo(dpy, res, res->outputs[i]);
        if (info && strcmp(info->name, name) == 0) {
            found = 1;
            if (XRRGetOutputPrimary(dpy, root) != res->outputs[i])
                XRRSetOutputPrimary(dpy, root, res->outputs[i]);
        }
        if (info)
            XRRFreeOutputInfo(info);
    }
    XRRFreeScreenResources(res);
    XFlush(dpy);
    return found;
}

int main(int argc, char **argv)
{
    int once = argc == 3 && strcmp(argv[1], "-1") == 0;
    if (argc != 2 && !once) {
        fprintf(stderr, "Aufruf: hauptmonitor [-1] AUSGANG\n");
        return 2;
    }
    const char *name = argv[argc - 1];

    Display *dpy = XOpenDisplay(NULL);
    if (!dpy) {
        fprintf(stderr, "hauptmonitor: no X server (Xwayland) reachable\n");
        return 1;
    }
    int ev_base, err_base;
    if (!XRRQueryExtension(dpy, &ev_base, &err_base)) {
        fprintf(stderr, "hauptmonitor: X server without RandR\n");
        return 1;
    }
    Window root = DefaultRootWindow(dpy);
    if (!set_primary(dpy, root, name))
        fprintf(stderr, "hauptmonitor: output %s not there right now, waiting\n", name);
    if (once)
        return 0;

    XRRSelectInput(dpy, root, RROutputChangeNotifyMask | RRScreenChangeNotifyMask);
    for (;;) {
        XEvent ev;
        XNextEvent(dpy, &ev); /* endet das Programm, wenn Xwayland weg ist */
        XRRUpdateConfiguration(&ev);
        set_primary(dpy, root, name);
    }
}
