#!/usr/bin/env bash
# Signing key for the Android app, run by .github/workflows/android-app.yml.
#
# The key itself lives in this public repo only as android/keystore.enc, encrypted with the owner's
# own password (GitHub secret ANDROID_KEY_PASS, which nobody else ever sees). The first run with the
# secret creates the key, encrypts it, writes its fingerprint into /.well-known/assetlinks.json (so the
# app opens full screen without an address bar) and commits both. Later runs reuse the same key, so
# every new build installs as an update. Without the secret, a preview build is made instead.
set -euo pipefail
ENC=android/keystore.enc
LINKS=.well-known/assetlinks.json
out() { echo "$1" >> "$GITHUB_OUTPUT"; }

if [ -z "${PASS:-}" ]; then
  echo "::warning title=Preview build only::Add the GitHub secret ANDROID_KEY_PASS (Settings → Secrets and variables → Actions) to publish the real app. See ANDROID-APP.md."
  out signed=false; exit 0
fi
if [ "${#PASS}" -lt 16 ]; then
  echo "::error title=Password too short::ANDROID_KEY_PASS must be at least 16 characters (for example four or five random words)."
  exit 1
fi

KS="$RUNNER_TEMP/release.jks"
NEW=0
if [ -f "$ENC" ]; then
  if ! openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -in "$ENC" -out "$KS" -pass env:PASS 2>/dev/null \
     || ! keytool -list -keystore "$KS" -storepass:env PASS -alias maa >/dev/null 2>&1; then
    echo "::error title=Wrong password::ANDROID_KEY_PASS does not open android/keystore.enc. Put back the password used when the app was first built."
    exit 1
  fi
else
  keytool -genkeypair -keystore "$KS" -storetype PKCS12 -alias maa -keyalg RSA -keysize 3072 -validity 12000 \
    -dname "CN=Maa Jewellers, O=Maa Jewellers, L=Parashuram, ST=Feni, C=BD" -storepass:env PASS -keypass:env PASS
  openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -salt -in "$KS" -out "$ENC" -pass env:PASS
  NEW=1
fi

FP=$(keytool -list -v -keystore "$KS" -storepass:env PASS -alias maa | awk '/SHA256:/{print $2; exit}')
[ -n "$FP" ] || { echo "::error::Could not read the key fingerprint"; exit 1; }
# Extra fingerprints (for example Google Play's app signing key) go one per line in android/extra-fingerprints.txt
python3 - "$FP" "$LINKS" <<'PY'
import json, os, sys
fp, path = sys.argv[1], sys.argv[2]
fps = [fp]
extra = 'android/extra-fingerprints.txt'
if os.path.exists(extra):
    for line in open(extra):
        line = line.split('#')[0].strip().upper()
        if line and line not in fps: fps.append(line)
data = [{"relation": ["delegate_permission/common.handle_all_urls"],
         "target": {"namespace": "android_app", "package_name": "com.maajewellers.app",
                    "sha256_cert_fingerprints": fps}}]
os.makedirs(os.path.dirname(path), exist_ok=True)
open(path, 'w').write(json.dumps(data, indent=2) + '\n')
PY

if [ "$NEW" = 1 ] || ! git diff --quiet -- "$LINKS" || [ -n "$(git status --porcelain -- "$LINKS")" ]; then
  git config user.name "Santanu Banik"; git config user.email "Santanubanik2k@gmail.com"
  git add "$ENC" "$LINKS"
  git commit -q -m "Android app: signing key (encrypted) and app link for the website"
  for i in 1 2 3; do git pull -q --rebase origin main && git push -q origin HEAD:main && break; sleep 5; done
fi
echo "Key fingerprint: $FP"
out signed=true; out ks="$KS"
