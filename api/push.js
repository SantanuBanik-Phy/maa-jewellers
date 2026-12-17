/* POST /api/push  { idToken, topic, url, tag, title, body | title_bn, body_bn, title_en, body_en }
 * Admin only. Sends a notification to every phone that turned them on (push/{token}) for the topic
 * ("rates" after a rate publish, "offers" for messages typed in admin → সাইট সাজান). Each phone gets its own language.
 * Phones that have uninstalled or switched notifications off are removed. */
'use strict';
const L = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'method' });
  if (!L.serviceAccount()) return L.send(res, 503, { error: 'not_configured' });
  try {
    const b = await L.body(req);
    if (!(await L.verifyAdminToken(b.idToken))) return L.send(res, 403, { error: 'forbidden' });
    const topic = ['rates', 'offers'].includes(b.topic) ? b.topic : 'offers';
    const clip = (v, n) => String(v || '').replace(/[<>]/g, '').trim().slice(0, n);
    const T = { bn: { title: clip(b.title_bn || b.title, 80), body: clip(b.body_bn || b.body, 200) }, en: { title: clip(b.title_en || b.title, 80), body: clip(b.body_en || b.body, 200) } };
    if (!T.bn.title || !T.bn.body) return L.send(res, 400, { error: 'empty' });
    const url = /^\/[\w\-./?=&#%]*$/.test(b.url || '') ? b.url : '/';
    const subs = (await L.listAll('push')).filter(d => !Array.isArray(d.topics) || d.topics.includes(topic));
    if (!subs.length) return L.send(res, 200, { ok: true, total: 0, sent: 0, failed: 0, removed: 0 });
    const out = await L.pushMany(subs, (lg) => ({ title: T[lg].title || T.bn.title, body: T[lg].body || T.bn.body, url, tag: clip(b.tag || topic, 40), lang: lg }));
    return L.send(res, 200, Object.assign({ ok: true, total: subs.length }, out));
  } catch (e) {
    console.error('push', e);
    return L.send(res, 500, { error: 'server' });
  }
};
