# 010 — PC release packaging and `/docs` route diagnosis

Status: Done.

## Goal

Verify why `/docs` opened blank on the local preview server, ensure the documented release
build includes documentation, and publish the Bifrostfy PC branch release artifacts.

## `/docs` diagnosis

- The local preview binary was built after `make cli-deps-static-sites`, which only creates a
  zero-byte `server/docs/index.html` placeholder so `go:embed docs` compiles.
- `/docs` correctly redirects to `/docs/`, and the embedded filesystem then served the
  zero-byte placeholder, producing a blank page (HTTP 200 with no content).
- `make docs` builds the MkDocs site into `server/docs`; the release target already depends on
  `docs` before GoReleaser builds the server, so release binaries must embed the built site.
- Local verification must build docs first, then rebuild the server binary and check that
  `/docs/` returns the MkDocs HTML rather than the placeholder.

## Scope

- Build documentation into `server/docs` with the project MkDocs configuration.
- Rebuild the local preview server and verify `/docs` redirects/renders the documentation.
- Commit and push branch `bifrost` to `Oliveir4Matheus/bifrostfy`.
- Build PC release artifacts from the committed branch with the built web app and docs
  embedded, then publish a GitHub release and tag for the Bifrostfy PC branch.
- Keep release artifacts outside git; do not commit `server/docs`, `dist`, `build`, `venv`,
  or signing secrets.

## Verification

- Built MkDocs site with `mkdocs build` into `server/docs` (26,072-byte index.html).
- Rebuilt local preview binary and restarted `127.0.0.1:2586`: `/docs/` returns HTTP 200
  with MkDocs HTML (title `ntfy`) and non-zero length.
- Web tests: 146 passed; ESLint 0 errors (8 pre-existing warnings); Prettier check passed;
  production/PWA build passed.
- Built release binary with `GOTOOLCHAIN=go1.27.5` (version `2.39.0-bifrostfy.1`); smoke
  test on port `12587` returned `/docs/` HTTP 200 (26,072 bytes) and `/` HTTP 200 (5,581
  bytes).
- Branch `bifrost` pushed to `Oliveir4Matheus/bifrostfy`; tag
  `v2.39.0-bifrostfy.1` pushed; GitHub release published:
  https://github.com/Oliveir4Matheus/bifrostfy/releases/tag/v2.39.0-bifrostfy.1
  with `bifrostfy_2.39.0-bifrostfy.1_linux_amd64.tar.gz` (sha256
  `8111ceb684dfda9e8e1d429c1c89c6779aff06ae5a8c865aa8108a5e58870ef3`) and
  `checksums.txt`.
