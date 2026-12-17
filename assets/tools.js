/* Maa Jewellers — smart services: virtual try-on, ring & bangle size, old gold value (BAJUS rule), gold savings plan,
   gift finder, video call / shop visit booking, weight converter and compare.
   Loaded on demand by app.js (services page, home service cards, quick-view buttons); uses the helpers on window.MJ.
   Photos for the try-on never leave the phone. */
(function () {
'use strict';
const M = window.MJ;
if (!M || M.tools) return;
const { $, $$, esc, ICON } = M;
const t = (k, v) => M.t(k, v);
const dg = (x) => M.dg(x);
const money = (n) => M.money(n);
const num = (n, d) => M.num(n, d);

/* ---------- words used only inside the tools (Bangla first) ---------- */
const S = {
  bn: {
    close: 'বন্ধ', back: 'ফিরে যান', next: 'পরের ধাপ', mm: 'মিমি', gram: 'গ্রাম', bhori: 'ভরি', ana: 'আনা', rati: 'রতি', point: 'পয়েন্ট',
    est: 'আনুমানিক', today_rate: 'আজকের দর', wa_send: 'হোয়াটসঅ্যাপে পাঠান', view: 'দেখুন', add_cart: 'কার্টে যোগ', shop_all: 'শপে সব দেখুন',
    // try-on
    to_start_t: 'আয়নায় পরে দেখুন', to_start_p: 'ক্যামেরা চালু করুন অথবা নিজের একটি ছবি বেছে নিন। গহনাটি আঙুল দিয়ে টেনে জায়গামতো বসান, দুই আঙুলে ছোট-বড় করুন ও ঘোরান।',
    to_cam: 'ক্যামেরা চালু করুন', to_photo: 'ছবি বেছে নিন', to_priv: 'ছবি শুধু আপনার ফোনেই থাকে — কোথাও পাঠানো হয় না।',
    to_flip: 'ক্যামেরা বদলান', to_snap: 'ছবি তুলুন', to_size: 'আকার', to_turn: 'ঘোরান', to_pick: 'অন্য গহনা', to_reset: 'আবার বসান',
    to_hint_face: 'মুখ ডিম্বাকৃতির মধ্যে রাখুন, তারপর গহনা টেনে বসান', to_hint_hand: 'হাত বা আঙুল ক্যামেরার সামনে রাখুন, তারপর গহনা টেনে বসান',
    to_nocam: 'ক্যামেরা চালু করা যায়নি। নিচের বোতাম থেকে একটি ছবি বেছে নিন।', to_saved: 'ছবি তৈরি', to_share: 'শেয়ার করুন', to_dl: 'ছবি রাখুন', to_again: 'আবার চেষ্টা',
    to_shared: 'শেয়ার করা হয়েছে', to_mark: 'মা জুয়েলার্স · পরশুরাম',
    // size
    sz_ring: 'আংটি', sz_bangle: 'চুড়ি / বালা', sz_screen: 'স্ক্রিনে মাপুন', sz_string: 'সুতো দিয়ে', sz_chart: 'মাপের তালিকা',
    sz_cal_t: 'ধাপ ১ · স্ক্রিন মিলিয়ে নিন', sz_cal_p: 'যেকোনো ব্যাংক, ডেবিট বা এটিএম কার্ড স্ক্রিনের উপর রাখুন। স্লাইডার টেনে সোনালি ফ্রেমটি কার্ডের সমান করুন — একবার করলেই হবে।',
    sz_cal_ok: 'মিলেছে, এগিয়ে যান', sz_recal: 'আবার মেলান',
    sz_ring_t: 'ধাপ ২ · আংটি মাপুন', sz_ring_p: 'যে আংটি ঠিকমতো লাগে সেটি স্ক্রিনে রাখুন। সোনালি বৃত্তের কিনারা আংটির ভেতরের কিনারার সাথে মেলান।',
    sz_bang_t: 'ধাপ ২ · চুড়ি মাপুন', sz_bang_p: 'যে চুড়ি ঠিকমতো লাগে সেটি স্ক্রিনে রাখুন। সোনালি বৃত্ত চুড়ির ভেতরের কিনারার সাথে মেলান।',
    sz_your: 'আপনার মাপ', sz_dia: 'ভেতরের ব্যাস', sz_circ: 'পরিধি', sz_save: 'এই মাপ মনে রাখুন', sz_saved: 'মাপ মনে রাখা হলো', sz_mine: 'আপনার রাখা মাপ: {s}',
    sz_str_ring: 'একটি সুতো বা কাগজের ফিতা আঙুলের গোড়ায় একবার পেঁচিয়ে দাগ দিন, তারপর স্কেল দিয়ে দৈর্ঘ্য মাপুন।',
    sz_str_bang: 'আঙুলগুলো একসাথে গুটিয়ে হাতের সবচেয়ে চওড়া অংশে সুতো পেঁচিয়ে দাগ দিন, তারপর দৈর্ঘ্য মাপুন।',
    sz_len: 'সুতোর দৈর্ঘ্য (মিমি)', sz_size: 'মাপ', sz_tip: 'দুই মাপের মাঝে পড়লে বড়টি নিন — আঙুল সন্ধ্যায় একটু মোটা থাকে।',
    // exchange
    ex_w: 'পুরনো গহনার ওজন', ex_unit_bh: 'ভরি-আনা', ex_unit_g: 'গ্রাম', ex_kt: 'ক্যারেট', ex_value: 'আজকের সোনার মূল্য',
    ex_exch: 'এখানে বদলালে পাবেন', ex_sell: 'নগদে বিক্রিতে পাবেন', ex_cut: '{p}% বাদ',
    ex_rule: 'বাজুসের নিয়ম: মজুরি ও পাথরের দাম বাদ দিয়ে সোনার মূল্য থেকে বদলে {x}% ও বিক্রিতে {y}% বাদ যায়। দোকানে সোনা পরীক্ষার পর চূড়ান্ত দাম ঠিক হবে।',
    ex_cta: 'পুরনো সোনা নিয়ে আসতে চাই', ex_msg: 'আসসালামু আলাইকুম / নমস্কার, মা জুয়েলার্স। আমার পুরনো সোনা বদলে নতুন গহনা নিতে চাই।\nওজন: {w}\nক্যারেট: {k}\nআনুমানিক মূল্য: {v} (বদলে {e})',
    // savings
    sv_amt: 'প্রতি মাসে জমা', sv_months: 'কত মাস', sv_kt: 'কোন সোনা', sv_total: 'মোট জমা', sv_bonus: 'দোকানের উপহার', sv_value: 'হাতে থাকবে',
    sv_gold: 'আজকের দরে গহনা হবে প্রায়', sv_pure: 'শুধু সোনার হিসাবে', sv_mon: '{n} মাস', sv_note: 'আজকের দর ধরে আনুমানিক হিসাব; কেনার দিনের দরে চূড়ান্ত হবে।',
    sv_picks: 'এই টাকায় যা নিতে পারবেন', sv_join: 'সঞ্চয় স্কিমে যোগ দিন', sv_browse: 'এই বাজেটের গহনা দেখুন',
    sv_msg: 'আসসালামু আলাইকুম / নমস্কার, মা জুয়েলার্স। আমি স্বর্ণ সঞ্চয় স্কিমে যোগ দিতে চাই।\nপ্রতি মাসে: {a}\nমেয়াদ: {m} মাস',
    sv_scheme: 'মা জুয়েলার্স সঞ্চয় স্কিম: {m} মাস জমালে শেষে দোকান দেবে এক কিস্তির {b}% উপহার।',
    // converter
    cv_from: 'ওজন লিখুন', cv_eq: '১ ভরি = ১৬ আনা = ৯৬ রতি = ৯৬০ পয়েন্ট = ১১.৬৬৪ গ্রাম', cv_worth: 'আজকের দরে সোনার মূল্য',
    // gift
    gf_q1: 'কার জন্য উপহার?', gf_q2: 'কোন উপলক্ষে?', gf_q3: 'বাজেট কত?', gf_res: 'আপনার জন্য বাছাই করা', gf_none: 'এই বাজেটে মিলছে না — একটু বেশি বাজেটে দেখুন বা কাস্টম অর্ডার করুন।',
    gf_again: 'আবার খুঁজুন', gf_custom: 'নিজের ডিজাইনে বানান',
    w_wife: 'স্ত্রী', w_mother: 'মা', w_sister: 'বোন', w_daughter: 'মেয়ে', w_friend: 'বন্ধু', w_self: 'নিজের জন্য',
    o_wedding: 'বিয়ে', o_engage: 'এনগেজমেন্ট', o_bday: 'জন্মদিন', o_anniv: 'বিবাহবার্ষিকী', o_eid: 'ঈদ / পূজা', o_any: 'এমনিই',
    // visit
    vs_type: 'কীভাবে দেখতে চান', vs_shop: 'দোকানে আসবো', vs_video: 'ভিডিও কলে দেখবো', vs_day: 'কোন দিন', vs_time: 'কখন',
    vs_name: 'আপনার নাম', vs_phone: 'মোবাইল নম্বর', vs_note: 'কী দেখতে চান (ঐচ্ছিক)', vs_send: 'সময় নিশ্চিত করুন',
    vs_need: 'নাম ও সঠিক মোবাইল নম্বর দিন', vs_today: 'আজ', vs_tomorrow: 'আগামীকাল',
    vs_done_t: 'অনুরোধ তৈরি', vs_done_p: 'হোয়াটসঅ্যাপে বার্তাটি পাঠালেই আমরা সময় নিশ্চিত করবো।', vs_cal: 'ক্যালেন্ডারে রাখুন',
    vs_msg: 'আসসালামু আলাইকুম / নমস্কার, মা জুয়েলার্স।\n{type} — {day}, {time}\nনাম: {name}\nমোবাইল: {phone}{note}',
    vs_video_l: 'ভিডিও কলে গহনা দেখতে চাই', vs_shop_l: 'দোকানে এসে গহনা দেখতে চাই',
    vs_info: 'ভিডিও কল হবে হোয়াটসঅ্যাপে — আমরা গহনা হাতে নিয়ে কাছ থেকে দেখাবো, দাম ও ওজন বলে দেবো।',
    // compare
    cm_empty: 'এখনো কিছু বাছা হয়নি', cm_empty_p: 'শপে যেকোনো গহনা খুলে “তুলনায় যোগ” চাপুন — ৩টি পর্যন্ত পাশাপাশি দেখা যাবে।', cm_go: 'শপে যান',
    cm_cat: 'ধরন', cm_kt: 'ক্যারেট', cm_w: 'ওজন', cm_rate: 'ভরির দর', cm_gold: 'সোনার দাম', cm_mk: 'মজুরি', cm_total: 'আনুমানিক মোট', cm_best: 'সবচেয়ে সাশ্রয়ী', cm_rm: 'সরান', cm_clear: 'সব সরান'
  },
  en: {
    close: 'Close', back: 'Back', next: 'Next', mm: 'mm', gram: 'g', bhori: 'bhori', ana: 'ana', rati: 'rati', point: 'point',
    est: 'Estimated', today_rate: "Today's rate", wa_send: 'Send on WhatsApp', view: 'View', add_cart: 'Add to cart', shop_all: 'See all in the shop',
    to_start_t: 'Try it on', to_start_p: 'Turn on the camera or pick a photo of yourself. Drag the piece into place with a finger; pinch with two fingers to resize and turn it.',
    to_cam: 'Turn on camera', to_photo: 'Pick a photo', to_priv: 'Your photo stays on your phone — it is never uploaded.',
    to_flip: 'Switch camera', to_snap: 'Take photo', to_size: 'Size', to_turn: 'Turn', to_pick: 'Other pieces', to_reset: 'Place again',
    to_hint_face: 'Keep your face inside the oval, then drag the piece into place', to_hint_hand: 'Hold your hand or finger in front of the camera, then drag the piece into place',
    to_nocam: 'The camera could not start. Pick a photo with the button below.', to_saved: 'Photo ready', to_share: 'Share', to_dl: 'Save photo', to_again: 'Try again',
    to_shared: 'Shared', to_mark: 'Maa Jewellers · Parashuram',
    sz_ring: 'Ring', sz_bangle: 'Bangle', sz_screen: 'On screen', sz_string: 'With a string', sz_chart: 'Size chart',
    sz_cal_t: 'Step 1 · Match your screen', sz_cal_p: 'Hold any bank, debit or ATM card on the screen. Drag the slider until the gold frame is exactly the size of the card — you only do this once.',
    sz_cal_ok: 'It matches — next', sz_recal: 'Match again',
    sz_ring_t: 'Step 2 · Measure a ring', sz_ring_p: 'Put a ring that fits you well on the screen. Match the gold circle to the inside edge of the ring.',
    sz_bang_t: 'Step 2 · Measure a bangle', sz_bang_p: 'Put a bangle that fits you well on the screen. Match the gold circle to the inside edge of the bangle.',
    sz_your: 'Your size', sz_dia: 'Inner diameter', sz_circ: 'Circumference', sz_save: 'Remember this size', sz_saved: 'Size saved', sz_mine: 'Your saved size: {s}',
    sz_str_ring: 'Wrap a string or paper strip once around the base of your finger, mark it, then measure the length with a ruler.',
    sz_str_bang: 'Fold your fingers together, wrap a string around the widest part of your hand, mark it and measure the length.',
    sz_len: 'String length (mm)', sz_size: 'Size', sz_tip: 'Between two sizes? Take the larger one — fingers are a little thicker in the evening.',
    ex_w: 'Weight of the old jewellery', ex_unit_bh: 'Bhori-ana', ex_unit_g: 'Grams', ex_kt: 'Carat', ex_value: "Today's gold value",
    ex_exch: 'Exchange here and get', ex_sell: 'Sell for cash and get', ex_cut: '{p}% off',
    ex_rule: 'BAJUS rule: making and stone prices are left out, then {x}% is taken off the gold value for an exchange and {y}% for a sale. The final price is set after the gold is tested at the shop.',
    ex_cta: 'I want to bring my old gold', ex_msg: 'Hello Maa Jewellers. I want to exchange my old gold for new jewellery.\nWeight: {w}\nCarat: {k}\nEstimated value: {v} (exchange {e})',
    sv_amt: 'Save each month', sv_months: 'For how long', sv_kt: 'Which gold', sv_total: 'Total saved', sv_bonus: "Shop's gift", sv_value: 'You will have',
    sv_gold: "Jewellery at today's rate, about", sv_pure: 'As pure gold value', sv_mon: '{n} months', sv_note: "Estimate at today's rate; the rate on the day you buy decides.",
    sv_picks: 'What this could buy', sv_join: 'Join the savings scheme', sv_browse: 'See pieces in this budget',
    sv_msg: 'Hello Maa Jewellers. I want to join the gold savings scheme.\nEach month: {a}\nLength: {m} months',
    sv_scheme: 'Maa Jewellers savings scheme: save for {m} months and the shop adds {b}% of one instalment as a gift.',
    cv_from: 'Enter a weight', cv_eq: '1 bhori = 16 ana = 96 rati = 960 point = 11.664 g', cv_worth: "Gold value at today's rate",
    gf_q1: 'Who is it for?', gf_q2: 'What is the occasion?', gf_q3: 'What is your budget?', gf_res: 'Picked for you', gf_none: 'Nothing in this budget yet — try a little higher, or order a custom design.',
    gf_again: 'Start again', gf_custom: 'Design your own',
    w_wife: 'Wife', w_mother: 'Mother', w_sister: 'Sister', w_daughter: 'Daughter', w_friend: 'Friend', w_self: 'Myself',
    o_wedding: 'Wedding', o_engage: 'Engagement', o_bday: 'Birthday', o_anniv: 'Anniversary', o_eid: 'Eid / Puja', o_any: 'Just because',
    vs_type: 'How would you like to see it', vs_shop: 'Visit the shop', vs_video: 'Video call', vs_day: 'Which day', vs_time: 'What time',
    vs_name: 'Your name', vs_phone: 'Mobile number', vs_note: 'What you would like to see (optional)', vs_send: 'Confirm the time',
    vs_need: 'Enter your name and a valid mobile number', vs_today: 'Today', vs_tomorrow: 'Tomorrow',
    vs_done_t: 'Request ready', vs_done_p: 'Send the WhatsApp message and we will confirm your time.', vs_cal: 'Add to calendar',
    vs_msg: 'Hello Maa Jewellers.\n{type} — {day}, {time}\nName: {name}\nMobile: {phone}{note}',
    vs_video_l: 'I would like to see jewellery on a video call', vs_shop_l: 'I would like to visit the shop to see jewellery',
    vs_info: 'The video call is on WhatsApp — we hold each piece up close and tell you its weight and price.',
    cm_empty: 'Nothing picked yet', cm_empty_p: 'Open any piece in the shop and tap “Compare” — up to 3 sit side by side here.', cm_go: 'Go to the shop',
    cm_cat: 'Type', cm_kt: 'Carat', cm_w: 'Weight', cm_rate: 'Rate per bhori', cm_gold: 'Gold value', cm_mk: 'Making', cm_total: 'Estimated total', cm_best: 'Best value', cm_rm: 'Remove', cm_clear: 'Clear all'
  }
};
const s = (k, v) => {
  let x = (S[M.lang] || S.bn)[k]; if (x == null) x = S.bn[k] != null ? S.bn[k] : k;
  if (v) Object.keys(v).forEach(n => { x = x.split('{' + n + '}').join(v[n]); });
  return x;
};
const DAY = { bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };

/* ---------- dialog host ---------- */
let cur = null, cleanup = null;
function host() {
  let d = $('#toolDlg');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', '<dialog class="dlg wide tool-dlg" id="toolDlg" aria-labelledby="tlT"><div class="dlg-in glass" id="toolBody"></div></dialog>');
    d = $('#toolDlg');
    d.addEventListener('close', () => { if (cleanup) { try { cleanup(); } catch (e) { /* */ } cleanup = null; } cur = null; });
  }
  return d;
}
function open(id, opt) {
  const T = TOOL[id]; if (!T) return;
  const d = host();
  if (cleanup) { try { cleanup(); } catch (e) { /* */ } cleanup = null; }
  cur = id;
  $('#toolBody').innerHTML = `<button class="tbtn dlg-x" type="button" data-close-dlg aria-label="${esc(s('close'))}">${ICON.x}</button>
    <header class="tl-h"><span class="tl-ic">${ICON['t_' + id]}</span><div><h3 id="tlT">${t('t_' + id)}</h3><p>${t('d_' + id)}</p></div></header>
    <div class="tl-b" id="tlB"></div>`;
  d.dataset.cur = id;
  cleanup = T(($('#tlB')), opt || {}) || null;
  if (!d.open) M.openDlg(d);
}

/* ---------- small helpers ---------- */
const seg = (name, items, val) => `<div class="seg" role="group">${items.map(([v, l]) => `<button type="button" data-${name}="${v}" aria-pressed="${String(val) === String(v)}">${l}</button>`).join('')}</div>`;
const ktChips = (name, val) => seg(name, M.CARATS.map(k => [k, M.ktLabel(k)]), val);
const bhori = (b, a, r, p) => (+b || 0) + (+a || 0) / 16 + (+r || 0) / 96 + (+p || 0) / 960;
const parts = (w) => { let pts = Math.round(w * 960); const b = Math.floor(pts / 960); pts -= b * 960; const a = Math.floor(pts / 60); pts -= a * 60; const r = Math.floor(pts / 10); return { b, a, r, p: pts - r * 10 }; };
const fixNum = (v) => String(v || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[^\d.]/g, '');
function countTo(el, to, fmt) {
  if (!el) return;
  const from = +el.dataset.v || 0; el.dataset.v = to;
  if (M.reduce || Math.abs(to - from) < 1) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), dur = 520;
  const step = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const wa = (msg) => { window.open(M.waLink(msg), '_blank', 'noopener'); };
const thumb = (p) => `<span class="tl-th">${M.art(p.cat, p.gem)}${M.photo(p, 360)}</span>`;
function miniCard(p, kt) {
  const e = M.estimate(p, kt || p.kt);
  return `<button class="tl-mini glass" type="button" data-open="${p.id}">${thumb(p)}<span class="tl-mn">${esc(M.pName(p))}</span><b>${money(e.total)}</b></button>`;
}
function bindMini(root) {
  root.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { M.closeDlg($('#toolDlg')); setTimeout(() => M.openQV(b.dataset.open), 260); } });
}

