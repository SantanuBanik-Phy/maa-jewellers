# Maa Jewellers website — notes for updates

Static site (no build step) for মা জুয়েলার্স / Maa Jewellers, Parashuram Bazar, Feni.
Hosted on Vercel from this repo: every push to `main` redeploys automatically.

## Two sides
- **Customer site** — `index` `shop` `calculator` (price estimator) `cart` `checkout` `invoice` `track` `about` `contact` (.html).
  Customers can NOT edit rates or making charge; cart lines are read-only (remove only).
  Custom orders: calculator.html takes carat + weight + jewellery name (required) + type + description → cart line `{custom, name, desc}`.
  Invoice is locked (blurred, print/share blocked, prints a notice) until the shop marks it Verified/Delivered;
  for Firestore orders only the live `orderStatus` unlocks it (localStorage edits don't). Admin-opened invoices set `adminView`.
  Cart: quantity stepper (`qty`, max 20; same product+carat merges), cart clears after an order. Custom orders can carry up to
  3 reference photos (`refs`, ~800px JPEG data URLs stored in the order items).
  Checkout: delivery (pickup / home + `deliveryFee`), plan (full / advance `advancePct` for custom orders / cash on delivery / pay at shop),
  method (SSLCommerz `ssl` when `/api/pay/config` says on, bKash, Nagad, Bangla QR with TrxID). Optional email → confirmation mails.
  Accounts: `account.html` — Firebase email/password + Google sign-in (fb.signUp/signIn/signInGoogle), profile in `users/{uid}`
  {name, phone, addr, email, wish[], photo, provider}; orders placed while signed in carry `uid` and show in the account
  (fb.onMyOrders). Wishlist hearts on product cards (LS `mj_wish`, synced to the profile). Header avatar button → account.
  Home extras: trust ribbon (`#trustRow`), category showcase (`#catShow`), animated custom-design band (`.cd-band`).
  Statuses: Pending, Awaiting payment (ssl), Advance paid, Verified, Cash on delivery, Cash at shop, Not paid, Amount mismatch, Delivered, Rejected.
- **Admin console** — `admin.html` + `assets/admin.js` + `assets/admin.css` (own look, noindex).
  Firebase Auth email/password; only `santanubanik2k@gmail.com` with a verified email. Tabs: Dashboard,
  Orders (verify/reject/deliver, price-integrity check, chime on new orders), BAJUS rates (publish + history),
  Products (CRUD, photo upload → resized JPEG data URL), In-store sale (POS with discount/VAT/advance),
  সাইট সাজান / Storefront (v12, live preview), রিভিউ / Reviews (v12), Settings,
  Customers (registered users + guests aggregated by phone). Dashboard: greeting, 5 KPIs, 14-day sales bars, status donut,
  best sellers, payment mix, newest customers. Orders CSV export. Dark mode (LS `mj_admin_theme`).

## Server (Vercel functions, `api/`, no npm deps)
- `api/_lib.js` helpers (service-account JWT → Firestore REST, price re-check, admin ID-token check, Apps Script mail).
- `api/pay/config` (is SSL on, is SMS auto-check on), `api/pay/init` (re-checks price, opens SSLCommerz session), `api/pay/callback?r=success|fail|cancel|ipn`
  (validates with SSLCommerz, marks order + orderStatus paid, emails), `api/notify` (admin status change → customer email).
- Free auto-check (no gateway): the shop phone's SMS forwarder posts every SMS to `api/sms?key=SMS_SECRET|SHEET_SECRET`.
  Only alphanumeric sender IDs (bKash/NAGAD/IBBL…) count; "money received" SMS → `smsPay/{TRXID}` → matched through `trx/{TRXID}`
  (`L.matchPayment`): amount ≥ order pay.amount and same sender number → Verified / Advance paid (`verifiedBy:'sms'`, `sms{}` on the order),
  short → Amount mismatch, other sender → stays Pending with `sms.check:'sender'`. The client calls `api/pay/match` after placing a TrxID
  order and on the invoice while Pending (SMS usually arrives first). Admin Settings shows the SMS log (`fb.onSmsLog`) and order cards a chip.
- Setup check: `/api/pay/config?check=1` (`L.diagnose`, cached 30 s) reports service account, published Firestore rules (Firebase Rules API,
  cloud-platform token), SSLCommerz credentials (throw-away gateway session), mail secret, SMS — shown in admin Settings → “সেটআপ পরীক্ষা”.
- bKash/Nagad Send Money is capped by `CONFIG.mfsMax` (৳50,000/day): checkout disables them above it and steers to Bangla QR / SSL.
- Env vars on Vercel: FIREBASE_SERVICE_ACCOUNT, SSLCZ_STORE_ID, SSLCZ_STORE_PASSWORD, SSLCZ_LIVE, SHEET_SECRET (= Code.gs SECRET), optional SMS_SECRET. See PAYMENTS-EMAIL-SETUP.md.
- Test server code with Node and a fake `fetch` (`L.setFetch`) — never call the real gateway or Firebase from tests.
- Emails: new order → only the shop alert (Code.gs `ORDER_CONFIRMATION_TO_CUSTOMER: false`); the customer gets ONE email, the invoice + PDF,
  on the first success status (Verified / Advance paid / Delivered) via `L.customerMail` (sets `invoiceMailedAt`; other statuses send `mail:false`).
  Signed-in customers: the order email is always the account email (`accEmail()`, checkout field read-only); server falls back to
  `users/{uid}.email`. The Sheet payload carries `account {email, uid, provider}` → shop alert line “Account: Google / Registered / Guest”.
- Emails are sent by `google-apps-script/Code.gs` (MailApp): (optional) itemised order confirmation on new order (client → Sheet `type:'order'`);
  `type:'mail'` + secret for updates. Server payloads carry `inv` (L.invoiceData from Firestore); Verified/Delivered mails attach an
  English A4 PDF invoice (`invoicePdf_`, Tk not ৳). Shop alert (`alert_`, HTML) to `ALERT_EMAIL` on every new order / payment.
  `MAIL_ERR` gives the exact reason a mail was not sent (→ `mailError` → admin test button); `testEmail()` runs from the editor.

## Files
- `assets/app.js` — all customer logic and all Bangla/English text (I18N). `PAGE === 'admin'` skips the
  public chrome and exposes `window.MJ` helpers for admin.js. Top of file:
  - `CONFIG` — phone, WhatsApp, bKash, Nagad, Bangla QR, making %, lockMinutes, `sheetUrl`
  - `BUILTIN` — fallback BAJUS rates per bhori; `PRODUCTS` — default catalogue (`img` = Unsplash id or URL, `credit`)
- `assets/fb.js` — Firebase layer (SDK 12.11.0 from gstatic, loaded on demand). Safe no-op while not configured.
- `assets/firebase-config.js` — web config + ADMIN_EMAIL (public values; security = `firestore.rules`).
- `firestore.rules` — paste into Firebase console. Collections: `public/rates`, `public/settings`, `products`,
  `rateHistory`, `orders` (admin-read only, PII), `orderStatus` (public get, no PII), `trx/{TRXID}` (create-only → no duplicate TrxID),
  `smsPay/{TRXID}` (server-written payment SMS, admin read), `reviews/{orderId}` (server-written, public read only when
  `approved`), `push/{token}` (phones with notifications on: `{topics, lang, orders[]}`; self create/update/delete, admin read).
- Order id format `MJ-YYMMDD-HHMMSS-XXXX` (rules + Code.gs regex depend on it).
- Rate priority: Firestore `public/rates` (admin) > `rates.json` > `BUILTIN`. Checkout locks prices for `lockMinutes`.
- `assets/style.css` — customer design (glass, dark/light, golden-threads canvas `#silk`), print invoice (white · black · gold only)
- `google-apps-script/Code.gs` — optional Google Sheet backup. Never put the real SECRET here (repo is public).
- `FIREBASE-SETUP.md` — owner's setup steps (BN + EN).

## Speed rules (v7)
- `html.lite` is set in each page's <head> script for phones / low-power devices (`?fx=full` or `?fx=lite` to force):
  no backdrop-filter, opaque glass, fewer threads at 30 fps, no blob motion. Backdrop blur over animated layers was the main lag.
- Never animate SVG transforms or layout properties in infinite loops (twinkle is opacity-only); keyframe names must be unique
  (`ring` clashed once). Pointer handlers go through `raf1`.
- v8 background = “সোনার সুতো” golden threads (`initThreads`): two twisting ribbons of gold wire, part around the cursor / a tap,
  flow with scroll; solid strokes batched in 3 brightness groups (gradients per stroke were 2× slower), ends faded by a CSS mask,
  DPR ≤1.25, 30 fps at rest (60 while the pointer plays), lite: 10 threads + pauses while scrolling, reduced motion: one still frame.
- Page change (non-lite): gold seam sweep — complementary masks on `::view-transition-old/new(root)` over a gold `::view-transition`
  background. Lite: quick fade. Phones ≤760px: bottom `.tabbar` (Home/Shop/Calc/Cart/Account, `TABS`/`TAB_OF`) replaces the cart FAB
  and header account/cart icons; its gold marker `.tb-ind` has `view-transition-name: tbind` so it glides between pages.
- v9 scrolling: CSS scroll-driven animations (`@supports (animation-timeline: view())`): `.reveal` (not hero) and the cards of
  `.grid/.cat-show/.features/.how/.paygrid/.rate-grid` rise via `translate`/`scale`/`opacity` (never `transform` — tilt owns it),
  staggered with animation-range offsets; `.sec-head::before` gold seam; hero parallax ≥761px; `.progress` on scroll(root)
  (initProgress JS only as fallback). Other browsers keep the IntersectionObserver fade.
- v9 app: `sw.js` (network-first 3.5 s for pages/CSS/JS, cache-first for photos/fonts/Firebase SDK, never /api, admin, Firebase
  data; bump `V` to reset) + `manifest.webmanifest` + `assets/icons/`; registered by `initApp()` (skipped on localhost unless LS
  `mj_sw`), install card from the 2nd visit (`beforeinstallprompt`). Product links `shop.html?p=<id>` open the quick view
  (`wantQV`), quick view has Share, LS `mj_recent` → `#recentRow` on the shop. Admin publish sends `prev` (last different rate)
  into `public/rates` → home rate cards show ▲/▼ (`rateChange`). Tapping the active tab scrolls to top. Photos use srcset + CORS.
- Page changes use cross-document View Transitions + speculation-rules prefetch; fonts load non-blocking; Firebase loads on idle
  for home/shop/about/contact/calc. Admin redraws only the visible tab once per frame (`refresh()`, `shown()`), orders page in 40s.

- v10 feel: progress line + `.navload` page-loading bar (html.navigating from `go()`) live outside the masthead (fixed);
  `initSmartChrome()` hides the masthead (`html.hdr-hide`, ≤1024px wide or ≤560px tall) and the WhatsApp button (`fab-hide`)
  while scrolling down, sets `--mh`; landscape phones get a slim header (`max-height:520px`); shop tools are sticky on phones
  (top = `--mh`, no animated top — it caused layout spikes). Dialogs open/close through `openDlg()`/`closeDlg()`: bottom sheets
  ≤760px with `.sheet-grip` drag-to-close, Esc/back gesture (`cancel`) and tap-outside close, sticky quick-view buttons.
  Tab-bar moves store `mj_vt` (fwd/back) → the head script of every page sets `html[data-vt]` → sideways slide on phones
  (pageswap marks history-back as `back`). Live prices show `.skel` shimmer until the first fetch (`liveTried`).
  Pull-to-refresh (`initPull`) only in the app / standalone. Hero gold button light sweep (`ctaShine`).
- Auto-update: `initAutoUpdate()` HEADs the page + app.js + style.css (ETag/Last-Modified) 6 s after load, on return after
  >20 s hidden, every 5 min and on `online`; a change reloads quietly on simple pages when you come back (`UPD_SAFE`), else
  shows `#updPill`; toast `upd_done` after. Admin gets the pill only. Localhost skips it unless LS `mj_upd`.
  App shell: launch URL carries `av=<versionCode>` (LS `mj_av`, missing = 6); in the app `initAppUpdate()` reads
  `api.github.com/.../releases/latest` (`app-v1.0.N`) every 12 h and opens `openApk(true)` (update text, “পরে” snoozes 3 days).

- v11 smart services: `services.html` (`PAGE==='services'`, in NAV) + home `#services` (5 cards + wide visit card) render
  `toolCard()`; any `[data-tool=<id>]` click → `openTool()` lazy-loads **`assets/tools.js`** (its own bn/en strings `S`, uses
  `window.MJ`, which app.js now defines on every page; admin.js extends it with defineProperties). Tools in one `#toolDlg`:
  `tryon` (camera/photo + product art from `art()` with the sprite inlined; drag, pinch, wheel, sliders; JPEG with gold mark;
  never uploaded), `size` (card calibration LS `mj_ppm`, Tanishq ring chart 1–30, bangle 2.2–2.12, string method, LS `mj_size`),
  `exch` (BAJUS 2026: exchange 9% / sell 15% after making & stones — `CONFIG.exchangePct/sellPct`, admin Settings),
  `save` (monthly plan; joinable + bonus only when admin turns `schemeOn`), `gift` (who/occasion/budget scoring),
  `visit` (video call or shop visit → WhatsApp + .ics), `conv` (ভরি/আনা/রতি/পয়েন্ট ⇄ g), `cmp` (LS `mj_cmp`, ≤3, `#cmpPill`).
  Never put `data-tool` on the dialog itself (every click inside would reopen the tool). `services.html#<id>` opens a tool.
  Shop filters: `shopState.bud/badge/kt`, `BUDGETS`, `#filtBtn` sheet, URL `?bud=&badge=&kt=&cat=`. Quick view `.qv-acts`
  (try on / size / compare). Home: `sinceChip()` (LS `mj_seen`) and `rateTrend()` from `public/rates.hist` (admin publish
  sends the last 30 rates; `fb.publishRates(r, by, prev, hist)`).

- v12 organise + delight + admin storefront:
  - Home order: hero → `#quickSec` (`#quick` 8 round shortcuts + `#offerBand`) → sections with `data-sec` keys `HOME_SECS`
    (rates, featured, collections, services, custom, reviews, why, how, payment, cta) reordered/hidden by `applyHomeOrder()` from
    settings `home {order, hide}`. Home payment is a compact `.pay-strip` (full cards stay on contact). `#festBand` in the hero.
  - Search: `openSearch()` → `#srchDlg` (top sheet on phones, `.top-sheet` fades out in `closeDlg`), header `[data-search]`,
    keys `/` and Ctrl/⌘K, voice (`SpeechRecognition`, bn-BD), Banglish aliases `S_ALIAS`, recent LS `mj_srch`, shop `?q=`.
  - Desktop mega menus (`.nv` > `.mega[data-mega]`, filled on first hover by `fillMega`), phone drawer grouped (search,
    open-now, pages, `#drawerCats`, `#drawerTools`; `fillDrawer` on open). Nav links are `.nl` (CSS used to target `.navlinks a`).
  - Settings → CONFIG (`applySettings`): `accent` (gold|rose|emerald|royal|night|pearl → `html[data-accent]`, also set in every
    page's head script from LS `mj_settings_cache`; only blobs/threads/bg change, gold stays), `fest` + `fest_bn/en/sbn/sen`,
    `offerOn/offerMaking/offerUntil/offer_bn/en` (CONFIG.making = offer while live, `baseMaking` = normal; server `L.offerLive`
    and admin `priceCheck` accept it), `heroTag_bn/en`, `noticeUrl`, `hours {open, close, off}` (Dhaka time; `shopStatus()`,
    footer/drawer/contact `#hoursBox`, visit-tool slots), `social {fb, ig, yt, tt}`, `home`, `vapid` (Web Push public key).
  - Reviews: `/api/review` (order must be Delivered + same phone; one per order, approved:false; phone never stored) →
    admin approves/replies → home `#reviews` (hidden until there are approved ones). Buttons `[data-review]` on track/invoice
    tracker and account order cards when Delivered; LS `mj_reviewed`.
  - Notifications: FCM web push. Customer `[data-push]` (rate-board bell, account card `#accPush`, tracker "updates for this
    order") → `fb.enablePush({vapid, lang, order})` → `push/{token}`; LS `mj_push`. `sw.js` shows data-only messages
    `{title, body, url, tag, lang}` and opens `url` on tap. Server: `api/push` (admin; topic rates|offers; per-phone language;
    removes dead tokens), `L.orderPush(id, status)` from `api/notify`, SMS match and SSL callback. Admin: key + composer card
    (`#pushCard`), "notify customers" checkbox on rate publish. Nothing shows until the owner pastes the Web Push key.
  - Admin সাইট সাজান: `#sfForm` cards (look, festival, offer, text + notice, home sections drag/↑↓/hide, hours, social),
    live preview iframe `index.html?preview=1&fx=lite` (`PREVIEW` in app.js: no SW/updates, listens for
    `{type:'mj-preview', settings, focus}` and posts `mj-preview-ready`); phone admin opens it full screen. Admin views set
    `content-visibility:visible` (style.css skips off-screen `main > section`, which also trapped fixed children).
  - Feel: piece flies into the cart that is on screen (tab bar on phones), cart remove → toast with Undo (`toastAct`),
    quick-view zoom (hover / double-tap, `bindZoom`), festival shower once per visit (`festShower`), toast sized to content.
  - Speed: live `.dot` pulses with a compositor `::after` ring; hero loops pause off screen (`.paused` on hero/strip/ribbon);
    phones (`LITE`) go `html.calm` after 7 s without input (named moving parts + golden threads stop; wake is debounced 320 ms
    so it never lands mid-scroll, `threadsWake()`). Idle CPU on a phone ≈ 0 instead of ~85 %.

## Android app (`android/`, see ANDROID-APP.md)
- Trusted Web Activity (androidbrowserhelper 2.8.0, AGP 8.9.1, Gradle 8.11.1 wrapper, compile/target 36, minSdk 24), package
  `com.maajewellers.app`, launch `/index.html?source=twa`, verified app links for the whole host, 4 static shortcuts (shop, rates, smart services, orders), WebView fallback.
  Notification delegation (v12): `POST_NOTIFICATIONS`, `NotificationPermissionRequestActivity`, library `DelegationService` with
  small icon `@drawable/ic_notification` → the site's web-push notifications show as the app's own.
  Icons/splash are rendered from `assets/logo.svg` (coin badge on #17110A); store icon `android/store/icon-512.png`.
- Built only by GitHub Actions (`.github/workflows/android-app.yml`; this sandbox has no Android SDK and its proxy blocks
  Actions secrets). Signing key = `android/keystore.enc` (AES-256 + PBKDF2 600k, encrypted with the owner's secret
  `ANDROID_KEY_PASS`, alias `maa`); `android/ci/key.sh` creates it on the first signed run and writes `.well-known/assetlinks.json`
  (+ `android/extra-fingerprints.txt`, e.g. Play App Signing). Never edit assetlinks.json by hand; never commit a plain keystore.
  No secret → debug preview build + emulator screenshots on the `app-preview` pre-release. Signed → release `app-v1.0.<run>` with
  `maa-jewellers.apk` + `.aab` (+ emulator screenshots), marked latest; `/app.apk` (vercel.json redirect) → latest APK.
- Site side: `IN_APP` (sessionStorage `mj_twa`, from `?source=twa` or `android-app://` referrer) adds `html.in-app`; `initApk()`
  shows `.app-get` links (footer + drawer, Android only, not standalone/in-app) once assetlinks.json names the package
  (`html.apk-ok`), `openApk()` dialog with 3 steps. sw.js never handles `/.well-known/` or `*.apk`.

## Common updates
- New BAJUS rate: owner publishes it in admin.html (no push). Fallback: edit `rates.json` and `BUILTIN`.
- Every new UI string needs both `bn` and `en` keys (I18N in app.js; admin strings in `A` in admin.js).
- Keep the invoice print palette white/black/gold; check it still fits one A4 page.
- Test headless (Playwright) at 1440 and 390 widths before pushing; `node --check assets/app.js`.
  For admin/order flows, copy the site and replace `assets/fb.js` with an in-memory mock exporting the same API
  (incl. `setOrderStatus(id, status, extra, pub)`, `idToken()`, and the account functions signUp/signIn/signInGoogle/
  getProfile/saveProfile/onMyOrders/onUsers with an auth listener list, onSmsLog); stub `/api/*` with Playwright routes.
