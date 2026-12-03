/* ══════════════════════════════════════════════════════════════
   FORVIENT — script.js
   Pure HTML/CSS/JS · localStorage · No backend
   ══════════════════════════════════════════════════════════════ */

'use strict';

/* ── MENU DATA ──────────────────────────────────────────────── */
const MENU = [
  { id:'M01', name:'Wimpy',                     cat:'Burger & Sandwich', price:32000, best:true,
    img:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
    desc:'Signature beef patty dengan saus spesial Forvient.' },
  { id:'M02', name:'Cheese Burger',              cat:'Burger & Sandwich', price:37000, best:false,
    img:'https://images.unsplash.com/photo-1550317138-10000687a72b?w=400&q=80',
    desc:'Beef patty dengan lelehan keju cheddar premium.' },
  { id:'M03', name:'Double Cheese Burger',       cat:'Burger & Sandwich', price:47000, best:false,
    img:'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=80',
    desc:'Double patty & double cheese untuk porsi maksimal.' },
  { id:'M04', name:'Eggy',                       cat:'Burger & Sandwich', price:37000, best:false,
    img:'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80',
    desc:'Beef patty gurih dengan telur mata sapi lembut.' },
  { id:'M05', name:'Classic Chicken Sandwich',   cat:'Burger & Sandwich', price:32000, best:false,
    img:'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400&q=80',
    desc:'Fillet ayam renyah dengan selada dan mayo creamy.' },
  { id:'M06', name:'Nashville Chicken Sandwich', cat:'Burger & Sandwich', price:37000, best:true,
    img:'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&q=80',
    desc:'Ayam pedas ala Nashville — favorit pelanggan.' },
  { id:'M07', name:'Fries OG',                   cat:'Kentang Goreng',    price:17000, best:true,
    img:'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=80',
    desc:'Kentang goreng renyah klasik dengan bumbu gurih.' },
  { id:'M08', name:'Cheese Fries',               cat:'Kentang Goreng',    price:21000, best:false,
    img:'https://images.unsplash.com/photo-1630431341973-02e1b662ec35?w=400&q=80',
    desc:'Kentang hangat disiram saus keju cheddar melimpah.' },
  { id:'M09', name:'Beef & Cheese Fries',        cat:'Kentang Goreng',    price:31000, best:false,
    img:'https://images.unsplash.com/photo-1619740455153-bf69f8b48b87?w=400&q=80',
    desc:'Kentang dengan topping cincang daging & keju leleh.' },
  { id:'M10', name:'Chicken Fries',              cat:'Kentang Goreng',    price:28000, best:false,
    img:'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&q=80',
    desc:'Kentang renyah dengan potongan ayam crispy berbumbu.' }
];

/* ── STORAGE HELPERS ────────────────────────────────────────── */
const LS_KEY = 'forvient_orders_v4';

function loadOrders() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return seedOrders();
    const data = JSON.parse(raw);
    // Data lama (tidak ada transaksi hari ini) → generate ulang supaya demo selalu hidup
    if (!Array.isArray(data) || !data.some(o => o.date === todayStr())) return seedOrders();
    return data;
  } catch (_) {
    return seedOrders();
  }
}

function saveOrders() {
  localStorage.setItem(LS_KEY, JSON.stringify(ORDERS));
}

