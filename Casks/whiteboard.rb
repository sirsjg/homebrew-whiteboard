cask "whiteboard" do
  arch arm: "apple-silicon", intel: "intel"

  version "0.1.2"
  sha256 arm:   "845ef5b6d571d155e0374095195805deb26e3a10db70c5cdceca22376d57d85c",
         intel: "40286124c107cee6e9740d3a3d9990a8f6960a053c58096b3c79ea9ffbec4c77"

  url "https://github.com/sirsjg/whiteboard/releases/download/v#{version}/Whiteboard-#{version}-macos-#{arch}.zip"
  name "Whiteboard"
  desc "Local whiteboards with live iPad and iPhone sync"
  homepage "https://github.com/sirsjg/whiteboard"

  depends_on macos: :ventura

  app "Whiteboard.app"

  uninstall quit: "local.steve.whiteboard"

  caveats "Requires macOS 13.5 or later. Your boards remain in Application Support when uninstalled."
end
