# 011 — Expose local Bifrostfy on LAN and Tailscale

Status: Done.

## Goal

Make the local Bifrostfy instance respond on localhost, the LAN address and the Tailscale
interface without exposing it on unrelated Docker/libvirt bridges.

## Configuration

- Local server config: `~/.local/share/ntfy-bifrost/server.yml`.
- Keep `base-url` unchanged (`http://localhost:2586`); the web app uses the browser origin
  when `base_url` is empty in `config.js`.
- Update `listen-http` from `127.0.0.1:2586` to the explicit list:
  `127.0.0.1:2586,192.168.15.8:2586,100.89.69.28:2586`.
  - `127.0.0.1` keeps localhost working on this PC.
  - `192.168.15.8` exposes it on the LAN.
  - `100.89.69.28` exposes it on the Tailscale interface.
  - No `0.0.0.0` binding, so Docker/libvirt bridges are not opened.
- Keep existing auth controls (`auth-file`, `deny-all`, `enable-login`, `require-login`,
  reservations, signup disabled) and data paths unchanged.
- Restart the existing `systemd --user` service `bifrostfy.service` after the config change.

## Verification

- Confirm `ss -ltnp` shows listeners on all three addresses and port `2586`.
- Request `/v1/health` on localhost, LAN and Tailscale addresses and confirm HTTP 200
  `{"healthy":true}`.
- Confirm anonymous publish remains HTTP 403 under the auth policy.
- Check service status/logs for a clean restart.

## Result

- Updated `listen-http` to `127.0.0.1:2586,192.168.15.8:2586,100.89.69.28:2586`
  (backup at `~/.local/share/ntfy-bifrost/server.yml` remains mode `0600`).
- Restarted `systemctl --user restart bifrostfy.service`; service active and PID `955911`.
- Verified `ss -ltnp` listeners on all three addresses only.
- Verified `/v1/health` returns `{"healthy":true,"role":"active"}` on localhost, LAN
  (`http://192.168.15.8:2586`) and Tailscale (`http://100.89.69.28:2586`).
- Verified `/docs/` returns HTTP 200 (26,072 bytes) through LAN and Tailscale.
- Verified anonymous publish returns HTTP 403 on both LAN and Tailscale.
- Local web config keeps `base_url` empty in `config.js`, so the browser uses the address
  it was opened with; `base-url` in `server.yml` remains unchanged.