/* ── DUMMY DATA GENERATOR (30 hari) ──────────────────────────── */
function seedOrders() {
  const NAMES = ['Jordy', 'Fayola', 'Regina', 'Sherish', 'Andes', 'Budi', 'Sinta',
                 'Kevin', 'Nadia', 'Rico', 'Tasya', 'Dimas', 'Clara', 'Fajar', 'Vina'];
  const NOTES = ['', '', 'extra saus', 'tanpa acar', 'pedas level 2', 'ambil sendiri', ''];
  const seed  = [];
  let counter = 0;
  let rngState = 20261202; // seed tetap → data konsisten
  const rnd = () => {
    rngState = (rngState * 1103515245 + 12345) % 2147483648;
    return rngState / 2147483648;
  };

  for (let dayOffset = 29; dayOffset >= 0; dayOffset--) {
    const d = new Date();
    d.setDate(d.getDate() - dayOffset);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    // Lebih ramai di Jumat/Sabtu/Minggu
    const weekend = [0, 5, 6].includes(d.getDay());
    const count   = dayOffset === 0 ? 4 : Math.floor(rnd() * (weekend ? 6 : 4)) + (weekend ? 4 : 2);

    for (let i = 0; i < count; i++) {
      // 1–3 item per pesanan
      const itemCount = 1 + Math.floor(rnd() * 3);
      const picked = [];
      for (let j = 0; j < itemCount; j++) {
        const m = MENU[Math.floor(rnd() * MENU.length)];
        if (picked.some(p => p.id === m.id)) continue;
        picked.push({ id: m.id, name: m.name, price: m.price, qty: 1 + Math.floor(rnd() * 2) });
      }
      if (!picked.length) picked.push({ id:'M01', name:'Wimpy', price:32000, qty:1 });

      const total = picked.reduce((s, it) => s + it.price * it.qty, 0);
      const roll  = rnd();
      const method = roll < 0.6 ? 'qris' : 'cash';
      // Hari lampau: hanya Lunas (~90%) atau Batal. Hari ini: ada yang tertunda supaya alert aktif.
      const sRoll = rnd();
      const status = dayOffset === 0
        ? (i < 2 ? 'paid' : (i === 2 ? 'waiting' : 'pending'))
        : (sRoll < 0.9 ? 'paid' : 'cancelled');

      const hh = String(10 + Math.floor(rnd() * 10)).padStart(2, '0');
      const mm = String(Math.floor(rnd() * 60)).padStart(2, '0');

      seed.push({
        id: 'FRV-' + String(++counter).padStart(3, '0'),
        date: dateStr,
        time: `${hh}:${mm}`,
        customer: NAMES[Math.floor(rnd() * NAMES.length)],
        method, status,
        items: picked,
        total,
        notes: NOTES[Math.floor(rnd() * NOTES.length)],
        createdAt: new Date(dateStr + 'T' + hh + ':' + mm + ':00').getTime()
      });
    }
  }

  localStorage.setItem(LS_KEY, JSON.stringify(seed));
  return seed;
}

/* ── STATE ──────────────────────────────────────────────────── */
let ORDERS = loadOrders();
let cart   = [];
let selectedPayMethod = 'qris';
let activeOrderId     = null;
let menuCatFilter     = 'all';
let orderMenuFilter   = 'all';
let orderCounter      = ORDERS.length + 1;
let activeReportTab   = 'daily'; // ingat tab laporan yang terakhir dipilih

/* ── UTILS ──────────────────────────────────────────────────── */
function rp(n) {
  return 'Rp' + (Number(n) || 0).toLocaleString('id-ID');
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function fmtDate(iso) {
  if (!iso) return '-';
  return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' });
}

function fmtDateTime(ts) {
  return new Date(ts).toLocaleString('id-ID', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
}

function timeNow() {
  return new Date().toTimeString().slice(0, 5);
}

function genId() {
  return 'FRV-' + String(++orderCounter).padStart(3, '0');
}

function statusBadge(s) {
  const map = {
    pending:   ['b-pending',   'Belum Dibayar'],
    waiting:   ['b-waiting',   'Menunggu Konfirmasi'],
    paid:      ['b-paid',      'Lunas'],
    cancelled: ['b-cancelled', 'Dibatalkan']
  };
  const [cls, lbl] = map[s] || ['b-pending', s];
  return `<span class="badge ${cls}">${lbl}</span>`;
}

function toast(msg, type = '') {
  const w = document.getElementById('toast-wrap');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  w.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(24px)'; t.style.transition = 'all .3s'; }, 2800);
  setTimeout(() => t.remove(), 3200);
}

/* ── PAGE ROUTING ───────────────────────────────────────────── */
function goTo(pageId) {
  ['page-landing', 'page-business', 'page-dashboard'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', id !== pageId);
  });
  window.scrollTo(0, 0);
  if (pageId === 'page-dashboard') initDashboard();
}

/* ── THEME ──────────────────────────────────────────────────── */
function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next   = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('forvient_theme', next);
  document.getElementById('theme-btn').textContent = next === 'dark' ? '☀️' : '🌙';
}

function initTheme() {
  const saved = localStorage.getItem('forvient_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('theme-btn');
  if (btn) btn.textContent = saved === 'dark' ? '☀️' : '🌙';
}

/* ── LANDING NAV SCROLL ─────────────────────────────────────── */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('land-nav');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── SIDEBAR MOBILE ─────────────────────────────────────────── */
function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sb-overlay').classList.remove('hidden');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sb-overlay').classList.add('hidden');
}

/* ── DASHBOARD INIT ─────────────────────────────────────────── */
function initDashboard() {
  ORDERS = loadOrders();
  const dateEl = document.getElementById('topbar-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('id-ID', {
      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
    });
  }
  // Reset semua panel ke hidden, aktifkan overview
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  const overviewPanel = document.getElementById('panel-overview');
  if (overviewPanel) overviewPanel.classList.add('active');

  // Reset sidebar links
  document.querySelectorAll('.sb-link').forEach(b => b.classList.remove('active'));
  const firstLink = document.querySelector('[data-panel="overview"]');
  if (firstLink) firstLink.classList.add('active');

  loadOverview();
}

