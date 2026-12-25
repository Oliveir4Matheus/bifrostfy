# 006 — Bifrostfy CLI command and binary rename

Status: Done.

## Goal

Rename the user-facing server/client CLI command from `ntfy` to `bifrostfy` across the
server fork and the Android fork's command-facing deep links, without changing persisted
data, services, configuration locations, or internal package identifiers unnecessarily.

## Scope

### Server / CLI repository (`bifrostfy`)

- Change the CLI application name, usage/help text, examples, version banner, and command
  hints/errors from `ntfy ...` to `bifrostfy ...`.
- Rename built/installable CLI binaries and container entrypoints from `ntfy` to
  `bifrostfy`:
  - `Makefile` manual build outputs, install targets, and e2e test binary;
  - `.goreleaser.yml` release binaries and universal binary template;
  - `Dockerfile` / `Dockerfile-build` binary path and entrypoint;
  - systemd/OpenRC service `ExecStart` commands and service descriptions.
- Update affected command assertions in Go tests and user-facing CLI references in the
  repository documentation.
- Preserve existing compatibility-sensitive identifiers:
  - `NTFY_*` environment variables and flag configuration keys;
  - configuration/data paths (`/etc/ntfy`, `/var/lib/ntfy`, `/var/cache/ntfy`,
    `/run/ntfy`, `~/.config/ntfy`, `%AppData%\ntfy`, etc.);
  - Go module/package paths (`heckel.io/ntfy/v2`), IndexedDB name, web URLs, and existing
    systemd package/service file names;
  - server API, protocol headers, error codes, and persisted databases.

### Android repository (`ntfy-android`)

- Change the app's user-facing topic deep-link command/scheme from `ntfy://` to
  `bifrostfy://` in the manifest and source comments.
- Update the Android spec to reflect the explicit scheme change; keep `applicationId`,
  package names, database, backups, preference keys, UnifiedPush contract, and broadcast
  action package identifiers unchanged.

## Design

- `cmd/app.go` becomes the single source of truth for the CLI name (`bifrostfy`).
- String updates are applied only to command/help/error/documentation occurrences; URLs,
  environment variables, config paths, and package identifiers are protected.
- Binary names change consistently across build, packaging, container and service
  entrypoints so installed commands are `bifrostfy serve`, `bifrostfy publish`,
  `bifrostfy subscribe`, `bifrostfy user`, etc.
- The Android manifest advertises `bifrostfy://` links; legacy `ntfy://` links are
  intentionally retired as part of the requested command rename.

## Implementation summary

- `main.go`, `cmd/app.go`, all CLI command definitions and error hints now expose the
  `bifrostfy` binary/command, including examples and version/help output.
- Server-side password-hash error hints and startup identity now say `bifrostfy`.
- Makefile build/install outputs, GoReleaser binary templates, Dockerfiles, systemd/OpenRC
  `ExecStart` lines and the Playwright e2e server binary use `bifrostfy`; config paths,
  `NTFY_*` env vars, service file names, packages and protocol identifiers were preserved.
- Command examples in repository documentation were updated to `bifrostfy ...`.
- Android manifest/source now use the `bifrostfy://` deep-link scheme; internal package,
  database, backup, preference and broadcast action contracts remain unchanged.

## Verification

- Built `/tmp/ntfy-bifrost-preview/bifrostfy` and verified `--help`, `serve --help`,
  `publish --help`, and `user add --help` show `bifrostfy` commands and hints.
- `go test ./cmd ./user` passed; `go test ./server -run '^$'` compiled the server package;
  `gofmt -l` on changed Go files was clean.
- Local instance restarted on `127.0.0.1:2586` with the new binary: `/v1/health` returned
  `healthy:true` and anonymous publish returned HTTP 403 under the existing private config.
- Android: manifest XML valid; `./gradlew :app:testFdroidDebugUnitTest :app:assembleFdroidDebug
  --no-daemon` passed.
