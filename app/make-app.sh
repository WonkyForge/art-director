#!/bin/zsh
# Builds "Art Director.app" (its own window and Dock icon) into ~/Applications. Run again after changing ArtDirector.swift or AppIcon.icns.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; FOLDER="$(dirname "$HERE")"
APP="$HOME/Applications/Art Director.app"; TMP="$(mktemp -d)"
swiftc -O -o "$TMP/ArtDirector" "$HERE/ArtDirector.swift" -framework Cocoa -framework WebKit
[ -d "$APP" ] && mv "$APP" "$HOME/.Trash/Art Director (old, replaced $(date +%F) $(date +%H%M%S)).app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$TMP/ArtDirector" "$APP/Contents/MacOS/ArtDirector"; cp "$HERE/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"
print -r -- "$FOLDER" > "$APP/Contents/Resources/editor-folder.txt"
cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>Art Director</string><key>CFBundleDisplayName</key><string>Art Director</string>
  <key>CFBundleIdentifier</key><string>local.studio.art-director</string><key>CFBundleExecutable</key><string>ArtDirector</string>
  <key>CFBundleIconFile</key><string>AppIcon</string><key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string><key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSMicrophoneUsageDescription</key><string>So you can talk to Claude about your design.</string>
  <key>NSSpeechRecognitionUsageDescription</key><string>So you can talk to Claude about your design.</string>
  <key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
PLIST
codesign --force --sign - "$APP" >/dev/null 2>&1 || true; touch "$APP"; rm -r "$TMP"; echo "Done: $APP"
