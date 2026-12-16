#!/bin/sh
# Tastenkuerzel -> Shell:  ipc.sh launcher toggle  |  ipc.sh session toggle
HIER=$(dirname "$(realpath "$0")")
exec "$HIER/qs" ipc -p "$(realpath "$HIER/../shell.qml")" call "$@"
