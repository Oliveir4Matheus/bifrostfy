# 010 — PC release packaging and `/docs` route diagnosis

Status: In progress.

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

- `/docs/` returns HTTP 200 with MkDocs HTML and a non-zero content length.
- Web tests, lint and formatting checks pass.
- Server build compiles with embedded docs/web assets; release archive contains the
  `bifrostfy` binary and checksums.
- GitHub branch, tag and release are verified with `git ls-remote` and `gh release view`.