/* =====================================================================
   1) VIRTUAL TRY-ON — camera or photo, drag / pinch / turn the piece, save a picture
   ===================================================================== */
const FACE = ['earrings', 'necklace', 'chain', 'pendant', 'nosepin'];
const PLACE = {
  earrings: [{ x: .3, y: .6, w: .12 }, { x: .7, y: .6, w: .12 }],
  necklace: [{ x: .5, y: .9, w: .66 }], chain: [{ x: .5, y: .9, w: .62 }], pendant: [{ x: .5, y: .88, w: .44 }],
  nosepin: [{ x: .5, y: .54, w: .07 }], ring: [{ x: .5, y: .52, w: .26 }], bangles: [{ x: .5, y: .56, w: .5 }], bracelet: [{ x: .5, y: .56, w: .5 }]
};
const VB = { earrings: '60 32 80 170', nosepin: '106 62 88 88' };
let spriteInner = null;
function pieceSrc(cat, gem) {
  if (spriteInner === null) spriteInner = M.spriteHTML().replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const inner = M.art(cat, gem).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${VB[cat] || '0 0 300 250'}">${spriteInner}${inner}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function toolTryon(B, opt) {
  const list = M.catalog.filter(p => !p.hidden && PLACE[p.cat]);
  let p = M.prod(opt.pid) || list.find(x => x.cat === 'earrings') || list[0];
  let stream = null, facing = 'user', items = [], sel = 0, bgImg = null, mode = 'start';
  B.innerHTML = `<div class="to-wrap">
    <div class="to-stage" id="toStage">
      <video id="toVid" playsinline muted autoplay></video><img id="toBg" alt="" hidden>
      <div class="to-guide" id="toGuide" hidden></div><div class="to-layer" id="toLayer"></div>
      <div class="to-start" id="toStart"><span class="to-orb">${ICON.t_tryon}</span><b>${s('to_start_t')}</b><p>${s('to_start_p')}</p>
        <div class="to-btns"><button class="btn btn-gold" type="button" id="toCam">${s('to_cam')}</button>
        <label class="btn btn-line"><input type="file" accept="image/*" id="toFile" hidden>${s('to_photo')}</label></div>
        <small>${s('to_priv')}</small></div>
      <div class="to-hint" id="toHint" hidden></div>
      <div class="to-shot" id="toShot" hidden></div>
    </div>
    <div class="to-side">
      <div class="to-ctrl" id="toCtrl" hidden>
        <label class="to-sl"><span>${s('to_size')}</span><input type="range" id="toW" min="3" max="100" step=".5"></label>
        <label class="to-sl"><span>${s('to_turn')}</span><input type="range" id="toR" min="-60" max="60" step="1"></label>
        <div class="to-acts"><button class="tbtn" type="button" id="toFlip" title="${esc(s('to_flip'))}" aria-label="${esc(s('to_flip'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M9.5 13.5a2.5 2.5 0 0 0 4.6 1.3M14.5 12.5a2.5 2.5 0 0 0-4.6-1.3"/></svg></button>
          <label class="tbtn" title="${esc(s('to_photo'))}" aria-label="${esc(s('to_photo'))}"><input type="file" accept="image/*" id="toFile2" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg></label>
          <button class="tbtn" type="button" id="toReset" title="${esc(s('to_reset'))}" aria-label="${esc(s('to_reset'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/></svg></button>
          <button class="btn btn-gold to-snap" type="button" id="toSnap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="13" r="4"/><path d="M4 8h3l2-3h6l2 3h3v11H4z"/></svg><span>${s('to_snap')}</span></button></div>
      </div>
      <div class="to-pick"><b>${s('to_pick')}</b><div class="to-strip" id="toStrip">${list.map(x => `<button type="button" class="to-it ${x.id === p.id ? 'on' : ''}" data-pid="${x.id}" title="${esc(M.pName(x))}">${M.art(x.cat, x.gem)}</button>`).join('')}</div></div>
    </div></div>`;
  const stage = $('#toStage', B), vid = $('#toVid', B), bg = $('#toBg', B), layer = $('#toLayer', B), hint = $('#toHint', B);
  const isFace = () => FACE.includes(p.cat);
  function place() {
    const src = pieceSrc(p.cat, p.gem);
    items = PLACE[p.cat].map(o => Object.assign({ rot: 0 }, o));
    layer.innerHTML = items.map((o, i) => `<img class="to-item ${i === sel ? 'sel' : ''}" data-i="${i}" src="${src}" alt="${esc(M.pName(p))}" draggable="false">`).join('');
    sel = 0; draw(); sync();
    $('#toGuide', B).hidden = !isFace() || mode === 'start';
    hint.textContent = s(isFace() ? 'to_hint_face' : 'to_hint_hand');
  }
  function draw() {
    $$('.to-item', layer).forEach((im, i) => {
      const o = items[i]; im.style.left = (o.x * 100) + '%'; im.style.top = (o.y * 100) + '%'; im.style.width = (o.w * 100) + '%';
      im.style.transform = `translate(-50%,-50%) rotate(${o.rot}deg)`; im.classList.toggle('sel', i === sel);
    });
  }
  const sync = () => { const o = items[sel]; if (!o) return; $('#toW', B).value = o.w * 100; $('#toR', B).value = o.rot; };
  const pair = () => p.cat === 'earrings';
  function setW(w) { w = Math.max(.03, Math.min(1, w)); if (pair()) items.forEach(o => { o.w = w; }); else items[sel].w = w; }
  // pointers: one finger drags the chosen piece, two fingers resize and turn it
  const pts = new Map(); let base = null;
  stage.addEventListener('pointerdown', e => {
    if (mode === 'start' || e.target.closest('.to-start,.to-shot')) return;
    const it = e.target.closest('.to-item'); if (it) { sel = +it.dataset.i; draw(); sync(); }
    stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); base = null; hint.hidden = true;
  });
  stage.addEventListener('pointermove', M.raf1(e => {
    if (!pts.has(e.pointerId)) return;
    const r = stage.getBoundingClientRect(), prev = pts.get(e.pointerId), o = items[sel]; if (!o) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { o.x = Math.max(0, Math.min(1, o.x + (e.clientX - prev.x) / r.width)); o.y = Math.max(0, Math.min(1, o.y + (e.clientY - prev.y) / r.height)); }
    else {
      const [a, b] = [...pts.values()], dist = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      if (!base) base = { dist, ang, w: o.w, rot: o.rot };
      setW(base.w * dist / base.dist); o.rot = Math.max(-90, Math.min(90, base.rot + ang - base.ang));
    }
    draw(); sync();
  }));
  const up = (e) => { pts.delete(e.pointerId); base = null; };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', e => { if (mode === 'start') return; e.preventDefault(); setW(items[sel].w * (e.deltaY < 0 ? 1.06 : .94)); draw(); sync(); }, { passive: false });
  $('#toW', B).addEventListener('input', e => { setW(+e.target.value / 100); draw(); });
  $('#toR', B).addEventListener('input', e => { items[sel].rot = +e.target.value; draw(); });
  $('#toReset', B).addEventListener('click', place);
  $('#toStrip', B).addEventListener('click', e => {
    const b = e.target.closest('[data-pid]'); if (!b) return;
    p = M.prod(b.dataset.pid); $$('.to-it', B).forEach(x => x.classList.toggle('on', x === b)); place();
    if (mode === 'cam' && isFace() !== (facing === 'user')) startCam(isFace() ? 'user' : 'environment');
  });
  function ready(m) {
    mode = m; $('#toStart', B).hidden = true; $('#toCtrl', B).hidden = false; stage.classList.add('live');
    $('#toGuide', B).hidden = !isFace(); hint.hidden = false; vid.hidden = m !== 'cam'; bg.hidden = m !== 'img';
    if (!items.length) place();
  }
  function stopCam() { if (stream) { stream.getTracks().forEach(tr => tr.stop()); stream = null; } }
  async function startCam(f) {
    stopCam(); facing = f || facing;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nocam');
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      vid.srcObject = stream; stage.classList.toggle('mirror', facing === 'user');
      try { await vid.play(); } catch (e) { /* autoplay */ }
      ready('cam');
    } catch (e) {
      $('#toStart p', B).textContent = s('to_nocam'); $('#toCam', B).hidden = true; M.toast(s('to_nocam'), true);
    }
  }
  function usePhoto(file) {
    if (!file) return;
    stopCam(); stage.classList.remove('mirror');
    if (bgImg) URL.revokeObjectURL(bgImg);
    bgImg = URL.createObjectURL(file); bg.src = bgImg; bg.onload = () => ready('img');
  }
  $('#toCam', B).addEventListener('click', () => startCam(isFace() ? 'user' : 'environment'));
  $('#toFlip', B).addEventListener('click', () => startCam(facing === 'user' ? 'environment' : 'user'));
  ['#toFile', '#toFile2'].forEach(id => $(id, B).addEventListener('change', e => usePhoto(e.target.files && e.target.files[0])));
  // the picture: background (camera frame or photo, cropped like on screen) + the pieces + a small gold mark
  $('#toSnap', B).addEventListener('click', async () => {
    const r = stage.getBoundingClientRect(), k = Math.min(2, 1600 / r.width), W = Math.round(r.width * k), H = Math.round(r.height * k);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const src = mode === 'cam' ? vid : bg, sw = mode === 'cam' ? vid.videoWidth : bg.naturalWidth, sh = mode === 'cam' ? vid.videoHeight : bg.naturalHeight;
    if (sw && sh) {
      const sc = Math.max(W / sw, H / sh), dw = sw * sc, dh = sh * sc;
      g.save(); if (mode === 'cam' && facing === 'user') { g.translate(W, 0); g.scale(-1, 1); }
      g.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh); g.restore();
    } else { g.fillStyle = '#120d06'; g.fillRect(0, 0, W, H); }
    for (const [i, im] of $$('.to-item', layer).entries()) {
      const o = items[i]; if (!im.complete) await new Promise(ok => { im.onload = ok; });
      const w = o.w * W, h = w * (im.naturalHeight / im.naturalWidth || 1);
      g.save(); g.translate(o.x * W, o.y * H); g.rotate(o.rot * Math.PI / 180); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    }
    g.font = `600 ${Math.round(W * .032)}px 'Hind Siliguri','Jost',sans-serif`; g.textAlign = 'right'; g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillText(s('to_mark'), W - W * .03 + 1, H - H * .03 + 1); g.fillStyle = '#f6e27a'; g.fillText(s('to_mark'), W - W * .03, H - H * .03);
    c.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob), shot = $('#toShot', B);
      shot.innerHTML = `<img src="${url}" alt=""><div class="to-btns"><button class="btn btn-gold" type="button" id="toShare">${ICON.share}<span>${s('to_share')}</span></button>
        <a class="btn btn-line" href="${url}" download="maa-jewellers-${p.id}.jpg">${s('to_dl')}</a><button class="btn btn-line" type="button" id="toBack">${s('to_again')}</button></div>`;
      shot.hidden = false; M.burst($('#toSnap', B), 12);
      $('#toBack', B).onclick = () => { shot.hidden = true; };
      const file = new File([blob], `maa-jewellers-${p.id}.jpg`, { type: 'image/jpeg' });
      const canShare = navigator.canShare && navigator.canShare({ files: [file] });
      if (!canShare) $('#toShare', B).hidden = true;
      $('#toShare', B).onclick = async () => { try { await navigator.share({ files: [file], title: M.pName(p), text: M.pName(p) + ' · ' + t('brand') }); M.toast(s('to_shared')); } catch (e) { /* cancelled */ } };
    }, 'image/jpeg', .9);
  });
  place();
  return () => { stopCam(); if (bgImg) URL.revokeObjectURL(bgImg); };
}

