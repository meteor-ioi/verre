---
trigger: always_on
description: Require macOS DMG installer packaging to run on GitHub Actions instead of locally.
---

# DMG Packaging Policy

- Never build macOS `.dmg` or desktop installer bundles locally (do not run `tauri build` or `pnpm dlx @tauri-apps/cli build` on the local machine).
- Always package new DMG installers via GitHub Actions on `meteor-ioi/verre` (remote `origin`): commit and push the target branch (`feat/local-custom`) so `.github/workflows/build-custom.yml` builds the custom macOS ARM64 DMG and uploads it as an artifact.
- Verify web checks (`pnpm --dir apps/web typecheck`, `check:i18n`, `test`, `build`) locally before pushing so the cloud build does not fail on avoidable frontend errors.
- Never commit or push the local `[profile.dev]` diff in `Cargo.toml` or untracked `docs/plans/`.
