cask "whiteboard" do
  arch arm: "apple-silicon", intel: "intel"

  version "0.1.5"
  sha256 arm:   "b8986e163e8f62b250bbc8cbd0e574a7f984ef0f613a54781b185af9280e5208",
         intel: "5df7773e713b06a46dd2d20f0de49e3345b3c280d00bf9ffe47c1ff5884cd281"

  url "https://github.com/sirsjg/whiteboard/releases/download/v#{version}/Whiteboard-#{version}-macos-#{arch}.zip"
  name "Whiteboard"
  desc "Local whiteboards with live iPad and iPhone sync"
  homepage "https://github.com/sirsjg/whiteboard"

  depends_on macos: :ventura

  app "Whiteboard.app"

  uninstall quit: "local.steve.whiteboard"

  caveats "Requires macOS 13.5 or later. Your boards remain in Application Support when uninstalled."
end
