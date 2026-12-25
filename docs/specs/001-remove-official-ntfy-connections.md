# 001 — Remove runtime connections to the official ntfy provider

Status: Done.

## Goal

Keep this fork's local/self-hosted pub-sub behavior while removing automatic runtime
connections and fallbacks that send data to the official ntfy provider (`ntfy.sh`,
official subdomains, and staging infrastructure).

## Requirements

- No default, fallback, startup, background, telemetry, or update-check path may contact
  official ntfy infrastructure.
- Full topic URLs and explicitly configured self-hosted servers must keep working.
- Preserve the server's optional upstream forwarding logic; `upstream-base-url` already
  defaults to empty and only runs after explicit operator configuration.
- Treat official-domain occurrences in docs, error documentation links, test fixtures, and
  user-clicked links separately from runtime connections.

## Decisions and changes

- `client/config.go`: `DefaultBaseURL` is empty. Short CLI topic names require an explicit
  `default-host`; explicitly configured `default-host` and full URLs still work.
- `client/client.go`: returns a clear error for bare topics without a configured host and
  updates examples/comments accordingly.
- `web/src/components/SubscribeDialog.jsx`: removed the hardcoded `https://ntfy.sh`
  suggestion; suggested servers now come only from the user's configured subscriptions.
- `tools/loadgen/main.go`, `tools/loadtest/main.go`: removed `https://staging.ntfy.sh`
  defaults; a target URL is now required.
- `cmd/serve.go`, `cmd/subscribe.go`, `client/client.yml`, `server/server.yml`,
  `docs/internal/cli.md`: updated misleading guidance while keeping runtime configuration
  semantics intact.
- Added focused tests in `client/client_test.go`, `client/config_test.go`, and
  `server/config_test.go`.

## Verified behavior

- `go test ./client` — passed.
- `go test ./server -run 'TestConfig_New|TestServer_UpstreamBaseURL'` — passed.
- `go test ./cmd` — passed.
- Web unit tests and lint — passed.
- Load tools reject a missing target URL instead of contacting staging.

## Deliberate boundary

Explicitly typed official URLs can still be configured (`default-host`, a full topic URL,
or `upstream-base-url`). This is an explicit operator/bot choice, not a default or hidden
path. Blocking official hosts outright would be a separate policy change.
