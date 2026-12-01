require('dotenv').config();
const express = require('express');
const path = require('path');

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

app.listen(PORT);
