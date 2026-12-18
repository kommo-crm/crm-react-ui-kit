#!/bin/bash

rm -f .env.docker
touch .env.docker

PLAYWRIGHT_VERSION="1.47.0"

echo "IMAGE=mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-focal" >> .env.docker;

while [[ $# -gt 0 ]]; do
  case "$1" in
      -u)
        echo "UPDATE_SNAPSHOTS_FLAG=-u" >> .env.docker
        ;;
      -g)
        shift
        # The name goes into .env.docker and a shell command as is: these characters would change it.
        if [[ "$1" == *[\'\"\$\#\\\`[:cntrl:]]* ]]; then
          echo "The name after -g cannot contain quotes, \$, #, a backslash, a backtick or a control character such as a line break: $1" >&2
          exit 1
        fi
        echo "GREP_FLAG=-g '$1'" >> .env.docker
        ;;
  esac
  shift
done
