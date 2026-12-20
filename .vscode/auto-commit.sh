#!/usr/bin/env bash

set -u

repo_root="$(git -C "$(dirname "$0")/.." rev-parse --show-toplevel)" || {
  printf 'Automatic commit watcher: unable to find the Git repository.\n' >&2
  exit 1
}

cd "$repo_root" || exit 1

watch_exclude='(^|/)\.git(/|$)'

while true; do
  inotifywait -q -r -e close_write,moved_to,create,delete \
    --exclude "$watch_exclude" . >/dev/null 2>&1 || {
      printf 'Automatic commit watcher: file watch failed.\n' >&2
      sleep 5
      continue
    }

  sleep 2

  while inotifywait -q -t 1 -r -e close_write,moved_to,create,delete \
    --exclude "$watch_exclude" . >/dev/null 2>&1; do
    sleep 1
  done

  git add -A || {
    printf 'Automatic commit watcher: git add failed.\n' >&2
    continue
  }

  git diff --cached --quiet && continue

  git commit -m "Automatic commit" \
    -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>" || {
      printf 'Automatic commit watcher: git commit failed.\n' >&2
    }
done