/* ── PANEL SWITCHING ────────────────────────────────────────── */
const PANEL_TITLES = {
  overview: 'Dashboard', menu: 'Menu', 'new-order': 'Buat Pesanan',
  transactions: 'Transaksi', reports: 'Laporan'
};

function switchPanel(name, btn) {
  // hide all panels via CSS class (tidak pakai style.display agar CSS tetap control)
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.sb-link').forEach(b => b.classList.remove('active'));

  const panel = document.getElementById('panel-' + name);
  if (panel) panel.classList.add('active');
  if (btn) btn.classList.add('active');

  const titleEl = document.getElementById('topbar-title');
  if (titleEl) titleEl.textContent = PANEL_TITLES[name] || name;
  closeSidebar();

  // render panel content AFTER it is visible
  if (name === 'overview')     loadOverview();
  if (name === 'menu')         renderMenuGrid('menu-grid', menuCatFilter);
  if (name === 'new-order')    { renderCart(); renderMenuGrid('order-menu-grid', orderMenuFilter); }
  if (name === 'transactions') loadTransactions();
  if (name === 'reports') {
    // Sinkronkan tab laporan dengan tab terakhir yang aktif
    document.querySelectorAll('.rtab').forEach(b => b.classList.remove('active'));
    const tabs = { daily: 0, weekly: 1, monthly: 2 };
    const idx  = tabs[activeReportTab] ?? 0;
    const tabBtns = document.querySelectorAll('.rtab');
    if (tabBtns[idx]) tabBtns[idx].classList.add('active');

    const monthFilter = document.getElementById('report-month-filter');
    if (activeReportTab === 'monthly') {
      monthFilter.classList.remove('hidden');
      populateMonthSelect();
    } else {
      monthFilter.classList.add('hidden');
    }
    loadReport(activeReportTab);
  }
}

/* ══════════════════════════════════════════════════════════════
   OVERVIEW
   ══════════════════════════════════════════════════════════════ */
