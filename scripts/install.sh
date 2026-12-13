#!/bin/sh
exec node "$(dirname "$0")/../bin/speak.cjs" install "$@"