/* =====================================================================
   2) RING & BANGLE SIZE — on the screen (card-calibrated), with a string, or from the chart
   ===================================================================== */
// Indian / Bangladeshi ring sizes: size, inner circumference (mm), inner diameter (mm)
const RING = [[1, 41.01, 13.1], [2, 42.7, 13.3], [3, 42.9, 13.7], [4, 43.6, 13.9], [5, 44.8, 14.3], [6, 46.1, 14.7], [7, 47.4, 15.1], [8, 48, 15.3], [9, 48.7, 15.5], [10, 50, 15.9],
  [11, 51.2, 16.3], [12, 51.9, 16.5], [13, 53.1, 16.9], [14, 54.4, 17.3], [15, 55.1, 17.5], [16, 56.3, 17.9], [17, 57, 18.1], [18, 58.3, 18.5], [19, 58.9, 18.8], [20, 60.2, 19.2],
  [21, 60.8, 19.4], [22, 62.1, 19.8], [23, 62.7, 20], [24, 64, 20.4], [25, 64.6, 20.6], [26, 65.9, 21], [27, 67.2, 21.1], [28, 67.8, 21.6], [29, 69.1, 22], [30, 71, 22.3]];
// bangle sizes are inches + sixteenths of the inner diameter: 2.4 = 2 4/16 in
const BANGLE = [['2.2', 53.98], ['2.4', 57.15], ['2.6', 60.33], ['2.8', 63.5], ['2.10', 66.68], ['2.12', 69.85]];
const CARD_W = 85.6, CARD_H = 53.98;
const ringBy = (d) => RING.reduce((a, b) => (Math.abs(b[2] - d) < Math.abs(a[2] - d) ? b : a));
const bangBy = (d) => BANGLE.reduce((a, b) => (Math.abs(b[1] - d) < Math.abs(a[1] - d) ? b : a));
function toolSize(B, opt) {
  let kind = opt.kind === 'bangle' ? 'bangle' : 'ring', how = 'screen', step = M.LS.get('mj_ppm', 0) ? 'measure' : 'cal';
  let ppm = +M.LS.get('mj_ppm', 0) || (M.fine ? 3.78 : 6.2), d = kind === 'ring' ? 17.3 : 57.2;
  const bangleFits = () => (B.clientWidth || innerWidth) - 20 >= 72 * ppm;
  if (kind === 'bangle' && !bangleFits()) how = 'string';
  const saved = M.LS.get('mj_size', {}) || {};
  function render() {
    const mine = saved[kind];
    const hows = [['screen', s('sz_screen')], ['string', s('sz_string')], ['chart', s('sz_chart')]].filter(h => h[0] !== 'screen' || kind === 'ring' || bangleFits());
    B.innerHTML = `<div class="sz-top">${seg('k', [['ring', s('sz_ring')], ['bangle', s('sz_bangle')]], kind)}${seg('h', hows, how)}</div>
      ${mine ? `<p class="sz-mine">${ICON.t_size}<span>${s('sz_mine', { s: dg(mine) })}</span></p>` : ''}
      <div class="sz-body" id="szBody"></div>`;
    const body = $('#szBody', B);
    if (how === 'chart') {
      body.innerHTML = kind === 'ring'
        ? `<div class="sz-chart"><table><thead><tr><th>${s('sz_size')}</th><th>${s('sz_dia')}</th><th>${s('sz_circ')}</th></tr></thead><tbody>${RING.map(r => `<tr><td><b>${dg(r[0])}</b></td><td>${dg(num(r[2], 1))} ${s('mm')}</td><td>${dg(num(r[1], 1))} ${s('mm')}</td></tr>`).join('')}</tbody></table></div>`
        : `<div class="sz-chart"><table><thead><tr><th>${s('sz_size')}</th><th>${s('sz_dia')}</th><th>${s('sz_circ')}</th></tr></thead><tbody>${BANGLE.map(r => `<tr><td><b>${dg(r[0])}</b></td><td>${dg(num(r[1], 1))} ${s('mm')}</td><td>${dg(num(r[1] * Math.PI, 0))} ${s('mm')}</td></tr>`).join('')}</tbody></table></div>`;
      return;
    }
    if (how === 'string') {
      body.innerHTML = `<p class="tl-p">${s(kind === 'ring' ? 'sz_str_ring' : 'sz_str_bang')}</p>
        <label class="tl-f"><span>${s('sz_len')}</span><input type="text" inputmode="decimal" id="szLen" placeholder="${kind === 'ring' ? '54' : '180'}"></label>
        <div class="sz-res" id="szRes"></div><p class="tl-note">${s('sz_tip')}</p>`;
      $('#szLen', B).addEventListener('input', e => { const c = +fixNum(e.target.value); showRes(c > 0 ? c / Math.PI : 0, $('#szRes', B)); });
      return;
    }
    if (step === 'cal') {
      body.innerHTML = `<h4 class="tl-st">${s('sz_cal_t')}</h4><p class="tl-p">${s('sz_cal_p')}</p>
        <div class="sz-pad"><div class="sz-card" id="szCard"><i></i><span>${dg('54 × 85.6')} ${s('mm')}</span></div></div>
        <input class="tl-range" type="range" id="szPpm" min="2.5" max="9.5" step=".01" value="${ppm}">
        <button class="btn btn-gold tl-wide" type="button" id="szCalOk">${s('sz_cal_ok')}</button>`;
      const card = $('#szCard', B), fit = () => { card.style.width = (CARD_H * ppm) + 'px'; card.style.height = (CARD_W * ppm) + 'px'; };
      fit(); $('#szPpm', B).addEventListener('input', e => { ppm = +e.target.value; fit(); });
      $('#szCalOk', B).addEventListener('click', () => { M.LS.set('mj_ppm', ppm); step = 'measure'; render(); });
      return;
    }
    const lo = kind === 'ring' ? 12.5 : 50, hi = kind === 'ring' ? 23.5 : 72;
    d = Math.min(hi, Math.max(lo, d));
    body.innerHTML = `<h4 class="tl-st">${s(kind === 'ring' ? 'sz_ring_t' : 'sz_bang_t')}</h4><p class="tl-p">${s(kind === 'ring' ? 'sz_ring_p' : 'sz_bang_p')}</p>
      <div class="sz-pad ${kind}"><div class="sz-ring" id="szRing"><i></i></div></div>
      <input class="tl-range" type="range" id="szD" min="${lo}" max="${hi}" step=".1" value="${d}">
      <div class="sz-res" id="szRes"></div>
      <div class="tl-row"><button class="btn btn-gold" type="button" id="szSave">${s('sz_save')}</button><button class="btn btn-line" type="button" id="szRecal">${s('sz_recal')}</button></div>
      <p class="tl-note">${s('sz_tip')}</p>`;
    const ring = $('#szRing', B), fit = () => { const px = d * ppm; ring.style.width = ring.style.height = px + 'px'; showRes(d, $('#szRes', B)); };
    fit(); $('#szD', B).addEventListener('input', e => { d = +e.target.value; fit(); });
    $('#szRecal', B).addEventListener('click', () => { step = 'cal'; render(); });
    $('#szSave', B).addEventListener('click', e => { const z = kind === 'ring' ? ringBy(d)[0] : bangBy(d)[0]; saved[kind] = z; M.LS.set('mj_size', saved); M.toast(s('sz_saved')); M.burst(e.currentTarget, 10); });
  }
  function showRes(dia, el) {
    if (!el) return;
    if (!(dia > 5)) { el.innerHTML = ''; return; }
    const z = kind === 'ring' ? ringBy(dia)[0] : bangBy(dia)[0];
    el.innerHTML = `<span>${s('sz_your')}</span><b>${dg(z)}</b><small>${s('sz_dia')} ${dg(num(dia, 1))} ${s('mm')} · ${s('sz_circ')} ${dg(num(dia * Math.PI, 1))} ${s('mm')}</small>`;
  }
  B.addEventListener('click', e => {
    const k = e.target.closest('[data-k]'); if (k) { kind = k.dataset.k; d = kind === 'ring' ? 17.3 : 57.2; if (kind === 'bangle' && how === 'screen' && !bangleFits()) how = 'string'; render(); return; }
    const h = e.target.closest('[data-h]'); if (h) { how = h.dataset.h; render(); }
  });
  render();
}

