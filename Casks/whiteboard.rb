cask "whiteboard" do
  arch arm: "apple-silicon", intel: "intel"

  version "0.1.4"
  sha256 arm:   "2d64fb0d9fa1b7561d5b85957304a68acfaa375ab1c42fb31a3a35cc47c98f06",
         intel: "0e69f25d52e6c14dea69be71f5af85e56ad85511ce51364bb576b57045ee986a"

  url "https://github.com/sirsjg/whiteboard/releases/download/v#{version}/Whiteboard-#{version}-macos-#{arch}.zip"
  name "Whiteboard"
  desc "Local whiteboards with live iPad and iPhone sync"
  homepage "https://github.com/sirsjg/whiteboard"

  depends_on macos: :ventura

  app "Whiteboard.app"

  uninstall quit: "local.steve.whiteboard"

  caveats "Requires macOS 13.5 or later. Your boards remain in Application Support when uninstalled."
end
