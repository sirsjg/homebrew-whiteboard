cask "whiteboard" do
  arch arm: "apple-silicon", intel: "intel"

  version "0.1.3"
  sha256 arm:   "3f9e21777d3492fe7bf35a0c5dcf34bdbd1d5ef9b81a57f51464ad7b5bcba117",
         intel: "00a5436d8c22552b2aaa613b1b8ee4946b2f2627a7f5228349477df6434d7f63"

  url "https://github.com/sirsjg/whiteboard/releases/download/v#{version}/Whiteboard-#{version}-macos-#{arch}.zip"
  name "Whiteboard"
  desc "Local whiteboards with live iPad and iPhone sync"
  homepage "https://github.com/sirsjg/whiteboard"

  depends_on macos: :ventura

  app "Whiteboard.app"

  uninstall quit: "local.steve.whiteboard"

  caveats "Requires macOS 13.5 or later. Your boards remain in Application Support when uninstalled."
end
