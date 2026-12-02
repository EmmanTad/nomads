require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const TYPES = ['Bulk Order', 'Pre-Order', 'Table Reservation', 'Event / Group', 'Other'];

app.disable('x-powered-by');
try { app.use(require('compression')()); } catch (e) { /* optional: npm install adds gzip */ }
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public'), {
  etag: true,
  setHeaders(res, file) {
    // Pages, styles, scripts and data revalidate (fast 304s); images and fonts are cached for 30 days.
    res.setHeader('Cache-Control', /\.(html|css|js|json|webmanifest)$/.test(file)
      ? 'no-cache'
      : 'public, max-age=2592000');
  }
}));

const clean = (v, max) => String(v || '').replace(/[<>]/g, '').trim().slice(0, max);

app.post('/api/inquiry', async (req, res) => {
  const b = req.body || {};
  const data = {
    name: clean(b.name, 80),
    contact: clean(b.contact, 120),
    type: clean(b.type, 40),
    datetime: clean(b.datetime, 40),
    details: clean(b.details, 1000),
    receivedAt: new Date().toISOString()
  };
  const errors = [];
  if (data.name.length < 2) errors.push('Name is required.');
  if (data.contact.length < 5) errors.push('Enter a phone number or Messenger link.');
  if (!TYPES.includes(data.type)) errors.push('Choose an inquiry type.');
  if (data.details.length < 5) errors.push('Add a few details.');
  if (errors.length) return res.status(400).json({ ok: false, errors });

  // No logging: customer details are only ever sent to the webhook, never written to the console.
  const url = process.env.WEBHOOK_URL;
  const fail = [ 'Could not send right now. Please message us on Facebook.' ];
  if (!url) return res.status(503).json({ ok: false, errors: fail });
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: `New inquiry: ${data.type}\nName: ${data.name}\nContact: ${data.contact}\nDate/Time: ${data.datetime || 'n/a'}\nDetails: ${data.details}`,
        ...data
      })
    });
    if (!r.ok) throw new Error('webhook');
    res.json({ ok: true, delivered: true });
  } catch (e) {
    res.status(502).json({ ok: false, errors: fail });
  }
});

// ---- Dine-in orders ----
const PAYMENTS = { gcash: 'GCash', bank: 'Bank transfer', counter: 'Pay at the counter' };
const ID_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
const usedIds = new Set();

function loadMenu() {
  const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'public', 'data', 'menu.json'), 'utf8'));
  return new Map(list.filter((i) => typeof i.price === 'number').map((i) => [i.id, i]));
}

function newOrderId() {
  const d = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', day: '2-digit', month: '2-digit' }).formatToParts(new Date());
  const stamp = d.find((x) => x.type === 'month').value + d.find((x) => x.type === 'day').value;
  for (let n = 0; n < 50; n++) {
    let code = '';
    for (const b of crypto.randomBytes(4)) code += ID_CHARS[b % ID_CHARS.length];
    const id = `NMD-${stamp}-${code}`;
    if (!usedIds.has(id)) { usedIds.add(id); return id; }
  }
  return `NMD-${stamp}-${Date.now().toString(36).toUpperCase()}`;
}

app.post('/api/order', async (req, res) => {
  const b = req.body || {};
  const name = clean(b.name, 80);
  const table = Number(b.table);
  const payment = String(b.payment || '');
  const errors = [];
  if (name.length < 2) errors.push('Name is required.');
  if (!Number.isInteger(table) || table < 1 || table > 30) errors.push('Choose a table from 1 to 30.');
  if (!PAYMENTS[payment]) errors.push('Choose a payment option.');
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 48) errors.push('Pick at least one item.');
  const menu = loadMenu();
  const lines = [];
  const seen = new Set();
  for (const r of Array.isArray(b.items) ? b.items : []) {
    const it = menu.get(String(r && r.id));
    const qty = Number(r && r.qty);
    if (!it || seen.has(it.id) || !Number.isInteger(qty) || qty < 1 || qty > 20) { errors.push('One of the items is not valid.'); break; }
    seen.add(it.id);
    lines.push({ id: it.id, name: it.name, qty, price: it.price, subtotal: it.price * qty });
  }
  if (errors.length) return res.status(400).json({ ok: false, errors });

  const total = lines.reduce((n, l) => n + l.subtotal, 0);
  const orderId = newOrderId();
  const url = process.env.WEBHOOK_URL;
  const fail = ['Could not send your order right now. Please tell our staff at the counter.'];
  if (!url) return res.status(503).json({ ok: false, errors: fail });
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: `New DINE-IN order ${orderId}\nName: ${name}\nTable: ${table}\nPayment: ${PAYMENTS[payment]}\n` +
          lines.map((l) => `${l.qty} x ${l.name} = PHP ${l.subtotal}`).join('\n') + `\nTOTAL: PHP ${total}`,
        orderId, name, table, payment, items: lines, total, receivedAt: new Date().toISOString()
      })
    });
    if (!r.ok) throw new Error('webhook');
    res.json({ ok: true, orderId, table, payment, total, items: lines.map(({ name, qty, subtotal }) => ({ name, qty, subtotal })) });
  } catch (e) {
    res.status(502).json({ ok: false, errors: fail });
  }
});

app.listen(PORT);
