# Signed desktop release setup

The normal pull-request workflow creates **unsigned** Windows NSIS and macOS DMG artifacts for CI validation. It does not need signing credentials.

A separate manual workflow, **Church Streaming OS Signed Release**, creates signed installers only when the required certificates and credentials are configured.

## GitHub Actions secrets

Add these under Repository → Settings → Secrets and variables → Actions.

### Windows

- `WINDOWS_CSC_LINK`: base64-encoded PFX certificate, or a URL/path accessible to electron-builder.
- `WINDOWS_CSC_KEY_PASSWORD`: PFX password.

Use an Authenticode code-signing certificate issued to the publisher. Keep the PFX and password private; never commit either into the repository.

### macOS

- `MACOS_CSC_LINK`: base64-encoded Developer ID Application .p12 certificate, or a URL/path accessible to electron-builder.
- `MACOS_CSC_KEY_PASSWORD`: .p12 password.
- `APPLE_ID`: Apple Developer account email.
- `APPLE_APP_SPECIFIC_PASSWORD`: app-specific password for notarization.
- `APPLE_TEAM_ID`: Apple Developer Team ID.

The Apple account must have the appropriate paid Developer Program membership and a valid Developer ID Application certificate. The app is configured with the hardened runtime and the entitlements in `electron/entitlements.mac.plist`. electron-builder uses the Apple environment variables to submit the signed app for notarization.

## Run a release

1. Add the platform secrets above.
2. Open GitHub → Actions → **Church Streaming OS Signed Release**.
3. Select **Run workflow**.
4. Wait for both platform jobs to complete.
5. Download `church-streaming-signed-windows` and `church-streaming-signed-macos` artifacts and verify them on clean machines.

The workflow intentionally fails with a clear message if a required secret is missing. It does not silently publish unsigned files under a signed-release name.

## Local signing

electron-builder reads the same standard environment variables:

- Windows: `CSC_LINK`, `CSC_KEY_PASSWORD`
- macOS: `CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`

Then run `npm run package:win` or `npm run package:mac` from `apps/church-streaming`.

## Important

CI success proves compilation, automated tests and packaging only. Before distribution, launch the installers on supported Windows and macOS machines, verify OBS WebSocket and OpenLP Remote API connections on a trusted church LAN, and complete a real camera/audio/stream rehearsal. Notarization can fail because of certificate expiry, Apple account permissions, network outages or invalid entitlements; inspect the workflow logs and resolve those issues before distributing.