function loadOverview() {
  const today  = ORDERS.filter(o => o.date === todayStr());
  const paid   = today.filter(o => o.status === 'paid');
  const pending= today.filter(o => o.status === 'pending' || o.status === 'waiting');
  const failed = today.filter(o => o.status === 'cancelled');

  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const cashRev = paid.filter(o => o.method === 'cash').reduce((s, o) => s + o.total, 0);
  const qrisRev = paid.filter(o => o.method === 'qris').reduce((s, o) => s + o.total, 0);
  const pendAmt = pending.reduce((s, o) => s + o.total, 0);

  setText('kpi-total',       today.length);
  setText('kpi-revenue',     rp(revenue));
  setText('kpi-rev-detail',  `Tunai: ${rp(cashRev)} · QRIS: ${rp(qrisRev)}`);
  setText('kpi-pending',     pending.length + ' Transaksi');
  setText('kpi-pending-amt', rp(pendAmt) + ' belum dikonfirmasi');
  setText('kpi-failed',      failed.length + ' Transaksi');

  const alertEl = document.getElementById('pending-alert');
  if (pending.length > 0) {
    alertEl.classList.remove('hidden');
    setText('alert-txt', `${pending.length} transaksi belum terkonfirmasi — total ${rp(pendAmt)}`);
  } else {
    alertEl.classList.add('hidden');
  }

  renderRecentTable(today.slice(0, 6));
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function renderRecentTable(list) {
  const tbody = document.getElementById('recent-tbody');
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--txt-m);">Belum ada pesanan hari ini.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(o => `
    <tr>
      <td class="order-id">${o.id}</td>
      <td>${o.customer}</td>
      <td>${rp(o.total)}</td>
      <td>${o.method === 'qris' ? '📲 QRIS' : '💵 Tunai'}</td>
      <td>${statusBadge(o.status)}</td>
      <td style="font-size:.78rem;color:var(--txt-m);">${o.time}</td>
    </tr>`).join('');
}

/* ══════════════════════════════════════════════════════════════
   MENU GRID
   ══════════════════════════════════════════════════════════════ */
function renderMenuGrid(containerId, cat) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const list = cat === 'all' ? MENU : MENU.filter(m => m.cat === cat);
  container.innerHTML = list.map(m => `
    <div class="menu-card" onclick="addToCart('${m.id}')">
      <div class="menu-card-img">
        <img src="${m.img}" alt="${m.name}"
             onerror="this.src='https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80'" loading="lazy" />
      </div>
      <div class="menu-card-body">
        ${m.best ? '<span class="best-tag">★ Best Seller</span>' : ''}
        <div class="menu-card-name">${m.name}</div>
        <div class="menu-card-cat">${m.cat}</div>
        <div class="menu-card-foot">
          <span class="menu-price">${rp(m.price)}</span>
          <button class="add-btn" onclick="event.stopPropagation();addToCart('${m.id}')" title="Tambah">+</button>
        </div>
      </div>
    </div>`).join('');
}

function filterMenu(cat, btn) {
  menuCatFilter = cat;
  document.querySelectorAll('#panel-menu .pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderMenuGrid('menu-grid', cat);
}

function filterOrderMenu(cat, btn) {
  orderMenuFilter = cat;
  document.querySelectorAll('#panel-new-order .pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderMenuGrid('order-menu-grid', cat);
}

/* ══════════════════════════════════════════════════════════════
   CART
   ══════════════════════════════════════════════════════════════ */
function addToCart(menuId) {
  const item = MENU.find(m => m.id === menuId);
  if (!item) return;
  const ex = cart.find(c => c.id === menuId);
  if (ex) { ex.qty++; }
  else { cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 }); }
  renderCart();
  toast(item.name + ' ditambahkan');
  // Auto navigate to order panel if on menu panel
  if (document.getElementById('panel-menu').classList.contains('active')) {
    switchPanel('new-order', document.querySelector('[data-panel=new-order]'));
  }
}

function updateQty(menuId, delta) {
  const idx = cart.findIndex(c => c.id === menuId);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const badge     = document.getElementById('cart-badge');
  const totalEl   = document.getElementById('cart-total');
  const placeBtn  = document.getElementById('place-btn');
  if (!container) return;

  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);

  badge.textContent = totalItems + ' Item';
  totalEl.textContent = rp(totalPrice);
  placeBtn.disabled = cart.length === 0;

  if (!cart.length) {
    container.innerHTML = `<div class="cart-empty"><div style="font-size:2.4rem;">🛒</div><p>Tambahkan menu dari pilihan di kiri.</p></div>`;
    return;
  }
  container.innerHTML = cart.map(item => `
    <div class="cart-row">
      <div class="cart-row-info">
        <span class="cart-row-name">${item.name}</span>
        <span class="cart-row-price">${rp(item.price)} × ${item.qty} = ${rp(item.price * item.qty)}</span>
      </div>
      <div class="qty-ctrl">
        <button class="qty-btn" onclick="updateQty('${item.id}',-1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="updateQty('${item.id}',1)">+</button>
      </div>
    </div>`).join('');
}

function selectPayMethod(method) {
  selectedPayMethod = method;
  document.getElementById('pay-qris').classList.toggle('selected', method === 'qris');
  document.getElementById('pay-cash').classList.toggle('selected', method === 'cash');
}

/* ══════════════════════════════════════════════════════════════
   PLACE ORDER
   ══════════════════════════════════════════════════════════════ */
function placeOrder() {
  const name = document.getElementById('o-name').value.trim();
  if (!name) { toast('Masukkan nama pelanggan terlebih dahulu.', 'warn'); return; }
  if (!cart.length) { toast('Keranjang masih kosong.', 'warn'); return; }

  const btn = document.getElementById('place-btn');
  btn.disabled = true;
  btn.textContent = 'Memproses...';

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const order = {
    id: genId(),
    date: todayStr(),
    time: timeNow(),
    customer: name,
    method: selectedPayMethod,
    status: selectedPayMethod === 'qris' ? 'waiting' : 'pending',
    items: JSON.parse(JSON.stringify(cart)),
    total,
    notes: document.getElementById('o-notes').value.trim(),
    createdAt: Date.now()
  };

  ORDERS.unshift(order);
  saveOrders();

  // Reset
  cart = [];
  document.getElementById('o-name').value  = '';
  document.getElementById('o-notes').value = '';
  renderCart();

  btn.disabled = false;
  btn.textContent = 'Buat Pesanan';

  toast(`✅ Pesanan ${order.id} berhasil dibuat!`, 'ok');

  if (selectedPayMethod === 'qris') {
    openQrisModal(order);
  } else {
    openCashModal(order.id);
  }
}

/* ══════════════════════════════════════════════════════════════
   QRIS PAYMENT MODAL (Simulasi Midtrans Sandbox)
   ══════════════════════════════════════════════════════════════ */
function openQrisModal(order) {
  activeOrderId = order.id;
  document.getElementById('pay-modal').classList.remove('hidden');
  document.getElementById('pay-modal-title').textContent = 'Pembayaran QRIS';
  document.getElementById('pay-modal-close').style.display = 'none';
  renderQrisStep1(order);
}

function closePayModal() {
  document.getElementById('pay-modal').classList.add('hidden');
  // Reset step container untuk modal berikutnya
  const sc = document.getElementById('pay-step-container');
  if (sc) sc.remove();
  activeOrderId = null;
  loadOverview();
  loadTransactions();
}

function renderQrisStep1(order) {
  setPayStep(1);
  document.getElementById('pay-modal-body').innerHTML = `
    <div style="text-align:center;padding:20px 0;">
      <div style="margin-bottom:14px;font-size:.88rem;color:var(--txt-m);">
        Mempersiapkan sesi pembayaran untuk <strong>${order.customer}</strong>...
      </div>
      <div class="qris-frame" style="margin:0 auto 14px;">
        <div class="qris-icon">⏳</div>
        <div class="qris-label">Menghubungkan ke Midtrans Sandbox</div>
      </div>
      <span class="amount-display">${rp(order.total)}</span>
    </div>`;
  document.getElementById('pay-modal-ft').innerHTML = '';

  setTimeout(() => renderQrisStep2(order), 1600);
}

function renderQrisStep2(order) {
  setPayStep(2);
  document.getElementById('pay-modal-body').innerHTML = `
    <div style="text-align:center;padding:8px 0;">
      <div class="qris-frame" style="margin:0 auto 14px;">
        <div class="qris-icon">📲</div>
        <div class="qris-label">QRIS Forvient</div>
      </div>
      <span class="amount-display">${rp(order.total)}</span>
      <div class="order-ref">Order: ${order.id} · ${order.time}</div>
      <div class="sandbox-note">
        🔧 <strong>Mode Demo</strong> — Ini adalah simulasi alur pembayaran QRIS.<br>
        Pada implementasi nyata, kode QR digenerate oleh Midtrans Sandbox<br>
        dan pelanggan melakukan scan menggunakan aplikasi dompet digital.
      </div>
    </div>`;
  document.getElementById('pay-modal-close').style.display = '';
  document.getElementById('pay-modal-ft').innerHTML = `
    <button class="btn btn-ghost" onclick="simulateFail()">✕ Batalkan</button>
    <button class="btn btn-primary" onclick="simulatePay()">✅ Simulasi Bayar</button>`;
}

function simulatePay() {
  setPayStep(3);
  document.getElementById('pay-modal-ft').innerHTML = '';
  document.getElementById('pay-modal-close').style.display = 'none';
  document.getElementById('pay-modal-body').innerHTML = `
    <div style="text-align:center;padding:20px 0;">
      <div class="status-row">
        <div class="status-dot-anim pulsing"></div>
        <span>Menunggu konfirmasi dari Midtrans Sandbox...</span>
      </div>
      <p style="font-size:.8rem;color:var(--txt-m);margin-top:12px;">
        Sistem sedang memverifikasi pembayaran.<br>
        Proses ini biasanya berlangsung dalam beberapa detik.
      </p>
    </div>`;

  setTimeout(() => {
    // Update order status
    const o = ORDERS.find(x => x.id === activeOrderId);
    if (o) { o.status = 'paid'; saveOrders(); }
    setPayStep(4);
    document.getElementById('pay-modal-body').innerHTML = `
      <div style="text-align:center;padding:24px 0;">
        <div style="font-size:3.5rem;margin-bottom:12px;">✅</div>
        <h3 style="color:var(--ok);font-size:1.3rem;margin-bottom:8px;">Pembayaran Berhasil!</h3>
        <p style="font-size:.88rem;color:var(--txt-m);">
          Pesanan <strong>${activeOrderId}</strong> telah lunas dan tercatat.
        </p>
        <div class="sandbox-note" style="margin-top:14px;">
          Pada sistem nyata, status ini diperbarui otomatis melalui webhook Midtrans.
        </div>
      </div>`;
    document.getElementById('pay-modal-ft').innerHTML = `
      <button class="btn btn-primary" onclick="closePayModal()">Selesai →</button>`;
    toast('✅ Pembayaran QRIS berhasil!', 'ok');
  }, 2200);
}

function simulateFail() {
  const o = ORDERS.find(x => x.id === activeOrderId);
  if (o) { o.status = 'cancelled'; saveOrders(); }
  document.getElementById('pay-modal-body').innerHTML = `
    <div style="text-align:center;padding:24px 0;">
      <div style="font-size:3.5rem;margin-bottom:12px;">❌</div>
      <h3 style="color:var(--err);font-size:1.3rem;margin-bottom:8px;">Pembayaran Dibatalkan</h3>
      <p style="font-size:.88rem;color:var(--txt-m);">Transaksi ${activeOrderId} telah dibatalkan.</p>
    </div>`;
  document.getElementById('pay-modal-ft').innerHTML = `
    <button class="btn btn-primary" onclick="closePayModal()">Tutup</button>`;
  toast('Transaksi dibatalkan.', 'warn');
}

function setPayStep(n) {
  const labels = ['Inisialisasi', 'Scan QR', 'Verifikasi', 'Selesai'];
  const stepHtml = `<div class="pay-step-row">${labels.map((l, i) =>
    `<div class="pay-step ${i + 1 < n ? 'done' : i + 1 === n ? 'active' : ''}">${l}</div>`
  ).join('')}</div>`;
  // Render step row into a dedicated container so it persists when body innerHTML changes
  let stepContainer = document.getElementById('pay-step-container');
  if (!stepContainer) {
    stepContainer = document.createElement('div');
    stepContainer.id = 'pay-step-container';
    const modalBody = document.getElementById('pay-modal-body');
    if (modalBody) modalBody.parentNode.insertBefore(stepContainer, modalBody);
  }
  stepContainer.innerHTML = stepHtml;
}

/* ══════════════════════════════════════════════════════════════
   CASH CONFIRM MODAL
   ══════════════════════════════════════════════════════════════ */
function openCashModal(orderId) {
  activeOrderId = orderId;
  const o = ORDERS.find(x => x.id === orderId);
  if (!o) return;
  document.getElementById('cash-modal-body').innerHTML = `
    <p style="margin-bottom:12px;font-size:.88rem;">Pastikan uang tunai telah diterima dari:</p>
    <div class="breakdown-box">
      <div class="breakdown-row"><span class="txt-m" style="font-size:.82rem;">No. Pesanan</span><strong style="font-family:monospace;">${o.id}</strong></div>
      <div class="breakdown-row"><span class="txt-m" style="font-size:.82rem;">Pelanggan</span><strong>${o.customer}</strong></div>
      <div class="breakdown-row"><span class="txt-m" style="font-size:.82rem;">Total</span><strong style="color:var(--burg);font-size:1.1rem;">${rp(o.total)}</strong></div>
      ${o.notes ? `<div class="breakdown-row"><span class="txt-m" style="font-size:.82rem;">Catatan</span><span>${o.notes}</span></div>` : ''}
    </div>
    <p style="font-size:.8rem;color:var(--warn);">⚠️ Hitung uang terlebih dahulu sebelum mengkonfirmasi.</p>`;
  document.getElementById('cash-modal').classList.remove('hidden');
}

function closeCashModal() {
  document.getElementById('cash-modal').classList.add('hidden');
  activeOrderId = null;
  loadOverview();
  loadTransactions();
}

function confirmCash() {
  if (!activeOrderId) return;
  const o = ORDERS.find(x => x.id === activeOrderId);
  if (o) { o.status = 'paid'; saveOrders(); }
  closeCashModal();
  toast(`✅ Pembayaran tunai ${activeOrderId} dikonfirmasi Lunas!`, 'ok');
}

/* ══════════════════════════════════════════════════════════════
   TRANSACTIONS
   ══════════════════════════════════════════════════════════════ */
function loadTransactions() {
  const filter = document.getElementById('txn-filter')?.value || '';
  const list   = filter ? ORDERS.filter(o => o.status === filter) : ORDERS;
  const tbody  = document.getElementById('txn-tbody');
  if (!tbody) return;

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:20px;color:var(--txt-m);">Tidak ada transaksi ditemukan.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(o => {
    const items = o.items.map(i => `${i.qty}× ${i.name}`).join(', ');
    let actionBtn = `<span style="font-size:.78rem;color:var(--txt-m);">—</span>`;

    if (o.method === 'cash' && o.status !== 'paid' && o.status !== 'cancelled') {
      actionBtn = `<button class="btn btn-primary btn-sm" onclick="openCashModal('${o.id}')">✓ Konfirmasi Tunai</button>`;
    } else if (o.method === 'qris' && o.status === 'waiting') {
      actionBtn = `<button class="btn btn-ghost btn-sm" onclick="retryQrisCheck('${o.id}',this)">↻ Cek Status</button>`;
    } else if (o.status === 'paid') {
      actionBtn = `<span style="font-size:.78rem;color:var(--ok);">✓ Lunas</span>`;
    }

    return `
      <tr>
        <td class="order-id">${o.id}</td>
        <td>${o.customer}</td>
        <td style="font-size:.78rem;max-width:180px;">${items}</td>
        <td>${rp(o.total)}</td>
        <td>${o.method === 'qris' ? '📲 QRIS' : '💵 Tunai'}</td>
        <td>${statusBadge(o.status)}</td>
        <td style="font-size:.76rem;color:var(--txt-m);">${o.date} ${o.time}</td>
        <td>${actionBtn}</td>
      </tr>`;
  }).join('');
}

function retryQrisCheck(orderId, btn) {
  btn.textContent = '...';
  btn.disabled = true;
  // Simulate checking — in real app this calls backend /payment/status/:id
  setTimeout(() => {
    const o = ORDERS.find(x => x.id === orderId);
    toast(`Status ${orderId}: ${o ? o.status : 'tidak ditemukan'}`);
    btn.textContent = '↻ Cek Status';
    btn.disabled = false;
  }, 1000);
}

/* ══════════════════════════════════════════════════════════════
   REPORTS
   ══════════════════════════════════════════════════════════════ */
function switchReport(type, btn) {
  activeReportTab = type;
  document.querySelectorAll('.rtab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Tampilkan/sembunyikan dropdown bulan
  const monthFilter = document.getElementById('report-month-filter');
  if (type === 'monthly') {
    monthFilter.classList.remove('hidden');
    populateMonthSelect();
  } else {
    monthFilter.classList.add('hidden');
  }

  loadReport(type);
}

function loadReport(type) {
  const area = document.getElementById('report-area');
  if (!area) return;
  if (type === 'daily')   renderDailyReport(area);
  if (type === 'weekly')  renderWeeklyReport(area);
  if (type === 'monthly') renderMonthlyReport(area);
}

function reportKpiCards(total, paid, revenue, pending) {
  return `
    <div class="report-kpi">
      <div class="card">
        <span class="kpi-lbl">Total Pesanan</span>
        <strong class="kpi-val">${total}</strong>
      </div>
      <div class="card">
        <span class="kpi-lbl">Pendapatan Lunas</span>
        <strong class="kpi-val">${rp(revenue)}</strong>
        <small class="kpi-sub">${paid} transaksi lunas</small>
      </div>
      <div class="card kpi-warn">
        <span class="kpi-lbl">Pembayaran Tertunda</span>
        <strong class="kpi-val">${rp(pending)}</strong>
      </div>
    </div>`;
}

function renderDailyReport(area) {
  const today   = todayStr();
  const list    = ORDERS.filter(o => o.date === today);
  const paid    = list.filter(o => o.status === 'paid');
  const pend    = list.filter(o => o.status !== 'paid' && o.status !== 'cancelled');
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const pendAmt = pend.reduce((s, o) => s + o.total, 0);

  area.innerHTML = reportKpiCards(list.length, paid.length, revenue, pendAmt) +
    breakdownByMethod(paid) + ordersTable(list);
}

function renderWeeklyReport(area) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  const list    = ORDERS.filter(o => days.includes(o.date));
  const paid    = list.filter(o => o.status === 'paid');
  const pend    = list.filter(o => o.status !== 'paid' && o.status !== 'cancelled');
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const pendAmt = pend.reduce((s, o) => s + o.total, 0);

  // Build bar chart data per day
  const barData = days.map(d => {
    const dayOrders = paid.filter(o => o.date === d);
    const dayRev    = dayOrders.reduce((s, o) => s + o.total, 0);
    const label     = new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday:'short', day:'numeric' });
    return { label, rev: dayRev };
  });  const maxRev = Math.max(...barData.map(b => b.rev), 1);

  const bars = barData.map(b => {
    const h = Math.max((b.rev / maxRev) * 100, 3);
    const valLbl = b.rev > 0 ? (b.rev >= 1000000 ? (b.rev/1000000).toFixed(1)+'jt' : (b.rev/1000).toFixed(0)+'rb') : '';
    return `<div class="bar-col">
      <div class="bar-val">${valLbl}</div>
      <div class="bar-fill" style="height:${h}%" data-tip="${rp(b.rev)}"></div>
      <div class="bar-lbl">${b.label}</div>
    </div>`;
  }).join('');

  area.innerHTML = reportKpiCards(list.length, paid.length, revenue, pendAmt) +
    `<div class="card mb-16">
      <div class="card-mini-title" style="margin-bottom:10px;">Omzet 7 Hari Terakhir</div>
      <div class="bar-chart">${bars}</div>
    </div>` +
    breakdownByMethod(paid) + ordersTable(list);
}

function populateMonthSelect() {
  const sel = document.getElementById('month-select');
  if (!sel) return;

  // Kumpulkan semua bulan unik dari data orders
  const monthSet = new Set(ORDERS.map(o => o.date.slice(0, 7)));
  const months   = Array.from(monthSet).sort().reverse();

  const nowPrefix = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  })();

  sel.innerHTML = months.map(m => {
    const [y, mo] = m.split('-');
    const label = new Date(Number(y), Number(mo) - 1, 1)
      .toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    return `<option value="${m}" ${m === nowPrefix ? 'selected' : ''}>${label}</option>`;
  }).join('');
}

function renderMonthlyReport(area) {
  const sel    = document.getElementById('month-select');
  const prefix = sel ? sel.value : (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  })();

  const [year, month] = prefix.split('-').map(Number);

  // Semua hari dalam bulan yang dipilih
  const daysInMonth = new Date(year, month, 0).getDate();
  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(`${prefix}-${String(d).padStart(2, '0')}`);
  }

  const list    = ORDERS.filter(o => o.date.startsWith(prefix));
  const paid    = list.filter(o => o.status === 'paid');
  const pend    = list.filter(o => o.status !== 'paid' && o.status !== 'cancelled');
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  const pendAmt = pend.reduce((s, o) => s + o.total, 0);

  // Grafik batang per hari dalam bulan yang dipilih
  const barData = days.map(d => {
    const dayOrders = paid.filter(o => o.date === d);
    const dayRev    = dayOrders.reduce((s, o) => s + o.total, 0);
    const dayNum    = Number(d.split('-')[2]);
    const monthStr  = new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    return { label: dayNum, rev: dayRev, cnt: dayOrders.length, monthStr };
  });
  const maxRev = Math.max(...barData.map(b => b.rev), 1);

  const bars = barData.map(b => {
    const h = Math.max((b.rev / maxRev) * 100, 3);
    const valLbl = b.rev > 0 ? (b.rev >= 1000000 ? (b.rev/1000000).toFixed(1)+'jt' : (b.rev/1000).toFixed(0)+'rb') : '';
    return `<div class="bar-col">
      <div class="bar-val">${valLbl}</div>
      <div class="bar-fill" style="height:${h}%" data-tip="${b.monthStr} · ${b.cnt} pesanan · ${rp(b.rev)}"></div>
      <div class="bar-lbl">${b.label}</div>
    </div>`;
  }).join('');

  const monthLabel = new Date(year, month - 1, 1)
    .toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  area.innerHTML = reportKpiCards(list.length, paid.length, revenue, pendAmt) +
    `<div class="card mb-16">
      <div class="card-mini-title" style="margin-bottom:10px;">Omzet per Hari — ${monthLabel}</div>
      <div class="bar-chart bar-chart-30">${bars}</div>
    </div>` +
    breakdownByMethod(paid) + ordersTable(list);
}

function breakdownByMethod(paidList) {
  const cashRev = paidList.filter(o => o.method === 'cash').reduce((s, o) => s + o.total, 0);
  const qrisRev = paidList.filter(o => o.method === 'qris').reduce((s, o) => s + o.total, 0);
  return `
    <div class="card mb-16">
      <div class="card-mini-title">Rincian Pembayaran</div>
      <div class="breakdown-box" style="margin-bottom:0;">
        <div class="breakdown-row"><span>💵 Pembayaran Tunai</span><strong>${rp(cashRev)}</strong></div>
        <div class="breakdown-row"><span>📲 Pembayaran QRIS</span><strong>${rp(qrisRev)}</strong></div>
        <div class="breakdown-row" style="font-size:.95rem;"><span><strong>Total Lunas</strong></span><strong style="color:var(--burg);">${rp(cashRev + qrisRev)}</strong></div>
      </div>
    </div>`;
}

function ordersTable(list) {
  if (!list.length) return `<div class="card"><p class="txt-m" style="text-align:center;padding:20px;">Belum ada transaksi pada periode ini.</p></div>`;
  return `
    <div class="card">
      <div class="card-mini-title">Detail Transaksi</div>
      <div class="tbl-wrap">
        <table class="tbl">
          <thead><tr><th>No.</th><th>Pelanggan</th><th>Total</th><th>Metode</th><th>Status</th><th>Tanggal</th></tr></thead>
          <tbody>${list.map(o => `
            <tr>
              <td class="order-id">${o.id}</td>
              <td>${o.customer}</td>
              <td>${rp(o.total)}</td>
              <td>${o.method === 'qris' ? '📲 QRIS' : '💵 Tunai'}</td>
              <td>${statusBadge(o.status)}</td>
              <td style="font-size:.78rem;color:var(--txt-m);">${o.date} ${o.time}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ══════════════════════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  // Show landing by default
  document.getElementById('page-business').classList.add('hidden');
  document.getElementById('page-dashboard').classList.add('hidden');
  document.getElementById('page-landing').classList.remove('hidden');
});