/* =====================================================================
   3) OLD GOLD VALUE — BAJUS rule (exchange / sell deductions set by the shop in the admin panel)
   ===================================================================== */
function toolExch(B) {
  const st = { unit: 'bh', b: '1', a: '', r: '', p: '', g: '', kt: 'k22' };
  B.innerHTML = `<div class="tl-two"><div>
      <div class="tl-lbl">${s('ex_w')}</div>${seg('u', [['bh', s('ex_unit_bh')], ['g', s('ex_unit_g')]], st.unit)}
      <div class="wt-in" id="exW"></div>
      <div class="tl-lbl">${s('ex_kt')}</div>${ktChips('kt', st.kt)}
    </div><div class="ex-out">
      <div class="ex-card"><span>${s('ex_value')}</span><b id="exV">৳ ০</b><small id="exRate"></small></div>
      <div class="ex-card gold"><span>${s('ex_exch')}</span><b id="exE">৳ ০</b><small>${s('ex_cut', { p: dg(M.CONFIG.exchangePct) })}</small></div>
      <div class="ex-card"><span>${s('ex_sell')}</span><b id="exS">৳ ০</b><small>${s('ex_cut', { p: dg(M.CONFIG.sellPct) })}</small></div>
    </div></div>
    <p class="tl-note">${s('ex_rule', { x: dg(M.CONFIG.exchangePct), y: dg(M.CONFIG.sellPct) })}</p>
    <button class="btn btn-wa tl-wide" type="button" id="exWa">${ICON.wa}<span>${s('ex_cta')}</span></button>`;
  const inputs = () => {
    $('#exW', B).innerHTML = st.unit === 'g'
      ? `<label class="tl-f"><span>${s('gram')}</span><input type="text" inputmode="decimal" data-w="g" value="${st.g}" placeholder="0"></label>`
      : ['b', 'a', 'r', 'p'].map(k => `<label class="tl-f"><span>${s({ b: 'bhori', a: 'ana', r: 'rati', p: 'point' }[k])}</span><input type="text" inputmode="decimal" data-w="${k}" value="${st[k]}" placeholder="0"></label>`).join('');
  };
  const weight = () => (st.unit === 'g' ? (+fixNum(st.g) || 0) / M.GRAM : bhori(fixNum(st.b), fixNum(st.a), fixNum(st.r), fixNum(st.p)));
  const calc = () => {
    const w = weight(), v = w * M.rateOf(st.kt);
    countTo($('#exV', B), v, money); countTo($('#exE', B), v * (1 - M.CONFIG.exchangePct / 100), money); countTo($('#exS', B), v * (1 - M.CONFIG.sellPct / 100), money);
    $('#exRate', B).textContent = `${s('today_rate')} ${money(M.rateOf(st.kt))} / ${s('bhori')}`;
  };
  B.addEventListener('input', e => { const w = e.target.dataset.w; if (w) { st[w] = e.target.value; calc(); } });
  B.addEventListener('click', e => {
    const u = e.target.closest('[data-u]'); if (u) { st.unit = u.dataset.u; $$('[data-u]', B).forEach(x => x.setAttribute('aria-pressed', x === u)); inputs(); calc(); return; }
    const k = e.target.closest('[data-kt]'); if (k) { st.kt = k.dataset.kt; $$('[data-kt]', B).forEach(x => x.setAttribute('aria-pressed', x === k)); calc(); }
  });
  $('#exWa', B).addEventListener('click', () => {
    const w = weight(), v = w * M.rateOf(st.kt);
    wa(s('ex_msg', { w: w ? (M.weightText(w) + ' (' + dg(num(w * M.GRAM, 2)) + ' ' + s('gram') + ')') : '—', k: M.ktLabel(st.kt), v: money(v), e: money(v * (1 - M.CONFIG.exchangePct / 100)) }));
  });
  inputs(); calc();
}

