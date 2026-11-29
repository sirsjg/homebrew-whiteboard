# Whiteboard for Homebrew

A personal Homebrew tap for [Whiteboard](https://github.com/sirsjg/whiteboard), a local Mac whiteboard with live iPad and iPhone sync.

**Prepared; waiting for the first signed and Apple-notarized release.** No cask is published yet. The old v0.1.0 installers have been withdrawn. Homebrew does not bypass macOS Gatekeeper.

## Install when available

Once the first cask update is merged:

```sh
brew install --cask sirsjg/whiteboard/whiteboard
```

Homebrew selects the Apple Silicon or Intel archive, checks its SHA-256 checksum, and installs `Whiteboard.app` in Applications. Requires macOS 13.5 or later. If you have an old manual copy, quit it and move that app bundle to the Trash first. Keep your Application Support data.

## Update

Quit Whiteboard, then run:

```sh
brew update
brew upgrade --cask sirsjg/whiteboard/whiteboard
```

This updates the app through Homebrew. It does not add an automatic updater inside Whiteboard.

## Remove

```sh
brew uninstall --cask sirsjg/whiteboard/whiteboard
```

Your boards remain in `~/Library/Application Support/local.steve.whiteboard/data`. This cask has no command to delete your boards.

## How releases reach this tap

The [cask workflow](.github/workflows/update.yml) checks for stable Whiteboard releases daily and on manual dispatch. It waits for `whiteboard-homebrew.json`, which the app pipeline publishes only after both architectures pass signing, notarization, Gatekeeper and checksum checks. It ignores draft, prerelease and withdrawn legacy downloads.

The updater validates the expected Developer Team ID, version, archive URLs and per-architecture checksums, then opens a pull request. **Only `sirsjg` may update `main`**, so updates require the owner's merge. No cross-repository token or Apple credentials are stored in this tap. Its workflow token can push the update branch and open a PR, but cannot update `main`.

To check for a release now, run **Actions → Homebrew cask → Run workflow**, or run `npm run update` locally with Node.js 22. Run `npm test` to check the updater. The first successful update creates `Casks/whiteboard.rb`; there is deliberately no placeholder installer.

MIT licensed; see [LICENSE](LICENSE).
