#!/usr/bin/env bash
# Starts the app on the CI emulator and saves screenshots + logs in shots/ (run by android-app.yml).
mkdir -p shots
shot() { adb exec-out screencap -p > "shots/$1.png"; }
# Tap the on-screen element whose text is $1 (uses the UI tree), if it is there.
tap_text() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || return 1
  adb shell cat /sdcard/ui.xml > /tmp/ui.xml 2>/dev/null || return 1
  local xy
  xy=$(python3 - "$1" <<'PY'
import re, sys
x = open('/tmp/ui.xml', encoding='utf-8', errors='ignore').read()
for n in re.findall(r'<node [^>]*>', x):
    if ('text="%s"' % sys.argv[1]) in n:
        b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n)
        if b:
            x1, y1, x2, y2 = map(int, b.groups()); print((x1 + x2) // 2, (y1 + y2) // 2); break
PY
)
  [ -n "$xy" ] || return 1
  echo "tap '$1' at $xy"; adb shell input tap $xy
}

adb install -r maa-jewellers.apk
adb shell input keyevent 3; sleep 2
adb logcat -c
adb shell am start -W -n com.maajewellers.app/.LauncherActivity
sleep 2; shot 1-open
# A brand-new emulator shows Chrome's one-time welcome screen; customers' phones already have Chrome set up.
for i in 1 2 3 4 5 6; do sleep 3; tap_text "Use without an account" && break; done
for i in 1 2 3; do sleep 3; tap_text "No thanks" || tap_text "No, thanks" || true; done
sleep 30; shot 2-home
adb shell dumpsys activity activities | grep -E "ResumedActivity" > shots/activity-1.txt || true
adb shell input swipe 540 1800 540 600 400; sleep 3; shot 2b-scrolled
adb shell am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE \
  -d "https://maa-jewellers-shop.vercel.app/shop.html?p=p05" com.maajewellers.app
sleep 25; shot 3-product-link
adb shell dumpsys activity activities | grep -E "ResumedActivity" > shots/activity-2.txt || true
adb shell pm get-app-links com.maajewellers.app > shots/app-links.txt || true
adb logcat -d -b crash > shots/crash.txt || true
adb logcat -d -v brief | grep -iE "maajewellers|androidbrowserhelper|TrustedWeb|customtabs|AndroidRuntime|Displayed|chromium" | tail -400 > shots/log.txt || true
exit 0