/* =====================================================================
   4) GOLD SAVINGS PLAN — monthly savings → gold at today's rate (+ the shop's scheme when it runs one)
   ===================================================================== */
function toolSave(B) {
  const C = M.CONFIG, st = { amt: 5000, months: C.schemeOn ? C.schemeMonths : 11, kt: 'k22' };
  const monthsOpts = [...new Set([6, 11, 12, 18, 24, C.schemeOn ? C.schemeMonths : 11])].sort((a, b) => a - b);
  B.innerHTML = `${C.schemeOn ? `<p class="sv-scheme">${ICON.t_gift}<span>${s('sv_scheme', { m: dg(C.schemeMonths), b: dg(C.schemeBonus) })}</span></p>` : ''}
    <div class="tl-two"><div>
      <div class="tl-lbl">${s('sv_amt')} <b class="sv-amt" id="svA"></b></div>
      <input class="tl-range" type="range" id="svR" min="1000" max="50000" step="500" value="${st.amt}">
      <div class="tl-lbl">${s('sv_months')}</div>${seg('mo', monthsOpts.map(m => [m, s('sv_mon', { n: dg(m) })]), st.months)}
      <div class="tl-lbl">${s('sv_kt')}</div>${ktChips('kt', st.kt)}
    </div><div class="sv-out">
      <div class="sv-coins" id="svCoins"></div>
      <div class="sv-rows"><div><span>${s('sv_total')}</span><b id="svT"></b></div>${C.schemeOn && C.schemeBonus ? `<div><span>${s('sv_bonus')}</span><b id="svB"></b></div>` : ''}<div class="big"><span>${s('sv_value')}</span><b id="svV"></b></div></div>
      <div class="sv-gold"><span>${s('sv_gold')}</span><b id="svG"></b><small id="svP"></small></div>
    </div></div>
    <div class="tl-lbl">${s('sv_picks')}</div><div class="tl-minis" id="svPicks"></div>
    <p class="tl-note">${s('sv_note')}</p>
    <button class="btn ${C.schemeOn ? 'btn-wa' : 'btn-gold'} tl-wide" type="button" id="svGo">${C.schemeOn ? ICON.wa : ''}<span>${s(C.schemeOn ? 'sv_join' : 'sv_browse')}</span></button>`;
  let coinsFor = 0;
  const calc = () => {
    const total = st.amt * st.months, bonus = C.schemeOn ? st.amt * C.schemeBonus / 100 : 0, val = total + bonus;
    const rate = M.rateOf(st.kt), jw = val / (rate * (1 + C.making / 100)), pure = val / rate;
    $('#svA', B).textContent = money(st.amt);
    countTo($('#svT', B), total, money); if ($('#svB', B)) countTo($('#svB', B), bonus, money); countTo($('#svV', B), val, money);
    $('#svG', B).textContent = M.weightText(jw); $('#svP', B).textContent = `${s('sv_pure')}: ${M.weightText(pure)} · ${dg(num(pure * M.GRAM, 2))} ${s('gram')}`;
    if (coinsFor !== st.months) {
      coinsFor = st.months;
      $('#svCoins', B).innerHTML = Array.from({ length: st.months }, (_, i) => `<i style="animation-delay:${(i * .045).toFixed(3)}s"></i>`).join('') + (C.schemeOn && C.schemeBonus ? '<i class="gift"></i>' : '');
    }
    const picks = M.catalog.filter(p => !p.hidden && M.estimate(p).total <= val).sort((a, b) => M.estimate(b).total - M.estimate(a).total).slice(0, 4);
    $('#svPicks', B).innerHTML = picks.map(p => miniCard(p)).join('') || `<p class="tl-note">${s('gf_none')}</p>`;
  };
  $('#svR', B).addEventListener('input', e => { st.amt = +e.target.value; calc(); });
  B.addEventListener('click', e => {
    const m = e.target.closest('[data-mo]'); if (m) { st.months = +m.dataset.mo; $$('[data-mo]', B).forEach(x => x.setAttribute('aria-pressed', x === m)); calc(); return; }
    const k = e.target.closest('[data-kt]'); if (k) { st.kt = k.dataset.kt; $$('[data-kt]', B).forEach(x => x.setAttribute('aria-pressed', x === k)); calc(); }
  });
  $('#svGo', B).addEventListener('click', () => {
    if (C.schemeOn) return wa(s('sv_msg', { a: money(st.amt), m: dg(st.months) }));
    const val = st.amt * st.months, bd = M.BUDGETS.find(b => val >= b[1] && val < b[2]);
    M.closeDlg($('#toolDlg')); goShop({ bud: bd ? bd[0] : '' });
  });
  bindMini($('#svPicks', B));
  calc();
}
function goShop(f) {
  if (M.PAGE === 'shop') { setTimeout(() => M.setShopFilter(f), 260); return; }
  const q = new URLSearchParams(); Object.keys(f).forEach(k => { if (f[k]) q.set(k, f[k]); });
  M.go('shop.html' + (q.toString() ? '?' + q : ''));
}

