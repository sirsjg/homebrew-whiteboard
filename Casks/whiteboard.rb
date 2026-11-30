cask "whiteboard" do
  arch arm: "apple-silicon", intel: "intel"

  version "0.1.1"
  sha256 arm:   "b1e81a46b7e86a17c07ab2e4bc289f82216294f670f862af19e8b4f9cfae9e5c",
         intel: "915627560fd8ef82ed42192390dbbac5e1f420689db69ba61f51407061d97b67"

  url "https://github.com/sirsjg/whiteboard/releases/download/v#{version}/Whiteboard-#{version}-macos-#{arch}.zip"
  name "Whiteboard"
  desc "Local whiteboards with live iPad and iPhone sync"
  homepage "https://github.com/sirsjg/whiteboard"

  depends_on macos: :ventura

  app "Whiteboard.app"

  uninstall quit: "local.steve.whiteboard"

  caveats "Requires macOS 13.5 or later. Your boards remain in Application Support when uninstalled."
end
