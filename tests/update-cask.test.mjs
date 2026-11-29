import test from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import {
  renderCask,
  selectRelease,
  updateCask,
} from "../scripts/update-cask.mjs";
const release = (version) => ({
  tag_name: `v${version}`,
  draft: false,
  prerelease: false,
  assets: [{ name: "whiteboard-homebrew.json" }],
});
const manifest = (version) => ({
  schemaVersion: 1,
  version,
  notarized: true,
  teamId: "Y35XDMQK6U",
  minimumMacOS: "13.5",
  artifacts: {
    arm64: {
      sha256: "a".repeat(64),
      url: `https://github.com/sirsjg/whiteboard/releases/download/v${version}/Whiteboard-${version}-macos-apple-silicon.zip`,
    },
    x64: {
      sha256: "b".repeat(64),
      url: `https://github.com/sirsjg/whiteboard/releases/download/v${version}/Whiteboard-${version}-macos-intel.zip`,
    },
  },
});
test("withdrawn installers, drafts and prereleases never enter the stable tap", () => {
  assert.equal(
    selectRelease([
      { ...release("0.1.0"), assets: [] },
      { ...release("0.2.0"), draft: true },
      { ...release("0.3.0"), prerelease: true },
    ]),
    null,
  );
  assert.equal(
    selectRelease([release("0.9.0"), release("0.10.0"), release("0.2.0")])
      .tag_name,
    "v0.10.0",
  );
});
test("cask uses exact per-architecture checksums and preserves user boards", () => {
  const cask = renderCask(manifest("0.1.1"), "v0.1.1");
  assert.match(cask, /arch arm: "apple-silicon", intel: "intel"/);
  assert.match(cask, /app "Whiteboard.app"/);
  assert.ok(cask.includes("a".repeat(64)) && cask.includes("b".repeat(64)));
  assert.doesNotMatch(cask, /no-quarantine|xattr|zap|:no_check|auto_updates/);
});
test("untrusted signers, unsigned builds, injected URLs and mismatched versions are rejected", () => {
  for (const change of [
    { notarized: false },
    { teamId: "OTHER" },
    { version: "0.1.0" },
    { minimumMacOS: "10.0" },
  ])
    assert.throws(
      () => renderCask({ ...manifest("0.1.1"), ...change }, "v0.1.1"),
      /notarized/,
    );
  const bad = manifest("0.1.1");
  bad.artifacts.arm64.url = "https://example.com/untrusted.zip";
  assert.throws(() => renderCask(bad, "v0.1.1"), /archive/);
  assert.throws(
    () => renderCask(manifest("0.1.1"), 'v0.1.1";system("no")'),
    /notarized/,
  );
});
test("updates are idempotent and reject downgrades without changing the current cask", async () => {
  const root = await fs.mkdtemp(path.join(tmpdir(), "whiteboard-tap-"));
  try {
    const fetchJSON = async (url) =>
      url.includes("api.github.com") ? [release("0.1.1")] : manifest("0.1.1");
    assert.equal((await updateCask(root, { fetchJSON })).changed, true);
    assert.equal((await updateCask(root, { fetchJSON })).changed, false);
    const content = await fs.readFile(
      path.join(root, "Casks/whiteboard.rb"),
      "utf8",
    );
    const older = async (url) =>
      url.includes("api.github.com") ? [release("0.1.0")] : manifest("0.1.0");
    await assert.rejects(updateCask(root, { fetchJSON: older }), /downgrade/);
    assert.equal(
      await fs.readFile(path.join(root, "Casks/whiteboard.rb"), "utf8"),
      content,
    );
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
