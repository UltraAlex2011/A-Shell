#!/bin/sh
# Startet das eigene FileChooser-Portal (scripts/dateiwahl.py). D-Bus ruft
# dieses Skript ueber die Dienstdatei auf, die verlinken.sh schreibt.
exec "$HOME/.config/quickshell/scripts/py" "$HOME/.config/quickshell/scripts/dateiwahl.py"
