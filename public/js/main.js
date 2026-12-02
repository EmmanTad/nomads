(function () {
  'use strict';
  const HOURS = { weekday: [570, 1140], weekend: [570, 1200] }; // minutes from midnight, Asia/Manila

  function updateStatus() {
    const pill = document.getElementById('status-pill');
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const get = (t) => p.find((x) => x.type === t).value;
    const wk = get('weekday');
    const mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    const [open, close] = (wk === 'Sat' || wk === 'Sun') ? HOURS.weekend : HOURS.weekday;
    const isOpen = mins >= open && mins < close;
    pill.textContent = isOpen ? 'OPEN NOW' : 'CLOSED';
    pill.className = 'pill ' + (isOpen ? 'open' : 'closed');
    const hs = document.getElementById('hero-status');
    if (hs) {
      hs.classList.toggle('is-open', isOpen);
      hs.querySelector('.txt').textContent = (isOpen ? 'OPEN NOW' : 'CLOSED') + ' \u2022 JACINTO ST., BRGY. 3, HINIGARAN';
    }
  }

  const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#222"/><circle cx="400" cy="300" r="170" fill="none" stroke="#F59E0B" stroke-width="3"/><rect x="0" y="470" width="800" height="130" fill="#181818"/><text x="400" y="315" fill="#F2F0EB" font-family="monospace" font-size="38" text-anchor="middle" letter-spacing="8">NOMADS</text></svg>');
  function initFallbacks() {
    document.querySelectorAll('img[data-fallback]').forEach((img) => {
      const swap = () => { img.removeAttribute('data-fallback'); img.src = FALLBACK; };
      img.addEventListener('error', swap, { once: true });
      if (img.complete && img.naturalWidth === 0) swap();
    });
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NON_FOOD = ['Coffee & Drinks', 'Pastries & Desserts'];
  const PRICES = [['all', 'All'], ['u100', 'Under ₱100'], ['m', '₱100–₱150'], ['o150', 'Over ₱150'], ['ask', 'Ask in-store']];
  let menu = [];
  const st = { q: '', cats: new Set(), price: 'all', photo: false, best: false, sort: 'featured' };
  const $ = (id) => document.getElementById(id);
  const minPrice = (i) => {
    if (typeof i.price === 'number') return i.price;
    const m = String(i.price || '').match(/\d+/);
    return m ? parseInt(m[0], 10) : null;
  };
  const priceText = (i) => (typeof i.price === 'number' ? '\u20B1' + i.price : (i.price || 'Ask in-store'));

  function matches(i) {
    const p = minPrice(i);
    if (st.q && !(i.name + ' ' + i.category + ' ' + (i.description || '')).toLowerCase().includes(st.q)) return false;
    if (st.cats.size && !st.cats.has(i.category)) return false;
    if (st.photo && !i.image) return false;
    if (st.best && i.tag !== 'Best Seller') return false;
    if (st.price === 'ask') return p === null;
    if (st.price === 'u100') return p !== null && p < 100;
    if (st.price === 'm') return p !== null && p >= 100 && p <= 150;
    if (st.price === 'o150') return p !== null && p > 150;
    return true;
  }

  function renderMenu() {
    let items = menu.filter(matches);
    if (st.sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));
    if (st.sort === 'asc' || st.sort === 'desc') {
      const d = st.sort === 'asc' ? 1 : -1;
      items.sort((a, b) => {
        const x = minPrice(a), y = minPrice(b);
        if (x === null && y === null) return 0;
        if (x === null) return 1;
        if (y === null) return -1;
        return (x - y) * d;
      });
    }
    $('count').textContent = items.length + (items.length === 1 ? ' item found' : ' items found');
    $('menu-grid').innerHTML = items.length ? items.map((i) => {
      const thumb = i.image ? `<div class="thumb"><img src="${esc(i.image)}" alt="${esc(i.name)}" loading="lazy" onerror="this.parentNode.remove()"></div>` : '';
      const fee = !NON_FOOD.includes(i.category) ? '+\u20B115 fee' : 'Available';
      return `<article class="mcard">${thumb}<div class="mbody"><p class="label mono">NOMADS &middot; ${esc(i.category)}</p><h3>${esc(i.name)}${i.tag ? ` <span class="mtag ${i.tag === 'New' ? 'is-new' : 'is-best'}">${i.tag === 'New' ? 'New!' : esc(i.tag)}</span>` : ''}</h3><p class="mdesc">${esc(i.description || '')}</p>
<div class="specs"><div><span class="mono">PRICE</span><b>${esc(priceText(i))}</b></div><div><span class="mono">CATEGORY</span><b>${esc(i.category)}</b></div><div><span class="mono">SERVICE</span><b>Dine-in</b></div><div><span class="mono">TAKEOUT</span><b>${fee}</b></div></div>
<div class="mfoot"><span class="mono">DINE-IN &middot; TAKEOUT</span><a class="order mono" href="contact.html?mode=dinein&item=${encodeURIComponent(i.id)}">ORDER</a></div></div></article>`;
    }).join('') : '<p class="mono empty">No items match. Try resetting the filters.</p>';
  }

  function renderPanel() {
    const cats = [...new Set(menu.map((i) => i.category))];
    $('cat-list').innerHTML = cats.map((c) => `<label class="chk"><input type="checkbox" value="${esc(c)}" ${st.cats.has(c) ? 'checked' : ''}><i></i><span>${esc(c)}</span><em class="mono">${menu.filter((i) => i.category === c).length}</em></label>`).join('');
    $('cat-list').querySelectorAll('input').forEach((el) => el.addEventListener('change', () => {
      el.checked ? st.cats.add(el.value) : st.cats.delete(el.value);
      renderMenu();
    }));
    $('price-pills').innerHTML = PRICES.map(([k, l]) => `<button type="button" class="${st.price === k ? 'active' : ''}" data-k="${k}">${l}</button>`).join('');
    $('price-pills').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { st.price = b.dataset.k; renderPanel(); renderMenu(); }));
  }

  async function loadMenu() {
    try {
      const r = await fetch('data/menu.json');
      if (!r.ok) throw new Error('menu');
      menu = await r.json();
    } catch (e) {
      $('menu-grid').innerHTML = '<p class="mono empty">Menu could not load. Refresh the page to try again.</p>';
      return;
    }
    const prices = menu.map(minPrice).filter((p) => p !== null);
    $('st-items').textContent = menu.length;
    $('st-cats').textContent = new Set(menu.map((i) => i.category)).size;
    $('st-from').textContent = '\u20B1' + Math.min(...prices);
    $('q').addEventListener('input', (e) => { st.q = e.target.value.trim().toLowerCase(); renderMenu(); });
    $('sort').addEventListener('change', (e) => { st.sort = e.target.value; renderMenu(); });
    $('photo-only').addEventListener('change', (e) => { st.photo = e.target.checked; renderMenu(); });
    $('best-only').addEventListener('change', (e) => { st.best = e.target.checked; renderMenu(); });
    $('reset').addEventListener('click', () => {
      Object.assign(st, { q: '', cats: new Set(), price: 'all', photo: false, best: false, sort: 'featured' });
      $('q').value = ''; $('sort').value = 'featured'; $('photo-only').checked = false; $('best-only').checked = false;
      renderPanel(); renderMenu();
    });
    renderPanel();
    renderMenu();
  }

  function initForm() {
    const form = document.getElementById('inquiry-form');
    const btn = document.getElementById('submit-btn');
    const msg = document.getElementById('form-msg');
    const show = (cls, text) => { msg.className = 'form-msg mono ' + cls; msg.textContent = text; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      if (!data.name.trim() || !data.contact.trim() || !data.type || !data.details.trim()) {
        return show('err', 'Fill in your name, contact, inquiry type and details.');
      }
      btn.disabled = true;
      const label = btn.textContent;
      btn.textContent = 'Sending…';
      msg.className = 'form-msg mono';
      try {
        const r = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error((j.errors || ['Something went wrong. Try again.']).join(' '));
        show('ok', 'Inquiry sent. We will reach out through your contact.');
        form.reset();
      } catch (err) {
        show('err', err.message || 'Could not send. Check your connection and try again.');
      } finally {
        btn.disabled = false;
        btn.textContent = label;
      }
    });
  }


  const peso = (n) => '\u20B1' + n.toLocaleString('en-PH');
  const PAY = {
    gcash: { label: 'GCash', qr: 'images/payment/gcash-qr.svg' },
    bank: { label: 'Bank transfer', qr: 'images/payment/bank-qr.svg' },
    counter: { label: 'Pay at the counter' }
  };

  function initTabs() {
    const tabs = [...document.querySelectorAll('.mode-tab')];
    if (!tabs.length) return;
    const set = (mode) => {
      tabs.forEach((t) => {
        const on = t.dataset.mode === mode;
        t.setAttribute('aria-selected', on);
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((t) => t.addEventListener('click', () => set(t.dataset.mode)));
    const q = new URLSearchParams(location.search);
    set(q.get('mode') === 'dinein' || q.get('item') ? 'dinein' : 'inquiry');
  }

  async function initDineIn() {
    const form = $('dinein-form');
    const list = $('d-items');
    const msg = $('d-msg');
    const btn = $('d-submit');
    const sel = $('d-table');
    for (let n = 1; n <= 30; n++) sel.insertAdjacentHTML('beforeend', `<option value="${n}">Table ${n}</option>`);
    const cart = new Map(); // id -> qty
    let items = [];
    try {
      const r = await fetch('data/menu.json');
      if (!r.ok) throw new Error('menu');
      items = (await r.json()).filter((i) => typeof i.price === 'number');
    } catch (e) {
      list.innerHTML = '<p class="mono small m-3">Menu could not load. Refresh the page to try again.</p>';
      return;
    }
    const byId = new Map(items.map((i) => [i.id, i]));
    const cats = [...new Set(items.map((i) => i.category))];

    list.innerHTML = cats.map((c) => `<div class="pk-cat" data-cat><h4 class="mono">${esc(c)}</h4>${items.filter((i) => i.category === c).map((i) => `<div class="pk-row" data-id="${esc(i.id)}" data-name="${esc((i.name + ' ' + c).toLowerCase())}"><label class="chk"><input type="checkbox" value="${esc(i.id)}"><i></i><span>${esc(i.name)}</span><em class="mono">${peso(i.price)}</em></label><div class="qty" hidden><button type="button" data-d="-1" aria-label="Less ${esc(i.name)}">&minus;</button><output>1</output><button type="button" data-d="1" aria-label="More ${esc(i.name)}">+</button></div></div>`).join('')}</div>`).join('');

    function refresh() {
      let total = 0;
      const lines = [];
      cart.forEach((qty, id) => {
        const it = byId.get(id);
        total += it.price * qty;
        lines.push(`<li><span>${qty} &times; ${esc(it.name)}</span><b>${peso(it.price * qty)}</b></li>`);
      });
      $('d-lines').innerHTML = lines.length ? lines.join('') : '<li class="empty mono">No items yet.</li>';
      $('d-total').textContent = peso(total);
      list.querySelectorAll('.pk-row').forEach((row) => {
        const q = cart.get(row.dataset.id);
        row.querySelector('input').checked = !!q;
        row.querySelector('.qty').hidden = !q;
        if (q) row.querySelector('output').textContent = q;
      });
      showQr();
      return total;
    }

    list.addEventListener('change', (e) => {
      if (e.target.type !== 'checkbox') return;
      e.target.checked ? cart.set(e.target.value, 1) : cart.delete(e.target.value);
      refresh();
    });
    list.addEventListener('click', (e) => {
      const b = e.target.closest('.qty button');
      if (!b) return;
      const id = b.closest('.pk-row').dataset.id;
      const next = Math.min(20, (cart.get(id) || 1) + parseInt(b.dataset.d, 10));
      next < 1 ? cart.delete(id) : cart.set(id, next);
      refresh();
    });
    $('d-search').addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      list.querySelectorAll('.pk-row').forEach((r) => { r.hidden = !!q && !r.dataset.name.includes(q); });
      list.querySelectorAll('[data-cat]').forEach((c) => { c.hidden = ![...c.querySelectorAll('.pk-row')].some((r) => !r.hidden); });
    });

    const method = () => form.querySelector('input[name="payment"]:checked').value;
    function showQr() {
      const m = method();
      const box = $('qr-box');
      if (!PAY[m].qr) { box.hidden = true; return; }
      let total = 0; cart.forEach((q, id) => { total += byId.get(id).price * q; });
      $('qr-img').src = PAY[m].qr;
      $('qr-img').alt = PAY[m].label + ' QR code';
      $('qr-cap').textContent = 'Scan to pay with ' + PAY[m].label + (total ? ' \u2022 Amount: ' + peso(total) : '') + '. Show your payment screen to staff.';
      box.hidden = false;
    }
    form.querySelectorAll('input[name="payment"]').forEach((r) => r.addEventListener('change', showQr));

    const show = (cls, text) => { msg.className = 'form-msg mono ' + cls; msg.textContent = text; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('d-name').value.trim();
      if (name.length < 2) return show('err', 'Enter your full name.');
      if (!sel.value) return show('err', 'Choose your table number.');
      if (!cart.size) return show('err', 'Pick at least one item.');
      btn.disabled = true;
      const label = btn.textContent;
      btn.textContent = 'Placing order…';
      msg.className = 'form-msg mono';
      try {
        const r = await fetch('/api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, table: Number(sel.value), payment: method(), items: [...cart].map(([id, qty]) => ({ id, qty })) })
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error((j.errors || ['Something went wrong. Try again.']).join(' '));
        showReceipt(j, name);
        form.reset();
        cart.clear();
        refresh();
      } catch (err) {
        show('err', err.message || 'Could not send. Check your connection and try again.');
      } finally {
        btn.disabled = false;
        btn.textContent = label;
      }
    });

    function showReceipt(o, name) {
      const p = PAY[o.payment];
      const qr = p.qr ? `<div class="qr-box"><img src="${p.qr}" alt="${esc(p.label)} QR code" width="200" height="200"><p class="mono small mb-0">Scan to pay ${peso(o.total)} with ${esc(p.label)}. Put <b>${esc(o.orderId)}</b> in the notes if you can, then show your payment screen to staff.</p></div>` : '<p class="mono small">Please pay at the counter and give staff your order ID.</p>';
      const r = $('receipt');
      r.innerHTML = `<p class="mono small mb-1">ORDER RECEIVED</p><div class="oid" id="oid">${esc(o.orderId)}</div><p class="mono small">Keep this ID. Show it to our staff.</p>
<ul class="sum-lines"><li><span>Name</span><b>${esc(name)}</b></li><li><span>Table</span><b>${esc(o.table)}</b></li>${o.items.map((i) => `<li><span>${i.qty} &times; ${esc(i.name)}</span><b>${peso(i.subtotal)}</b></li>`).join('')}</ul>
<div class="sum-total"><span class="mono">TOTAL</span><b>${peso(o.total)}</b></div><p class="mono small">Payment: ${esc(p.label)}</p>${qr}
<button type="button" class="btn btn-brut mt-3" id="new-order">New order</button>`;
      form.hidden = true;
      r.hidden = false;
      r.scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('new-order').addEventListener('click', () => { r.hidden = true; form.hidden = false; msg.className = 'form-msg mono'; });
    }

    const want = new URLSearchParams(location.search).get('item');
    if (want && byId.has(want)) {
      cart.set(want, 1);
      refresh();
      const row = list.querySelector(`.pk-row[data-id="${CSS.escape(want)}"]`);
      if (row) list.scrollTop = Math.max(0, row.offsetTop - list.offsetTop - 8);
    } else {
      refresh();
    }
  }

  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
  (function () {
    const l = document.getElementById('nh-logo');
    if (!l || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    addEventListener('pointermove', (e) => {
      const x = (e.clientX / innerWidth - .5) * 2, y = (e.clientY / innerHeight - .5) * 2;
      l.style.transform = 'translate(' + (x * 14) + 'px,' + (y * 10) + 'px) rotateY(' + (x * 5) + 'deg) rotateX(' + (-y * 4) + 'deg)';
    });
  })();
  initFallbacks();
  updateStatus();
  setInterval(updateStatus, 30000);
  if (document.getElementById('menu-grid')) loadMenu();
  if (document.getElementById('inquiry-form')) initForm();
  if (document.getElementById('dinein-form')) { initTabs(); initDineIn(); }
})();
