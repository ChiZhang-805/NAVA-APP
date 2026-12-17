#!/usr/bin/env bash
set -euo pipefail
# Run after cap:sync:ios on macOS; screenshots come from actual simulator apps.
RUNTIME_ID="$(xcrun simctl list runtimes -j | python3 -c 'import json,sys; r=[x for x in json.load(sys.stdin)["runtimes"] if x.get("isAvailable") and "SimRuntime.iOS-" in x["identifier"] and x["version"].startswith("26.")]; print(sorted(r,key=lambda x:tuple(map(int,x["version"].split("."))))[-1]["identifier"])')"
mkdir -p artifacts/ios-auth-keyboard
# Xcode signed the simulator products during build-for-testing. Do not
# re-sign them here: app entitlements must never be copied onto frameworks.
DEVICES=("iPhone 15 Pro Max" "iPhone SE (3rd generation)")
if [[ -n "${NAVA_AUTH_TEST_DEVICE:-}" ]]; then
  case "$NAVA_AUTH_TEST_DEVICE" in
    "iPhone 15 Pro Max"|"iPhone SE (3rd generation)") DEVICES=("$NAVA_AUTH_TEST_DEVICE") ;;
    *) echo "Unknown auth test device" >&2; exit 1 ;;
  esac
fi
for DEVICE in "${DEVICES[@]}"; do
  TYPE="$(xcrun simctl list devicetypes -j | DEVICE="$DEVICE" python3 -c 'import json,sys,os; print(next(x["identifier"] for x in json.load(sys.stdin)["devicetypes"] if x["name"]==os.environ["DEVICE"]))')"
  ID="$(xcrun simctl create "NAVA Auth Keyboard" "$TYPE" "$RUNTIME_ID")"
  # A connected hardware keyboard suppresses the software keyboard in XCTest.
  defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool NO
  xcrun simctl boot "$ID"
  xcrun simctl bootstatus "$ID" -b
  xcrun simctl ui "$ID" appearance light
  # Check the simulator's capture service before starting XCTest. A hung
  # capture request otherwise holds the whole UI test for many minutes.
  python3 - "$ID" "artifacts/ios-auth-keyboard/preflight-${ID}.png" <<'PY'
import subprocess
import sys

try:
    subprocess.run(["xcrun", "simctl", "io", sys.argv[1], "screenshot", sys.argv[2]],
                   check=True, timeout=45)
except (subprocess.TimeoutExpired, subprocess.CalledProcessError) as error:
    # The hosted iOS 26 capture service can remain busy after boot migrations.
    # This image is diagnostic only; XCTest below remains the release gate.
    print(f"warning: preflight simulator screenshot unavailable: {error}", file=sys.stderr)
PY
  # A brand-new iOS 26 simulator can finish bootstatus before SpringBoard and
  # WebKit's first app launch settle. Prime that cold-start boundary outside
  # XCTest, then terminate; XCTest still launches the shipped app normally.
  python3 - "$ID" <<'PY'
import subprocess
import sys
import time

device = sys.argv[1]
app = "artifacts/ios/DerivedData/Build/Products/Release-iphonesimulator/App.app"
bundle = subprocess.check_output(["/usr/libexec/PlistBuddy", "-c", "Print :CFBundleIdentifier", app + "/Info.plist"], text=True).strip()
subprocess.run(["xcrun", "simctl", "install", device, app], check=True, timeout=90)
try:
    # Hosted runners can spend several minutes migrating the new simulator.
    # This is only a warm-up; the real launch and assertions happen in XCTest.
    try:
        subprocess.run(["xcrun", "simctl", "launch", device, bundle], check=True, timeout=120)
        time.sleep(10)
    except (subprocess.TimeoutExpired, subprocess.CalledProcessError) as error:
        print(f"warning: simulator warm-up launch unavailable: {error}", file=sys.stderr)
finally:
    try:
        subprocess.run(["xcrun", "simctl", "io", device, "screenshot", f"artifacts/ios-auth-keyboard/preflight-app-{device}.png"], check=True, timeout=45)
    except (subprocess.TimeoutExpired, subprocess.CalledProcessError) as error:
        print(f"warning: warmed-app screenshot unavailable: {error}", file=sys.stderr)
try:
    # A new hosted simulator can be busy migrating while the first launch
    # completes. A missing process is fine; a hung simulator needs a restart.
    subprocess.run(["xcrun", "simctl", "terminate", device, bundle], check=False, timeout=60)
except subprocess.TimeoutExpired:
    print("Warm-up cleanup timed out. Restarting the test simulator once.", file=sys.stderr)
    subprocess.run(["xcrun", "simctl", "shutdown", device], check=True, timeout=120)
    subprocess.run(["xcrun", "simctl", "bootstatus", device, "-b"], check=True, timeout=240)
    subprocess.run(["xcrun", "simctl", "ui", device, "appearance", "light"], check=True, timeout=45)
PY
  RESULT="artifacts/ios-auth-keyboard/${ID}.xcresult"
  STATUS=0
  # Both devices use the same release test products, without recompiling the
  # application or creating a second simulator clone.
  xcodebuild -workspace apps/ios/App/App.xcworkspace -scheme App -configuration Release \
    -destination "platform=iOS Simulator,id=$ID" \
    -derivedDataPath artifacts/ios/DerivedData \
    -resultBundlePath "$RESULT" \
    -parallel-testing-enabled NO \
    -only-testing:AppUITests/NavaAuthKeyboardTests \
    test-without-building || STATUS=$?
  xcrun xcresulttool export attachments --path "$RESULT" --output-path "artifacts/ios-auth-keyboard/${ID}-screenshots" || true
  xcrun simctl shutdown "$ID" || true
  if [[ "$STATUS" != 0 ]]; then exit "$STATUS"; fi
done
