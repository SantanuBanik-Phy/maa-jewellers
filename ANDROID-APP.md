# মা জুয়েলার্স Android অ্যাপ · Maa Jewellers Android app

অ্যাপটি ওয়েবসাইটটিকেই ফুল-স্ক্রিনে খোলে (Chrome-এর Trusted Web Activity)। তাই ওয়েবসাইটে যা বদলাবেন — দর, পণ্য, ডিজাইন —
অ্যাপে সঙ্গে সঙ্গে দেখা যাবে; অ্যাপ নতুন করে বানাতে হয় না। Google সাইন-ইন, bKash/Nagad/SSLCommerz পেমেন্ট, অফলাইন ক্যাশ — সব চলে।

The app opens the website full screen inside Chrome (a Trusted Web Activity), so every website change shows in the app at once;
the app only needs rebuilding when its name, icon or splash screen changes.

## ১. একবারের কাজ: অ্যাপের পাসওয়ার্ড (one-time: the app password)

অ্যাপ সই (sign) করার চাবিটি GitHub-এ এনক্রিপ্ট করে রাখা হয়। সেটি খোলার পাসওয়ার্ড শুধু আপনি জানবেন।

1. ফোন বা কম্পিউটারে খুলুন: https://github.com/SantanuBanik-Phy/maa-jewellers/settings/secrets/actions/new
2. **Name**: `ANDROID_KEY_PASS`
3. **Secret**: নিজের একটি লম্বা পাসওয়ার্ড — অন্তত ১৬ অক্ষর (যেমন চার-পাঁচটি এলোমেলো ইংরেজি শব্দ)।
4. **Add secret** চাপুন।
5. পাসওয়ার্ডটি নিরাপদ জায়গায় লিখে রাখুন (Google Password Manager / খাতা)। এটি হারালে বা বদলালে পুরোনো অ্যাপের উপর নতুন আপডেট বসবে না।

Then build: https://github.com/SantanuBanik-Phy/maa-jewellers/actions/workflows/android-app.yml → **Run workflow** → **Run workflow**.
About 6–8 minutes later the app is in **Releases** (`maa-jewellers.apk` and `maa-jewellers.aab`).

The first build with the password creates the signing key, saves it encrypted as `android/keystore.enc`, writes the key's
fingerprint into `/.well-known/assetlinks.json` (this removes the address bar in the app) and commits both automatically.

## ২. গ্রাহক কীভাবে অ্যাপ পাবেন (how customers get it)

- Android ফোনে ওয়েবসাইটের নিচে (ফুটার) ও মেনুতে **“Android অ্যাপ”** বোতাম আসে — অ্যাপ প্রকাশ হওয়ার পর থেকে।
  চাপলে তিন ধাপের নির্দেশনা ও **“অ্যাপ ডাউনলোড করুন”** বোতাম আসে।
- সরাসরি লিংক (WhatsApp-এ পাঠাতে পারেন): https://maa-jewellers-shop.vercel.app/app.apk
- অ্যাপের ভেতরে এই বোতাম লুকানো থাকে।

## ৩. Google Play Store (ঐচ্ছিক · optional)

1. https://play.google.com/console — ডেভেলপার অ্যাকাউন্ট (একবার $25)।
2. **Create app** → নাম “মা জুয়েলার্স” → অ্যাপের ধরন App, Free।
3. **Production → Create new release** → Releases থেকে `maa-jewellers.aab` আপলোড করুন। Play App Signing চালু রাখুন।
4. Store listing: আইকন `android/store/icon-512.png`; ফোনের স্ক্রিনশট Releases-এ থাকা `2-home.png`, `3-product-link.png`।
5. Play Console → **Test and release → App integrity → App signing** থেকে “App signing key certificate” এর **SHA-256** কপি করুন,
   `android/extra-fingerprints.txt` ফাইলে এক লাইনে বসান (বা Claude-কে পাঠান) → Run workflow। এতে Play থেকে নামানো অ্যাপেও ঠিকানার বার থাকবে না।

## ৪. নতুন সংস্করণ (new versions)

- অ্যাপের ভেতরে নতুন সংস্করণ এলে নিজে থেকেই “অ্যাপের নতুন সংস্করণ এসেছে” জানায় (দিনে দুবার দেখে)। Inside the app, a newer
  release is offered automatically (checked twice a day; “পরে” waits 3 days).

- ওয়েবসাইট বদলালে কিছু করতে হবে না।
- নাম/আইকন/স্প্ল্যাশ বদলালে `android/` এ পরিবর্তন push করলেই নতুন বিল্ড হয় (প্রতিটি বিল্ডের নম্বর বাড়ে, তাই ফোনে আপডেট হিসেবে বসে)।

## Files

- `android/` — Gradle project (androidbrowserhelper 2.8.0, AGP 8.9.1, Gradle 8.11.1, minSdk 24 (Android 7+), target/compile 36).
  Package `com.maajewellers.app`; launch URL `/index.html?source=twa`; links to the site open in the app (verified app links);
  long-press shortcuts: শপ, আজকের দর, স্মার্ট সেবা, আমার অর্ডার; WebView fallback for phones without Chrome.
- `android/ci/key.sh` — signing key: decrypt (or first-time create + encrypt with `ANDROID_KEY_PASS`), update assetlinks.json.
- `.github/workflows/android-app.yml` — build (signed release APK + AAB, or a debug preview without the secret), check that the
  signing fingerprint matches assetlinks.json, publish the release, then start the app on an emulator and attach screenshots.
- `.well-known/assetlinks.json` — written by CI, never by hand (add extra fingerprints in `android/extra-fingerprints.txt`).
- `vercel.json` — `/app.apk` redirects to the latest release; `.vercelignore` keeps `android/` and `.github/` off the website.

## Notifications (v12)
The app declares notification delegation (androidbrowserhelper `DelegationService` + `NotificationPermissionRequestActivity`,
`POST_NOTIFICATIONS`, small icon `ic_notification`). When a customer taps “দাম বদলালে জানান” in the app, Android asks once for
permission and the shop's notifications (rates, offers, order updates) then arrive with the app's name and crown icon.
Website notifications need the Web Push key in admin → সাইট সাজান (see FIREBASE-SETUP.md).
