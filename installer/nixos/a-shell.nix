# A-Shell fuer NixOS - Systemteil. install.sh kopiert diese Datei nach
# /etc/nixos/a-shell/ und schreibt daneben auswahl.nix (die gewaehlten
# Kompositoren). In configuration.nix:   imports = [ ./a-shell/a-shell.nix ];
#
# Die Konfigurationen im Home (Shell, Kompositoren, kitty) legt install.sh
# als Symlinks an - dafuer braucht es kein home-manager.
#
# Auf NixOS laeuft die Shell mit Quickshell und Python aus nixpkgs statt
# der eingefrorenen Arch-Laufzeit (die passt nicht zum Nix-Store).
{ pkgs, lib, ... }:
let
  wahl = import ./auswahl.nix;
  hat = w: builtins.elem w wahl;
in
{
  # Schutzschichten (install.sh legt sicherheit.nix nur an, wenn gewuenscht)
  imports = if builtins.pathExists ./sicherheit.nix then [ ./sicherheit.nix ] else [ ];

  programs.hyprland.enable = hat "hyprland";
  programs.niri.enable = hat "niri";
  programs.sway = lib.mkIf (hat "sway" || hat "swayfx") {
    enable = true;
    package = if hat "swayfx" then pkgs.swayfx else pkgs.sway;
  };
  programs.labwc.enable = hat "labwc";
  programs.wayfire.enable = hat "wayfire";
  # MangoWC ist nicht in nixpkgs. Es bringt ein eigenes Flake mit NixOS-Modul
  # mit (github:DreamMaoMao/mangowc) - dort "programs.mango.enable = true".

  environment.systemPackages = with pkgs; [
    quickshell python3 kitty wl-clipboard grim ffmpeg libarchive
  ] ++ lib.optionals (hat "niri") [ xwayland-satellite ];

  services.pipewire = {
    enable = true;
    alsa.enable = true;
    pulse.enable = true;
    wireplumber.enable = true;
  };
  security.polkit.enable = true;
  xdg.portal = {
    enable = true;
    extraPortals = [ pkgs.xdg-desktop-portal-gtk ]
      ++ lib.optionals (hat "mango" || hat "sway" || hat "swayfx" || hat "labwc" || hat "wayfire")
        [ pkgs.xdg-desktop-portal-wlr ];
  };
}