/* =====================================================================
   5) WEIGHT CONVERTER — bhori / ana / rati / point ⇄ grams
   ===================================================================== */
function toolConv(B) {
  let w = 1, kt = 'k22';
  B.innerHTML = `<div class="tl-lbl">${s('cv_from')}</div>
    <div class="wt-in cv">${['b', 'a', 'r', 'p'].map(k => `<label class="tl-f"><span>${s({ b: 'bhori', a: 'ana', r: 'rati', p: 'point' }[k])}</span><input type="text" inputmode="decimal" data-c="${k}"></label>`).join('')}
      <span class="cv-eq" aria-hidden="true">⇄</span><label class="tl-f g"><span>${s('gram')}</span><input type="text" inputmode="decimal" data-c="g"></label></div>
    <p class="cv-line">${dg(s('cv_eq'))}</p>
    <div class="tl-lbl">${s('cv_worth')}</div>${ktChips('kt', kt)}
    <div class="ex-card gold cv-val"><b id="cvV"></b><small id="cvR"></small></div>`;
  const fill = (skip) => {
    const pp = parts(w);
    ['b', 'a', 'r', 'p'].forEach(k => { if (skip !== 'parts') $(`[data-c="${k}"]`, B).value = pp[k] ? dg(pp[k]) : ''; });
    if (skip !== 'g') $('[data-c="g"]', B).value = w ? dg(num(w * M.GRAM, 3)) : '';
    countTo($('#cvV', B), w * M.rateOf(kt), money); $('#cvR', B).textContent = `${M.ktLabel(kt)} · ${s('today_rate')} ${money(M.rateOf(kt))} / ${s('bhori')}`;
  };
  B.addEventListener('input', e => {
    const c = e.target.dataset.c; if (!c) return;
    if (c === 'g') { w = (+fixNum(e.target.value) || 0) / M.GRAM; fill('g'); }
    else { const v = k => fixNum($(`[data-c="${k}"]`, B).value); w = bhori(v('b'), v('a'), v('r'), v('p')); fill('parts'); }
  });
  B.addEventListener('click', e => { const k = e.target.closest('[data-kt]'); if (k) { kt = k.dataset.kt; $$('[data-kt]', B).forEach(x => x.setAttribute('aria-pressed', x === k)); fill('none'); } });
  fill();
}

