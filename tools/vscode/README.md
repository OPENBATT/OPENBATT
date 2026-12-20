# VS Code openers

Double-click a supported local file in a trusted VS Code workspace to open it in the desktop application. Install each application separately. The extensions support Linux, macOS and Windows.

| Extension | File | Default editor ID |
| --- | --- | --- |
| [Open in Bambu Studio](bambu-opener/) | `.3mf` | `openbatt.bambuOpener` |
| [Open in SolidCraft](solidcraft-opener/) | `.sc` | `openbatt.solidcraftOpener` |

The individual guides cover editor preferences and Linux executable settings. Disable any previous `openbatt-local` opener for the same file type before trying the public build.

## Build and review

From this folder with Node.js 24, run the following commands.

```sh
npm ci --ignore-scripts
node --test test.cjs
for app in bambu-opener solidcraft-opener; do
  (cd "$app" && ../node_modules/.bin/vsce package --no-dependencies --skip-license -o "../$app.vsix")
done
```

The tests simulate platform launchers. For a desktop check, install the packages via **Extensions → Install from VSIX**. Try the Explorer menu, Open With and double-click opening on a local file whose path contains spaces. Check that setting a VS Code user association to the Text Editor (`default`) keeps the file in VS Code. Confirm the launcher opens the correct file once, leaves unrelated tabs open and reports a missing application clearly.

## Maintainers

[The workflow](../../.github/workflows/publish.yml) builds both packages on relevant pull requests and main updates. Download the `openers` artifact from the run and extract the VSIX files for testing. Keep generated binaries out of Git.

Configure Marketplace Trusted Publishing for publisher `OPENBATT`, owner `OPENBATT`, repository `OPENBATT`, workflow `publish.yml` and no environment. Limit the trust policy to main if available. Protect workflow changes through review.

Bump the version in each changed extension manifest before a subsequent release. After testing, use **Actions → VS Code openers → Run workflow** on main. The default only builds. Choose one extension to publish its exact packaged artifact with GitHub OIDC. Run separately for the other extension if needed. Each version can only be published once.
