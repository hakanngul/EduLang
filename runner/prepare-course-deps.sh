#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  printf '%s\n' 'Kullanım: runner/prepare-course-deps.sh /mutlak/hedef/dizin' >&2
  exit 2
fi
case "$1" in
  /*) ;;
  *) printf '%s\n' 'Mutlak hedef yol gerekli.' >&2; exit 2 ;;
esac
if [ -e "$1" ]; then
  printf '%s\n' 'Yeni bir hedef dizin seç.' >&2
  exit 2
fi

source_dir=$(CDPATH= cd -- "$(dirname -- "$0")/course-deps" && pwd)
build_dir=$(mktemp -d)
trap 'rm -rf "$build_dir"' EXIT
cargo build --locked --release --manifest-path "$source_dir/Cargo.toml" --target-dir "$build_dir"
mkdir -m 755 "$1"
for file in "$build_dir"/release/deps/*.rlib "$build_dir"/release/deps/*.so; do
  [ -f "$file" ] || continue
  install -m 644 "$file" "$1/"
done
for name in tokio axum tower serde_json futures_core; do
  set -- "$1" "$1"/lib"$name"-*.rlib
  [ "$#" -eq 2 ] && [ -f "$2" ] || exit 1
  ln -s "$(basename "$2")" "$1/lib$name.rlib"
done
