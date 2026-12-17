/* POST /api/review  { id, phone, stars, text, name, lang }
 * A customer reviews an order the shop has delivered. The order must exist, be "Delivered" and carry the same phone
 * number. One review per order (reviews/{orderId}); it is saved with approved:false and appears on the website only
 * after the shop approves it in admin → রিভিউ. The phone number is checked here and never stored with the review. */
'use strict';
const L = require('./_lib');
const normPhone = (p) => { let s = String(p || '').replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, ''); if (s.startsWith('880')) s = s.slice(2); return /^01[3-9]\d{8}$/.test(s) ? s : ''; };

module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'method' });
  if (!L.serviceAccount()) return L.send(res, 503, { error: 'not_configured' });
  try {
    const b = await L.body(req);
    const id = String(b.id || '').toUpperCase().trim();
    if (!L.ORDER_RE.test(id)) return L.send(res, 404, { error: 'not_found' });
    const stars = Math.round(+b.stars);
    if (!(stars >= 1 && stars <= 5)) return L.send(res, 400, { error: 'stars' });
    const text = String(b.text || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 400);
    if (text.length < 3) return L.send(res, 400, { error: 'text' });
    const phone = normPhone(b.phone);
    if (!phone) return L.send(res, 400, { error: 'phone' });
    const o = await L.getDoc('orders/' + id);
    if (!o) return L.send(res, 404, { error: 'not_found' });
    if (o.status !== 'Delivered') return L.send(res, 409, { error: 'not_delivered' });
    if (normPhone((o.customer || {}).phone) !== phone) return L.send(res, 403, { error: 'phone' });
    const name = String(b.name || (o.customer || {}).name || '').replace(/[<>]/g, '').trim().slice(0, 40) || '—';
    const made = await L.createDoc('reviews/' + id, { approved: false, stars, text, name, lang: b.lang === 'en' ? 'en' : 'bn', at: Date.now() });
    if (made === 'exists') return L.send(res, 409, { error: 'dup' });
    return L.send(res, 200, { ok: true });
  } catch (e) {
    console.error('review', e);
    return L.send(res, 500, { error: 'server' });
  }
};
