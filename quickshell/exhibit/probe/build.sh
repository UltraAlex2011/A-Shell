#!/bin/sh
# Builds the exhibit wall's helpers statically into ../bin (only libc/libm, so
# sie Systemupdates ueberleben). Die fertigen Programme liegen im Repo.
set -e
cd "$(dirname "$0")"
mkdir -p ../bin
gcc -O2 -static -s -Wall -Wextra -o ../bin/sysprobe sysprobe.c
gcc -O2 -static -s -Wall -Wextra -o ../bin/spectrum spectrum.c -lm
echo "gebaut: $(cd ../bin && pwd)"
