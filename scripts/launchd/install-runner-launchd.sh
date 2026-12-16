#!/bin/sh
# macOS: EduLang runner'ını oturum açılışında otomatik başlayan LaunchAgent olarak kurar.
# Kullanım: scripts/launchd/install-runner-launchd.sh [proje-kökü]   (kaldırmak için: --uninstall)
# Proje yolunda boşluk olabilir; yol plist içinde tırnaklanmadan argüman olarak verilir.
set -eu
LABEL=dev.edulang.runner
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
DOMAIN="gui/$(id -u)"

if [ "${1:-}" = "--uninstall" ]; then
  launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
  rm -f "$PLIST"
  echo "Kaldırıldı: $LABEL"
  exit 0
fi

ROOT="${1:-$(cd "$(dirname "$0")/../.." && pwd)}"
NODE="$(command -v node)"
[ -f "$ROOT/.env" ] || { echo ".env bulunamadı: $ROOT/.env" >&2; exit 1; }
[ -f "$ROOT/scripts/start-runner.mjs" ] || { echo "start-runner.mjs bulunamadı: $ROOT" >&2; exit 1; }
LOG="$HOME/Library/Logs/edulang-runner.log"
RUN_PATH="$(dirname "$NODE"):/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"

mkdir -p "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE</string>
    <string>--env-file=.env</string>
    <string>scripts/start-runner.mjs</string>
  </array>
  <key>WorkingDirectory</key><string>$ROOT</string>
  <key>EnvironmentVariables</key>
  <dict><key>PATH</key><string>$RUN_PATH</string></dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>15</integer>
  <key>StandardOutPath</key><string>$LOG</string>
  <key>StandardErrorPath</key><string>$LOG</string>
</dict>
</plist>
EOF
plutil -lint "$PLIST"
launchctl bootout "$DOMAIN/$LABEL" 2>/dev/null || true
launchctl bootstrap "$DOMAIN" "$PLIST"
launchctl kickstart -k "$DOMAIN/$LABEL"
echo "Kuruldu: $LABEL (log: $LOG)"
