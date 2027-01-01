#!/usr/bin/env bash
# Vercel's Ignored Build Step for the website and Storybook: exit 0 skips the build, 1 builds.
# The owner's own pushes get no preview; a contributor's pull request does, once approved.
if [ "$VERCEL_ENV" = preview ] && [ "$VERCEL_GIT_COMMIT_AUTHOR_LOGIN" = Timonwa ]; then exit 0; fi
# A deploy hook or a redeploy builds a commit again, so one over ten minutes old was asked for.
if [ "$VERCEL_ENV" = production ] && [ $(($(date +%s) - $(git log -1 --format=%ct))) -gt 600 ]; then exit 1; fi
# Otherwise build only when the commit touches a path the app reads, passed as arguments.
git diff --quiet HEAD^ HEAD -- "$@"
