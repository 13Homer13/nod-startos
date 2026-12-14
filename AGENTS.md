# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

- The upstream app lives in the `upstream-project` submodule (pinned to a `nod-v*` release tag); the three Dockerfiles at the root build from it with the package root as context, so every `COPY` is prefixed `upstream-project/`. Bumping upstream means moving the submodule pin, not editing files in it.
- `Dockerfile.workspace` installs `rtk` via `install-rtk.sh prebuilt`, which is an x86_64-only musl binary — an aarch64 build must switch that stage back to the cargo path (the upstream `Dockerfile.workspace` does) or it fails on `uname -m`.
- Every `apt-get` in these Dockerfiles carries `-o APT::Sandbox::User=root`; without it rootless podman builds (s9b) die with `E: setgroups 65534 failed`. Docker/buildkit do not need it.
- The Nod server launches workspace commands with `docker exec` (src/providers/docker/command.ts) and the browser worker listens on `/data/control.sock`; under StartOS there is no docker daemon inside the service, so the `nod` and `workspace` daemons start but agent tasks that need the workspace cannot run until that transport is ported. Both `nod` and `browser` mount `main/browser-data` at `/data` — the socket path is hardcoded, do not move either mount.
- TODO (transport port): upstream hardcodes plain `docker exec` launchers inside `createDefaultAdapters` (`src/server/composition.ts`), but both adapters already accept injectable `spawn` launchers (`WorkspaceCommandLauncher` / `BrowserBridgeLauncher`). Port plan: add an upstream opt-in (e.g. `NOD_EXEC_MODE=subcontainer`) that strips the `docker exec -i --user X <container>` argv prefix so the StartOS side can re-dispatch via `subcontainer.spawn()`/local `child_process`. Note the name regexes `^nod-workspace(-…)?$` / `^nod-browser(-…)?$` (command.ts:360, container-browser/index.ts:31) and that StartOS subcontainer names are debug-only, not container names. Interim alternative: run the bundled bridge from the shared `main/browser-data` volume and accept degraded workspace features.
- Keep `connect` from replacing an existing token; rotation belongs to `reset-auth-token` only. Upstream's sign-in cookie holds the token itself, so a rotating `connect` would sign out every other browser each time someone fetches the link.
