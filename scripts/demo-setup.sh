#!/usr/bin/env bash
# Spec 005: sets up the two repos for the before/after demo. The maintainer runs the prompt and takes the
# screenshots (spec 005: the outputs are never written by an agent); see public/demo/README.md for the steps.
#
#   scripts/demo-setup.sh [target-dir]      # default: ../fitzone-demo
#
# Both repos start from the kit's fictional fitzone-booking example (read from kit/, never changed):
#   before/  README.md only, as a typical repo has
#   after/   README.md plus the kit's docs (PROJECT.md, AGENTS.md, CLAUDE.md, DESIGN.md, docs/)
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
src="$root/kit/examples/fitzone-booking"
target="${1:-$root/../fitzone-demo}"

[ -f "$src/PROJECT.md" ] || { echo "demo-setup: $src is missing; run: git submodule update --init" >&2; exit 1; }
[ -e "$target" ] && { echo "demo-setup: $target already exists; remove it or pass another folder" >&2; exit 1; }

mkdir -p "$target/before" "$target/after"
cp "$src/README.md" "$target/before/"
cp -R "$src/." "$target/after/"

for side in before after; do
  (
    cd "$target/$side"
    git init -q
    git add -A
    git -c user.name=demo -c user.email=demo@example.com commit -qm "fitzone-booking ($side)"
  )
done

cat <<MSG
Ready: $target/before (README only) and $target/after (README + the kit's docs).
Kit: $(git -C "$root/kit" describe --tags --always)

Run the same prompt in each, same model, in plan mode (steps in public/demo/README.md):
  Add a page where members book a class and pay for it.
MSG
