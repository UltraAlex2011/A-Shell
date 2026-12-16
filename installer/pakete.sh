# Package names per distro - read by install.sh (not a program of its own).
#
#   pakete <distro> <teil>    -> package list on stdout
#
# Teile: basis, hyprland, niri, mango, sway, swayfx, labwc, wayfire.
# Arch: what is not in the official repositories is built by install.sh from the
# AUR. The shell itself (Quickshell + Qt + Python + ffmpeg/grim/bsdtar)
# brings its frozen runtime on Arch - that is why they are missing there.
# Gentoo: category/name; the ones with "guru:" in front are in the GURU overlay.

pakete() {
    case "$1:$2" in
        arch:basis) echo "kitty pipewire pipewire-pulse wireplumber wl-clipboard
            xdg-desktop-portal xdg-desktop-portal-gtk polkit" ;;
        arch:hyprland) echo "hyprland xdg-desktop-portal-hyprland hyprpolkitagent" ;;
        arch:niri)     echo "niri xdg-desktop-portal-gnome xwayland-satellite" ;;
        arch:mango)    echo "mangowm-git xdg-desktop-portal-wlr" ;;
        arch:sway)     echo "sway xdg-desktop-portal-wlr" ;;
        arch:swayfx)   echo "swayfx xdg-desktop-portal-wlr" ;;
        arch:labwc)    echo "labwc xdg-desktop-portal-wlr" ;;
        arch:wayfire)  echo "wayfire xdg-desktop-portal-wlr" ;;

        gentoo:basis) echo "x11-terms/kitty media-video/pipewire media-video/wireplumber
            gui-apps/wl-clipboard sys-apps/xdg-desktop-portal
            sys-apps/xdg-desktop-portal-gtk sys-auth/polkit guru:gui-apps/quickshell
            dev-lang/python gui-apps/grim media-video/ffmpeg app-arch/libarchive" ;;
        gentoo:hyprland) echo "gui-wm/hyprland gui-libs/xdg-desktop-portal-hyprland" ;;
        gentoo:niri)     echo "guru:gui-wm/niri sys-apps/xdg-desktop-portal-gnome guru:gui-apps/xwayland-satellite" ;;
        gentoo:mango)    echo "guru:gui-wm/mangowc gui-libs/xdg-desktop-portal-wlr" ;;
        gentoo:sway)     echo "gui-wm/sway gui-libs/xdg-desktop-portal-wlr" ;;
        gentoo:swayfx)   echo "guru:gui-wm/swayfx gui-libs/xdg-desktop-portal-wlr" ;;
        gentoo:labwc)    echo "gui-wm/labwc gui-libs/xdg-desktop-portal-wlr" ;;
        gentoo:wayfire)  echo "gui-wm/wayfire gui-libs/xdg-desktop-portal-wlr" ;;
    esac
}

# How to start the compositor from a console (for the final message)
startbefehl() {
    case "$1" in
        hyprland) echo "start-hyprland   (aeltere Versionen: Hyprland)" ;;
        niri)     echo "niri-session" ;;
        mango)    echo "mango" ;;
        sway|swayfx) echo "sway" ;;
        labwc)    echo "labwc" ;;
        wayfire)  echo "wayfire" ;;
    esac
}