/* =====================================================================
   6) GIFT FINDER — who, occasion, budget → best-fitting pieces
   ===================================================================== */
const OCC = {
  wedding: { necklace: 4, bangles: 4, earrings: 2, nosepin: 2, ring: 1 }, engage: { ring: 5, pendant: 2, bracelet: 1 },
  bday: { pendant: 3, earrings: 3, bracelet: 2, ring: 2, chain: 1 }, anniv: { ring: 3, pendant: 3, necklace: 2, bracelet: 2, earrings: 2 },
  eid: { earrings: 3, bangles: 2, chain: 2, nosepin: 2, pendant: 2 }, any: { chain: 3, earrings: 2, nosepin: 2, ring: 2, bracelet: 2 }
};
const WHO = { mother: { bangles: 2, chain: 1, necklace: 1 }, daughter: { pendant: 2, earrings: 2 }, sister: { earrings: 1, bracelet: 1 }, friend: { pendant: 1, bracelet: 2 }, wife: { necklace: 1, earrings: 1, ring: 1 }, self: {} };
function toolGift(B) {
  const st = { step: 0, who: '', occ: '', bud: '' };
  const Q = [['who', 'gf_q1', ['wife', 'mother', 'sister', 'daughter', 'friend', 'self'], 'w_'], ['occ', 'gf_q2', ['wedding', 'engage', 'bday', 'anniv', 'eid', 'any'], 'o_'], ['bud', 'gf_q3', M.BUDGETS.map(b => b[0]), 'bud_']];
  const render = () => {
    if (st.step < 3) {
      const [key, q, opts, pre] = Q[st.step];
      B.innerHTML = `<div class="gf-dots">${[0, 1, 2].map(i => `<i class="${i < st.step ? 'done' : i === st.step ? 'on' : ''}"></i>`).join('')}</div>
        <h4 class="gf-q">${s(q)}</h4><div class="gf-opts">${opts.map(o => `<button type="button" class="gf-o glass" data-g="${o}">${pre === 'bud_' ? t(pre + o) : s(pre + o)}</button>`).join('')}</div>
        ${st.step ? `<button class="linkbtn" type="button" data-gback>${s('back')}</button>` : ''}`;
      B.dataset.key = key; return;
    }
    const bd = M.BUDGETS.find(b => b[0] === st.bud), w = Object.assign({}, OCC[st.occ] || {}); Object.entries(WHO[st.who] || {}).forEach(([c, v]) => { w[c] = (w[c] || 0) + v; });
    const scored = M.catalog.filter(p => !p.hidden).map(p => {
      const tot = M.estimate(p).total; let sc = (w[p.cat] || 0) * 10;
      if (st.occ === 'wedding' && p.badge === 'bridal') sc += 8; if (p.badge === 'best') sc += 3; if (p.badge === 'new') sc += 2;
      const fits = tot >= bd[1] && tot < bd[2]; sc += fits ? 30 : tot < bd[1] ? 8 : -100;
      return [p, sc];
    }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
    B.innerHTML = `<div class="gf-dots">${[0, 1, 2].map(() => '<i class="done"></i>').join('')}</div>
      <h4 class="gf-q">${s('gf_res')}</h4>
      <p class="gf-sum">${s('w_' + st.who)} · ${s('o_' + st.occ)} · ${t('bud_' + st.bud)}</p>
      <div class="tl-minis" id="gfRes">${scored.map(p => miniCard(p)).join('') || `<p class="tl-note">${s('gf_none')}</p>`}</div>
      <div class="tl-row"><button class="btn btn-gold" type="button" data-gshop>${s('shop_all')}</button><a class="btn btn-line" href="calculator.html">${s('gf_custom')}</a><button class="linkbtn" type="button" data-gagain>${s('gf_again')}</button></div>`;
    bindMini($('#gfRes', B));
  };
  B.addEventListener('click', e => {
    const g = e.target.closest('[data-g]'); if (g) { st[B.dataset.key] = g.dataset.g; g.classList.add('pick'); setTimeout(() => { st.step++; render(); }, 180); return; }
    if (e.target.closest('[data-gback]')) { st.step = Math.max(0, st.step - 1); render(); return; }
    if (e.target.closest('[data-gagain]')) { st.step = 0; render(); return; }
    if (e.target.closest('[data-gshop]')) { M.closeDlg($('#toolDlg')); goShop({ bud: st.bud }); }
  });
  render();
}

/* =====================================================================
   7) VIDEO CALL / SHOP VISIT — pick a time, send it on WhatsApp, keep it in the calendar
   ===================================================================== */
function toolVisit(B, opt) {
  const H = (M.CONFIG && M.CONFIG.hours) || { open: '10:00', close: '21:00', off: -1 };
  const buyer = M.buyer || {}, days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; })
    .filter(d => d.getDay() !== H.off).slice(0, 10);          // the shop's weekly holiday is left out
  const hm = (v) => { const [a, b] = String(v).split(':').map(Number); return a * 60 + (b || 0); };
  let slots = []; for (let h = Math.ceil(hm(H.open) / 60); h < Math.floor(hm(H.close) / 60); h++) slots.push(h);   // whole hours while the shop is open
  if (slots.length > 7) slots = slots.filter(h => h !== 14);   // lunch
  if (!slots.length) slots = [10, 11, 12, 13, 15, 16, 17, 18, 19, 20];
  const today0 = new Date(); today0.setHours(12, 0, 0, 0);
  const dIdx = (i) => Math.round((days[i] - today0) / 864e5), isToday = (i) => dIdx(i) === 0;
  const st = { type: opt.type === 'shop' ? 'shop' : 'video', day: 0, slot: null, name: buyer.name || '', phone: buyer.phone || '', note: opt.note || '' };
  const nowH = new Date().getHours();
  const slotLabel = (h) => {
    if (M.lang === 'bn') return (h < 12 ? 'সকাল ' : h < 15 ? 'দুপুর ' : h < 18 ? 'বিকাল ' : h < 19 ? 'সন্ধ্যা ' : 'রাত ') + dg(h > 12 ? h - 12 : h) + 'টা';
    return (h > 12 ? h - 12 : h) + (h < 12 ? ' am' : ' pm');
  };
  const dayLabel = (i) => (dIdx(i) === 0 ? s('vs_today') : dIdx(i) === 1 ? s('vs_tomorrow') : DAY[M.lang][days[i].getDay()]) + `<small>${dg(days[i].getDate())}</small>`;
  const render = () => {
    B.innerHTML = `<div class="tl-lbl">${s('vs_type')}</div>${seg('vt', [['video', s('vs_video')], ['shop', s('vs_shop')]], st.type)}
      ${st.type === 'video' ? `<p class="tl-note vs-info">${s('vs_info')}</p>` : ''}
      <div class="tl-lbl">${s('vs_day')}</div><div class="vs-days">${days.map((d, i) => `<button type="button" class="vs-d" data-day="${i}" aria-pressed="${st.day === i}">${dayLabel(i)}</button>`).join('')}</div>
      <div class="tl-lbl">${s('vs_time')}</div><div class="vs-slots">${slots.map(h => `<button type="button" class="vs-s" data-slot="${h}" aria-pressed="${st.slot === h}" ${isToday(st.day) && h <= nowH ? 'disabled' : ''}>${slotLabel(h)}</button>`).join('')}</div>
      <div class="tl-two f"><label class="tl-f"><span>${s('vs_name')}</span><input type="text" id="vsN" value="${esc(st.name)}" autocomplete="name"></label>
      <label class="tl-f"><span>${s('vs_phone')}</span><input type="tel" id="vsP" value="${esc(st.phone)}" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX"></label></div>
      <label class="tl-f"><span>${s('vs_note')}</span><input type="text" id="vsNote" value="${esc(st.note)}"></label>
      <button class="btn btn-wa tl-wide" type="button" id="vsGo" ${st.slot ? '' : 'disabled'}>${ICON.wa}<span>${s('vs_send')}</span></button>`;
  };
  const msg = () => s('vs_msg', { type: s(st.type === 'video' ? 'vs_video_l' : 'vs_shop_l'), day: M.fdate(days[st.day]), time: slotLabel(st.slot), name: st.name, phone: dg(st.phone), note: st.note ? '\n' + st.note : '' });
  B.addEventListener('input', e => { if (e.target.id === 'vsN') st.name = e.target.value; if (e.target.id === 'vsP') st.phone = fixNum(e.target.value); if (e.target.id === 'vsNote') st.note = e.target.value; });
  B.addEventListener('click', e => {
    const v = e.target.closest('[data-vt]'); if (v) { st.type = v.dataset.vt; render(); return; }
    const d = e.target.closest('[data-day]'); if (d) { st.day = +d.dataset.day; if (isToday(st.day) && st.slot && st.slot <= nowH) st.slot = null; render(); return; }
    const sl = e.target.closest('[data-slot]'); if (sl && !sl.disabled) { st.slot = +sl.dataset.slot; render(); return; }
    if (e.target.closest('#vsGo')) {
      if (!st.name.trim() || !/^01[3-9]\d{8}$/.test(st.phone)) { M.toast(s('vs_need'), true); return; }
      wa(msg()); M.LS.set('mj_visit', { type: st.type, at: +days[st.day] + (st.slot - 12) * 36e5 });
      const start = new Date(days[st.day]); start.setHours(st.slot, 0, 0, 0); const end = new Date(+start + 36e5);
      const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Maa Jewellers//BN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@maa-jewellers', 'DTSTAMP:' + z(new Date()),
        'DTSTART:' + z(start), 'DTEND:' + z(end), 'SUMMARY:' + (st.type === 'video' ? 'Maa Jewellers — video call' : 'Maa Jewellers — shop visit'), 'LOCATION:Parashuram Bazar, Feni', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      B.innerHTML = `<div class="vs-done"><span class="to-orb ok">✓</span><b>${s('vs_done_t')}</b><p>${s('vs_done_p')}</p>
        <div class="tl-row"><button class="btn btn-wa" type="button" id="vsAgain">${ICON.wa}<span>${s('wa_send')}</span></button><a class="btn btn-line" href="${url}" download="maa-jewellers.ics">${s('vs_cal')}</a></div></div>`;
      $('#vsAgain', B).onclick = () => wa(msg()); M.celebrate && M.celebrate();
    }
  });
  render();
}

