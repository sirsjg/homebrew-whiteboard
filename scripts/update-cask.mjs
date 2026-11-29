import { promises as fs } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const repository = "sirsjg/whiteboard";
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
function compare(a, b) {
  for (let i = 0; i < 3; i++) {
    const left = BigInt(a.split(".")[i]),
      right = BigInt(b.split(".")[i]);
    if (left !== right) return left > right ? 1 : -1;
  }
  return 0;
}
export function selectRelease(releases) {
  return (
    releases
      .filter(
        (release) =>
          !release.draft &&
          !release.prerelease &&
          typeof release.tag_name === "string" &&
          stableVersion.test(release.tag_name.slice(1)) &&
          release.tag_name.startsWith("v") &&
          release.assets?.some(
            (asset) => asset.name === "whiteboard-homebrew.json",
          ),
      )
      .sort((a, b) => compare(b.tag_name.slice(1), a.tag_name.slice(1)))[0] ||
    null
  );
}
export function renderCask(manifest, tag) {
  const version = typeof tag === "string" ? tag.slice(1) : "";
  if (
    !tag?.startsWith("v") ||
    !stableVersion.test(version) ||
    manifest.schemaVersion !== 1 ||
    manifest.version !== version ||
    manifest.notarized !== true ||
    manifest.teamId !== "Y35XDMQK6U" ||
    manifest.minimumMacOS !== "13.5"
  )
    throw new Error(
      "A stable, notarized Whiteboard release from the expected Developer ID is required.",
    );
  for (const [cpu, architecture] of Object.entries({
    arm64: "apple-silicon",
    x64: "intel",
  })) {
    const artifact = manifest.artifacts?.[cpu];
    if (
      !artifact ||
      !/^[a-f0-9]{64}$/.test(artifact.sha256) ||
      artifact.url !==
        `https://github.com/${repository}/releases/download/${tag}/Whiteboard-${version}-macos-${architecture}.zip`
    )
      throw new Error(`Invalid ${cpu} Homebrew archive URL or checksum.`);
  }
  return `cask "whiteboard" do
  arch arm: "apple-silicon", intel: "intel"

  version "${version}"
  sha256 arm:   "${manifest.artifacts.arm64.sha256}",
         intel: "${manifest.artifacts.x64.sha256}"

  url "https://github.com/${repository}/releases/download/v#{version}/Whiteboard-#{version}-macos-#{arch}.zip"
  name "Whiteboard"
  desc "Local whiteboards with live iPad and iPhone sync"
  homepage "https://github.com/${repository}"

  depends_on macos: :ventura

  app "Whiteboard.app"

  uninstall quit: "local.steve.whiteboard"

  caveats "Requires macOS 13.5 or later. Your boards remain in Application Support when uninstalled."
end
`;
}
async function getJSON(url, token, api = false) {
  const response = await fetch(url, {
    headers: api
      ? {
          Accept: "application/vnd.github+json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        }
      : {},
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok)
    throw new Error(`GitHub request failed with HTTP ${response.status}.`);
  return response.json();
}
export async function updateCask(
  root,
  { fetchJSON = getJSON, token = process.env.GH_TOKEN } = {},
) {
  const releases = await fetchJSON(
    `https://api.github.com/repos/${repository}/releases?per_page=100`,
    token,
    true,
  );
  const release = selectRelease(releases);
  if (!release)
    return {
      changed: false,
      version: "",
      reason:
        "Waiting for the first stable, notarized release with Homebrew metadata.",
    };
  const version = release.tag_name.slice(1);
  const manifest = await fetchJSON(
    `https://github.com/${repository}/releases/download/${release.tag_name}/whiteboard-homebrew.json`,
  );
  const content = renderCask(manifest, release.tag_name);
  const destination = path.join(root, "Casks/whiteboard.rb");
  let current = "";
  try {
    current = await fs.readFile(destination, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const installedVersion = current.match(/^  version "([^"]+)"$/m)?.[1];
  if (
    installedVersion &&
    stableVersion.test(installedVersion) &&
    compare(installedVersion, version) > 0
  )
    throw new Error("Refusing to downgrade the Homebrew cask.");
  if (content === current)
    return { changed: false, version, reason: "Cask is already current." };
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, content);
  return {
    changed: true,
    version,
    reason: `Prepared Whiteboard ${version} for owner review.`,
  };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  const result = await updateCask(process.cwd());
  console.log(result.reason);
  if (process.env.GITHUB_OUTPUT)
    await fs.appendFile(
      process.env.GITHUB_OUTPUT,
      `changed=${result.changed}\nversion=${result.version}\n`,
    );
}
