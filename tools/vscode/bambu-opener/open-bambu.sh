#!/bin/bash
# Open local 3MF projects in Bambu Studio on macOS.
set -eu
if [ "$#" -eq 0 ]; then
  echo "Usage: $0 project.3mf [more.3mf ...]" >&2
  exit 2
fi
for file in "$@"; do
  case "$file" in
    *.[3][mM][fF]) ;;
    *) echo "Expected a .3mf file: $file" >&2; exit 2 ;;
  esac
  if [ ! -f "$file" ] || [ ! -r "$file" ]; then
    echo "Cannot read $file" >&2
    exit 1
  fi
done
for file in "$@"; do
  case "$file" in
    /*) ;;
    *) file="$PWD/$file" ;;
  esac
  /usr/bin/open -b com.bambulab.bambu-studio "$file"
done