/* =====================================================================
   8) COMPARE — up to 3 pieces side by side
   ===================================================================== */
function toolCmp(B) {
  const render = () => {
    const list = M.cmpList().map(id => M.prod(id)).filter(Boolean);
    if (!list.length) {
      B.innerHTML = `<div class="vs-done"><span class="to-orb">${ICON.t_cmp}</span><b>${s('cm_empty')}</b><p>${s('cm_empty_p')}</p><a class="btn btn-gold" href="shop.html">${s('cm_go')}</a></div>`;
      return;
    }
    const es = list.map(p => M.estimate(p)), best = Math.min(...es.map(e => e.total));
    const row = (l, f) => `<tr><th>${l}</th>${list.map((p, i) => `<td>${f(p, es[i])}</td>`).join('')}</tr>`;
    B.innerHTML = `<div class="cm-wrap"><table class="cm-t"><thead><tr><th></th>${list.map((p, i) => `<td><div class="cm-h">${es[i].total === best && list.length > 1 ? `<span class="cm-best">${s('cm_best')}</span>` : ''}
        <button class="cm-img" type="button" data-open="${p.id}">${thumb(p)}</button><b>${esc(M.pName(p))}</b>
        <button class="linkbtn" type="button" data-rm="${p.id}">${s('cm_rm')}</button></div></td>`).join('')}</tr></thead><tbody>
      ${row(s('cm_cat'), p => t('cat_' + p.cat))}
      ${row(s('cm_kt'), p => M.ktLabel(p.kt))}
      ${row(s('cm_w'), p => `${M.weightText(p.w)}<small>${dg(num(p.w * M.GRAM, 2))} ${s('gram')}</small>`)}
      ${row(s('cm_rate'), p => money(M.rateOf(p.kt)))}
      ${row(s('cm_gold'), (p, e) => money(e.gold))}
      ${row(s('cm_mk'), (p, e) => money(e.making))}
      ${row(s('cm_total'), (p, e) => `<b class="${e.total === best && list.length > 1 ? 'cm-win' : ''}">${money(e.total)}</b>`)}
      <tr><th></th>${list.map(p => `<td><button class="btn btn-gold sm" type="button" data-add="${p.id}" data-kt="${p.kt}">${ICON.cartAdd}<span>${s('add_cart')}</span></button></td>`).join('')}</tr>
    </tbody></table></div>
    <button class="linkbtn" type="button" data-rmall>${s('cm_clear')}</button>`;
  };
  B.addEventListener('click', e => {
    const r = e.target.closest('[data-rm]'); if (r) { M.cmpToggle(r.dataset.rm); render(); return; }
    if (e.target.closest('[data-rmall]')) { M.cmpList().forEach(id => M.cmpToggle(id)); render(); }
  });
  bindMini(B);
  render();
}

const TOOL = { tryon: toolTryon, size: toolSize, exch: toolExch, save: toolSave, conv: toolConv, gift: toolGift, visit: toolVisit, cmp: toolCmp };
M.tools = { open, list: Object.keys(TOOL) };
})();
