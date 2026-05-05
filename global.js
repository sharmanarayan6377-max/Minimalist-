/* ============================================================
   MINIMALIST SKINCARE — GLOBAL JAVASCRIPT
   Cursor · Nav · Reveal · Cart · Canvas Utilities
   ============================================================ */

'use strict';

/* ── CURSOR ── */
const cursor     = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

(function animRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = Math.round(ringX) + 'px';
  cursorRing.style.top  = Math.round(ringY) + 'px';
  requestAnimationFrame(animRing);
})();

document.querySelectorAll('button, a, .prod-card, .ritual-step, .concern-card, .ing-item, .test-card, .quiz-option').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('hover-active'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('hover-active'));
});

/* ── STICKY NAV ── */
const siteNav = document.querySelector('.site-nav');
if (siteNav) {
  window.addEventListener('scroll', () => {
    siteNav.classList.toggle('scrolled', window.scrollY > 60);
  });
}

/* ── ACTIVE NAV LINK ── */
const navLinks = document.querySelectorAll('.nav-links a');
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
navLinks.forEach(link => {
  if (link.getAttribute('href') === currentPage) link.classList.add('active');
});

/* ── SCROLL REVEAL ── */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      // stagger children if parent has data-stagger
      const children = e.target.querySelectorAll('[data-stagger]');
      children.forEach((child, i) => {
        setTimeout(() => child.classList.add('in'), i * 100);
      });
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

/* ── CART SYSTEM ── */
const Cart = (() => {
  let count = parseInt(localStorage.getItem('cart_count') || '0');
  const toast = document.getElementById('cart-toast');

  function updateUI() {
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = count > 0 ? `(${count})` : '');
  }

  function add(name, price) {
    count++;
    localStorage.setItem('cart_count', count);
    updateUI();
    showToast(name);
  }

  function showToast(name) {
    if (!toast) return;
    toast.textContent = `Added — ${name.substring(0, 22)}`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
  }

  updateUI();
  return { add, count: () => count };
})();

/* ── ADD TO CART BUTTONS ── */
document.addEventListener('click', e => {
  const btn = e.target.closest('.add-to-cart');
  if (!btn) return;
  const name  = btn.dataset.name  || 'Product';
  const price = btn.dataset.price || '';
  Cart.add(name, price);
  const orig = btn.textContent;
  btn.textContent = 'Added ✓';
  btn.classList.add('added');
  setTimeout(() => { btn.textContent = orig; btn.classList.remove('added'); }, 2200);
});

/* ── FILTER BAR ── */
const filterBar = document.querySelector('.filter-bar');
if (filterBar) {
  filterBar.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    document.querySelectorAll('.prod-card').forEach(card => {
      const concern = card.dataset.concern || '';
      const show = filter === 'all' || concern.includes(filter);
      card.classList.toggle('dimmed', !show);
    });
  });
}

/* ── COUNTER ANIMATION ── */
function animateCounter(el, target, suffix = '') {
  const dur = 1800, t0 = performance.now();
  const step = now => {
    const p = Math.min((now - t0) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(ease * target) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ── CANVAS BG ANIMATION (animated dark wavy grid) ── */
function createBgCanvas(canvasId, accentColor) {
  const cv = document.getElementById(canvasId);
  if (!cv) return;
  const parent = cv.parentElement;
  let W, H;
  function resize() { W = parent.offsetWidth; H = parent.offsetHeight; cv.width = W; cv.height = H; }
  resize();
  window.addEventListener('resize', resize);
  const ctx = cv.getContext('2d');
  let t = 0;
  function frame() {
    if (parent.offsetWidth !== W || parent.offsetHeight !== H) resize();
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const a = t * (0.12 + i * 0.05) + i * 1.1;
      const px = W * (0.1 + i * 0.16) + Math.sin(a) * 55;
      const py = H * (0.3 + Math.sin(i * 1.3) * 0.25) + Math.cos(a) * 38;
      const gr = ctx.createRadialGradient(px, py, 0, px, py, 160);
      gr.addColorStop(0, accentColor + (i < 3 ? '0D' : '08'));
      gr.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.arc(px, py, 160, 0, Math.PI * 2); ctx.fillStyle = gr; ctx.fill();
    }
    ctx.strokeStyle = accentColor + '09'; ctx.lineWidth = 0.5;
    for (let j = 0; j < 9; j++) {
      const y = H / 9 * j + Math.sin(t * 0.3 + j) * (H * 0.04);
      ctx.beginPath(); ctx.moveTo(0, y);
      for (let x = 0; x <= W; x += 4) ctx.lineTo(x, y + Math.sin(x * 0.013 + t * 0.35 + j) * (14 + j * 2));
      ctx.stroke();
    }
    t += 0.005; requestAnimationFrame(frame);
  }
  frame();
}

/* ── 3D PRODUCT BOTTLE DRAWING ENGINE ── */
const ProductCanvas = (() => {
  const hoverState = {};
  const physState  = {};
  let globalTime   = 0;

  function init(canvasId, config) {
    const cv = document.getElementById(canvasId);
    if (!cv || cv._init) return;
    cv._init = true;
    hoverState[canvasId] = { on: false, mx: 0.5, my: 0.5 };
    physState[canvasId]  = { ht: 0, ry: 0, rx: 0, zoom: 1, spin: 0, glow: 0 };
    cv.addEventListener('mouseenter', () => hoverState[canvasId].on = true);
    cv.addEventListener('mouseleave', () => hoverState[canvasId].on = false);
    cv.addEventListener('mousemove', e => {
      const r = cv.getBoundingClientRect();
      hoverState[canvasId].mx = (e.clientX - r.left) / r.width;
      hoverState[canvasId].my = (e.clientY - r.top)  / r.height;
    });
  }

  function draw(canvasId, config, t) {
    const cv = document.getElementById(canvasId);
    if (!cv) return;
    init(canvasId, config);
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const h = hoverState[canvasId], s = physState[canvasId];

    const th = h.on ? 1 : 0;
    s.ht   += (th - s.ht) * 0.07;
    s.ry   += ((h.on ? (h.mx - 0.5) * 52 : 0) - s.ry) * 0.055;
    s.rx   += ((h.on ? (h.my - 0.5) * -28 : 0) - s.rx) * 0.055;
    s.zoom += ((h.on ? 1.13 : 1) - s.zoom) * 0.055;
    s.glow += (th - s.glow) * 0.06;
    if (h.on) s.spin += 0.009;

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.scale(s.zoom, s.zoom); ctx.translate(-W / 2, -H / 2);

    // background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, config.bg0); bg.addColorStop(1, config.bg1);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // ambient orbs
    for (let i = 0; i < 4; i++) {
      const a = t * (0.28 + i * 0.1) + i * 1.55 + s.spin * 3.5;
      const ox = W / 2 + Math.cos(a) * (48 + s.ht * 28);
      const oy = H / 2 + Math.sin(a) * (38 + s.ht * 18);
      const gr = ctx.createRadialGradient(ox, oy, 0, ox, oy, 80 + i * 16);
      gr.addColorStop(0, config.accent + Math.round(18 + s.ht * 22).toString(16).padStart(2, '0'));
      gr.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.arc(ox, oy, 80 + i * 16, 0, Math.PI * 2); ctx.fillStyle = gr; ctx.fill();
    }

    const floatY = Math.sin(t * 0.75 + s.spin * 5) * (9 + s.ht * 16);
    const skX = Math.sin(s.ry * Math.PI / 180) * 0.21;
    const skY = Math.sin(s.rx * Math.PI / 180) * 0.11;
    const scX = Math.cos(s.ry * Math.PI / 180) * 0.14 + 0.86;
    const ccx = W / 2, ccy = H / 2 + floatY;

    // drop shadow
    const shr = ctx.createRadialGradient(ccx, ccy + 185, 0, ccx, ccy + 185, 55 + s.ht * 20);
    shr.addColorStop(0, config.accent + '18'); shr.addColorStop(1, 'transparent');
    ctx.beginPath(); ctx.ellipse(ccx, ccy + 188, 42 + s.ht * 14, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = shr; ctx.fill();

    ctx.save();
    ctx.transform(scX, skY, -skX, 1 + skY * 0.09, ccx + skX * 24, ccy);
    _drawBottle(ctx, config, t, s);
    ctx.restore();

    if (s.glow > 0.02) {
      const glR = 85 + s.glow * 55;
      const gl = ctx.createRadialGradient(ccx, ccy, 0, ccx, ccy, glR);
      gl.addColorStop(0, config.accent + Math.round(s.glow * 38).toString(16).padStart(2, '0'));
      gl.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.arc(ccx, ccy, glR, 0, Math.PI * 2); ctx.fillStyle = gl; ctx.fill();
    }
    ctx.restore();
  }

  function _drawBottle(ctx, cfg, t, s) {
    const col = cfg.bottleColor, acc = cfg.accent;
    if (cfg.type === 'dropper') {
      const bw = 52, bh = 144;
      const bb = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
      bb.addColorStop(0, col + 'AA'); bb.addColorStop(0.22, 'rgba(255,248,220,.3)');
      bb.addColorStop(0.65, col + 'EE'); bb.addColorStop(1, col + '66');
      ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 6); ctx.fillStyle = bb; ctx.fill();
      ctx.strokeStyle = acc + '30'; ctx.lineWidth = 0.5; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-bw / 2 + 3, -bh / 2 + bh * 0.32, bw - 6, bh * 0.4, 3); ctx.fillStyle = acc + '22'; ctx.fill();
      const sh = ctx.createLinearGradient(-bw / 2, -bh / 2, -bw / 2 + 14, bh / 2);
      sh.addColorStop(0, 'rgba(255,248,220,.4)'); sh.addColorStop(0.45, acc + '44'); sh.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.roundRect(-bw / 2 + 4, -bh / 2 + 9, 10, bh - 20, 3); ctx.fillStyle = sh; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.roundRect(-bw / 2 + 3, -bh / 2 + bh * 0.29, bw - 6, 1.5, 1); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-14, -bh / 2 - 33, 28, 35, 3); ctx.fillStyle = col + 'CC'; ctx.fill();
      ctx.beginPath(); ctx.roundRect(-18, -bh / 2 - 65, 36, 34, 5); ctx.fillStyle = col; ctx.fill();
      ctx.fillStyle = 'rgba(255,248,220,.2)'; ctx.beginPath(); ctx.roundRect(-18 + 5, -bh / 2 - 65 + 8, 8, 16, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,248,220,.1)'; ctx.beginPath(); ctx.roundRect(-bw / 2 + 9, -11, bw - 18, 28, 2); ctx.fill();
      ctx.font = 'bold 7.5px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.88)'; ctx.textAlign = 'center'; ctx.fillText('MINIMALIST', 0, -1);
      ctx.font = '5.5px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.55)'; ctx.fillText(cfg.shortLabel, 0, 11);
    } else if (cfg.type === 'jar') {
      const jw = 104, jh = 56;
      const jb = ctx.createLinearGradient(-jw / 2, 0, jw / 2, 0);
      jb.addColorStop(0, col + '88'); jb.addColorStop(0.25, 'rgba(255,248,220,.22)'); jb.addColorStop(1, col + '55');
      ctx.beginPath(); ctx.roundRect(-jw / 2, -jh / 2, jw, jh, 8); ctx.fillStyle = jb; ctx.fill();
      ctx.strokeStyle = acc + '28'; ctx.lineWidth = 0.5; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-jw / 2 + 3, 4, jw - 6, jh / 2 - 8, 5); ctx.fillStyle = acc + '1A'; ctx.fill();
      const jsh = ctx.createLinearGradient(-jw / 2, -jh / 2, -jw / 2 + 14, jh / 2);
      jsh.addColorStop(0, 'rgba(255,248,220,.42)'); jsh.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.roundRect(-jw / 2 + 5, -jh / 2 + 5, 11, jh - 10, 3); ctx.fillStyle = jsh; ctx.fill();
      const lid = ctx.createLinearGradient(-jw / 2, -jh / 2 - 18, jw / 2, -jh / 2 - 4);
      lid.addColorStop(0, col + 'EE'); lid.addColorStop(0.5, 'rgba(255,248,220,.18)'); lid.addColorStop(1, col + 'CC');
      ctx.beginPath(); ctx.roundRect(-jw / 2 - 2, -jh / 2 - 19, jw + 4, 21, 6); ctx.fillStyle = lid; ctx.fill();
      ctx.font = 'bold 9px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.88)'; ctx.textAlign = 'center'; ctx.fillText('MINIMALIST', 0, -3);
      ctx.font = '6.5px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.55)'; ctx.fillText(cfg.shortLabel, 0, 10);
    } else if (cfg.type === 'spray') {
      const sw = 44, sh2 = 132;
      const sb = ctx.createLinearGradient(-sw / 2, 0, sw / 2, 0);
      sb.addColorStop(0, col + 'AA'); sb.addColorStop(0.28, 'rgba(255,248,220,.28)'); sb.addColorStop(1, col + '77');
      ctx.beginPath(); ctx.roundRect(-sw / 2, -sh2 / 2, sw, sh2, sw / 2); ctx.fillStyle = sb; ctx.fill();
      ctx.strokeStyle = acc + '28'; ctx.lineWidth = 0.5; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-sw / 2 + 3, sh2 * 0.05, sw - 6, sh2 * 0.42, sw / 2 - 4); ctx.fillStyle = acc + '18'; ctx.fill();
      const ssp = ctx.createLinearGradient(-sw / 2, -sh2 / 2, -sw / 2 + 12, sh2 / 2);
      ssp.addColorStop(0, 'rgba(255,248,220,.44)'); ssp.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.roundRect(-sw / 2 + 4, -sh2 / 2 + 9, 10, sh2 - 20, 4); ctx.fillStyle = ssp; ctx.fill();
      ctx.beginPath(); ctx.roundRect(-18, -sh2 / 2 - 25, 36, 27, 4); ctx.fillStyle = col; ctx.fill();
      ctx.beginPath(); ctx.roundRect(-2, -sh2 / 2 - 41, 14, 18, 3); ctx.fillStyle = col + 'CC'; ctx.fill();
      if (s.ht > 0.25) {
        for (let p = 0; p < 5; p++) {
          const alpha = (s.ht - 0.25) * 0.55;
          ctx.beginPath(); ctx.arc(-3 + p * 2.5 + Math.sin(p * 2 + t * 3) * 3, -sh2 / 2 - 43 - 8 - p * 7 - (t * 4) % 18, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(200,230,255,${alpha})`; ctx.fill();
        }
      }
      ctx.fillStyle = 'rgba(255,248,220,.1)'; ctx.beginPath(); ctx.roundRect(-sw / 2 + 7, -9, sw - 14, 24, 2); ctx.fill();
      ctx.font = 'bold 7px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.88)'; ctx.textAlign = 'center'; ctx.fillText('MINIMALIST', 0, -1);
      ctx.font = '5.5px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.55)'; ctx.fillText(cfg.shortLabel, 0, 10);
    } else if (cfg.type === 'tube') {
      const tw = 46, th2 = 84;
      const tb = ctx.createLinearGradient(-tw / 2, 0, tw / 2, 0);
      tb.addColorStop(0, col + '99'); tb.addColorStop(0.25, 'rgba(255,248,220,.28)');
      tb.addColorStop(0.7, col + 'CC'); tb.addColorStop(1, col + '55');
      ctx.beginPath(); ctx.roundRect(-tw / 2, -th2 / 2, tw, th2, tw / 2); ctx.fillStyle = tb; ctx.fill();
      ctx.strokeStyle = acc + '28'; ctx.lineWidth = 0.5; ctx.stroke();
      const tsh = ctx.createLinearGradient(-tw / 2, -th2 / 2, -tw / 2 + 12, th2 / 2);
      tsh.addColorStop(0, 'rgba(255,248,220,.4)'); tsh.addColorStop(1, 'transparent');
      ctx.beginPath(); ctx.roundRect(-tw / 2 + 4, -th2 / 2 + 7, 9, th2 - 16, 4); ctx.fillStyle = tsh; ctx.fill();
      ctx.beginPath(); ctx.roundRect(-tw / 2 - 2, -th2 / 2 - 14, tw + 4, 16, tw / 2); ctx.fillStyle = col + 'BB'; ctx.fill();
      ctx.font = 'bold 7px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.88)'; ctx.textAlign = 'center'; ctx.fillText('MINIMALIST', 0, -5);
      ctx.font = '5.5px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.55)'; ctx.fillText(cfg.shortLabel, 0, 7);
    } else if (cfg.type === 'set') {
      const positions = [[-50, -55], [0, -60], [50, -55], [-30, 5], [30, 5]];
      const colors    = [cfg.accent, '#5A8A5A', '#5A8AAE', '#C87A30', cfg.accent];
      positions.forEach(([ox, oy], i) => {
        const w = 30, h = i < 3 ? 78 : 70;
        ctx.save(); ctx.translate(ox, oy);
        const bc = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
        bc.addColorStop(0, colors[i] + '99'); bc.addColorStop(0.3, 'rgba(255,248,220,.18)'); bc.addColorStop(1, colors[i] + '66');
        ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 3); ctx.fillStyle = bc; ctx.fill();
        ctx.fillStyle = 'rgba(255,248,220,.14)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 3, -h / 2 + 4, 5, h - 9, 2); ctx.fill();
        ctx.beginPath(); ctx.roundRect(-w / 2 - 1, -h / 2 - 12, w + 2, 13, 2); ctx.fillStyle = colors[i] + 'CC'; ctx.fill();
        ctx.restore();
      });
      ctx.font = 'bold 8px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.7)'; ctx.textAlign = 'center'; ctx.fillText('THE RITUAL', 0, 120);
      ctx.font = '6px DM Sans'; ctx.fillStyle = 'rgba(255,248,220,.38)'; ctx.fillText('Complete Kit · 5 Products', 0, 134);
    }
  }

  function startLoop(products) {
    function loop() {
      products.forEach(p => draw(p.id, p, globalTime));
      globalTime += 0.014;
      requestAnimationFrame(loop);
    }
    loop();
  }

  return { init, draw, startLoop };
})();

/* ── FACE / SKIN PORTRAIT DRAWING ── */
function drawSkinPortrait(canvasId, cfg, W, H) {
  const cv = document.getElementById(canvasId);
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, cfg.bg0 || '#F0E8DC'); bg.addColorStop(1, cfg.bg1 || '#D8C8B0');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 4; i++) {
    const gx = W * (0.12 + i * 0.25), gy = H * (0.2 + i * 0.18);
    const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 110);
    gr.addColorStop(0, `rgba(255,255,255,${0.06 - i * 0.01})`); gr.addColorStop(1, 'transparent');
    ctx.beginPath(); ctx.arc(gx, gy, 110, 0, Math.PI * 2); ctx.fillStyle = gr; ctx.fill();
  }

  const fx = W * 0.62, fy = H * 0.52;
  const fc = ctx.createRadialGradient(fx - 28, fy - 36, 0, fx, fy, 118);
  fc.addColorStop(0, cfg.skinHi); fc.addColorStop(0.5, cfg.skin); fc.addColorStop(1, cfg.skinSh);
  ctx.beginPath(); ctx.ellipse(fx, fy, 88, 108, -0.04, 0, Math.PI * 2); ctx.fillStyle = fc; ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx, fy + 108, 56, 50, 0, 0, Math.PI); ctx.fillStyle = cfg.skin; ctx.fill();

  const hg = ctx.createLinearGradient(fx - 90, fy - 118, fx + 90, fy - 85);
  hg.addColorStop(0, cfg.hair); hg.addColorStop(1, cfg.hair + 'BB');
  ctx.beginPath(); ctx.ellipse(fx, fy - 66, 92, 55, 0, Math.PI, Math.PI * 2); ctx.fillStyle = hg; ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + 84, fy + 16, 20, 68, 0.18, 0, Math.PI * 2); ctx.fillStyle = cfg.hair + '88'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx - 84, fy + 6, 18, 62, -0.18, 0, Math.PI * 2); ctx.fillStyle = cfg.hair + '88'; ctx.fill();

  ctx.fillStyle = '#1A1208';
  ctx.beginPath(); ctx.ellipse(fx - 30, fy - 22, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(fx + 30, fy - 22, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  ctx.beginPath(); ctx.arc(fx - 26, fy - 25, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(fx + 34, fy - 25, 2.2, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = cfg.hair; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 44, fy - 37); ctx.quadraticCurveTo(fx - 28, fy - 44, fx - 14, fy - 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 14, fy - 38); ctx.quadraticCurveTo(fx + 28, fy - 44, fx + 44, fy - 37); ctx.stroke();

  const lip = ctx.createLinearGradient(fx - 20, fy + 44, fx + 20, fy + 58);
  lip.addColorStop(0, '#C07060'); lip.addColorStop(1, '#A05848');
  ctx.beginPath(); ctx.moveTo(fx - 20, fy + 48); ctx.quadraticCurveTo(fx, fy + 42, fx + 20, fy + 48);
  ctx.quadraticCurveTo(fx, fy + 62, fx - 20, fy + 48); ctx.fillStyle = lip; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath();
  ctx.moveTo(fx - 12, fy + 46); ctx.quadraticCurveTo(fx, fy + 42, fx + 12, fy + 46);
  ctx.quadraticCurveTo(fx, fy + 49, fx - 12, fy + 46); ctx.fill();

  const ns = ctx.createRadialGradient(fx, fy + 18, 0, fx, fy + 20, 14);
  ns.addColorStop(0, 'rgba(0,0,0,.07)'); ns.addColorStop(1, 'transparent');
  ctx.beginPath(); ctx.ellipse(fx, fy + 20, 7, 9, 0, 0, Math.PI * 2); ctx.fillStyle = ns; ctx.fill();

  // Concern-specific overlays
  if (cfg.concern === 'acne') {
    for (let i = 0; i < 7; i++) {
      const px = fx - 55 + (i * 17) % 110, py = fy - 45 + (i * 13) % 90;
      ctx.beginPath(); ctx.arc(px, py, 3 + (i % 3) * 2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(200,70,70,.44)'; ctx.fill();
      ctx.beginPath(); ctx.arc(px - 1, py - 1, 1.4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(250,150,150,.6)'; ctx.fill();
    }
  } else if (cfg.concern === 'pigmentation') {
    for (let i = 0; i < 9; i++) {
      const px = fx - 65 + (i * 16) % 130, py = fy - 55 + (i * 12) % 110;
      ctx.beginPath(); ctx.arc(px, py, 5 + (i % 4) * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(130,95,55,${0.18 + (i % 3) * 0.06})`; ctx.fill();
    }
  } else if (cfg.concern === 'dryness') {
    for (let i = 0; i < 12; i++) {
      ctx.strokeStyle = `rgba(200,175,145,${0.12 + (i % 4) * 0.04})`; ctx.lineWidth = 0.55;
      ctx.beginPath(); ctx.moveTo(fx - 70 + (i * 12) % 140, fy - 60 + (i * 9) % 120);
      ctx.lineTo(fx - 55 + (i * 11) % 110, fy - 45 + (i * 8) % 95); ctx.stroke();
    }
  } else if (cfg.concern === 'aging') {
    ctx.strokeStyle = 'rgba(140,110,82,.2)'; ctx.lineWidth = 0.75;
    [[fx - 42, fy - 14, fx - 18, fy - 12], [fx + 18, fy - 14, fx + 42, fy - 12],
     [fx - 32, fy + 26, fx + 32, fy + 30], [fx - 52, fy + 4, fx - 24, fy + 6], [fx + 24, fy + 4, fx + 52, fy + 6]]
    .forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 + 4, x2, y2); ctx.stroke(); });
  } else if (cfg.concern === 'sensitivity') {
    const rg = ctx.createRadialGradient(fx, fy, 30, fx, fy, 90);
    rg.addColorStop(0, 'rgba(220,100,100,.22)'); rg.addColorStop(1, 'rgba(220,100,100,0)');
    ctx.beginPath(); ctx.ellipse(fx, fy, 88, 108, 0, 0, Math.PI * 2); ctx.fillStyle = rg; ctx.fill();
  }

  const nk = ctx.createLinearGradient(fx - 24, fy + 128, fx + 24, fy + 128);
  nk.addColorStop(0, cfg.skinSh); nk.addColorStop(0.5, cfg.skin); nk.addColorStop(1, cfg.skinSh);
  ctx.beginPath(); ctx.moveTo(fx - 20, fy + 108); ctx.lineTo(fx - 28, fy + H);
  ctx.lineTo(fx + 28, fy + H); ctx.lineTo(fx + 20, fy + 108); ctx.fillStyle = nk; ctx.fill();
}

/* ── BEFORE/AFTER SLIDER ── */
function initBeforeAfter(idx, config) {
  const slider  = document.getElementById('ba-slider-' + idx);
  const line    = document.getElementById('ba-line-' + idx);
  const canvas  = document.getElementById('ba-canvas-' + idx);
  if (!slider || !line || !canvas) return;

  let pct = 50, dragging = false;
  drawBACanvas(canvas, config, pct);

  slider.addEventListener('mousedown', () => dragging = true);
  slider.addEventListener('touchstart', () => dragging = true, { passive: true });
  window.addEventListener('mouseup',   () => dragging = false);
  window.addEventListener('touchend',  () => dragging = false);

  function move(clientX) {
    if (!dragging) return;
    const r = slider.getBoundingClientRect();
    pct = Math.max(2, Math.min(98, ((clientX - r.left) / r.width) * 100));
    line.style.left = pct + '%';
    drawBACanvas(canvas, config, pct);
  }
  window.addEventListener('mousemove', e => move(e.clientX));
  window.addEventListener('touchmove', e => move(e.touches[0].clientX), { passive: true });
}

function drawBACanvas(canvas, cfg, splitPct) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const splitX = (splitPct / 100) * W;

  [0, 1].forEach(side => {
    ctx.save();
    if (side === 0) { ctx.beginPath(); ctx.rect(0, 0, splitX, H); ctx.clip(); }
    else             { ctx.beginPath(); ctx.rect(splitX, 0, W, H); ctx.clip(); }

    const bgC = side === 0 ? cfg.bgBefore : cfg.bgAfter;
    const skinC = side === 0 ? cfg.skinBefore : cfg.skinAfter;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, bgC[0]); bg.addColorStop(1, bgC[1]);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const fx = W / 2, fy = H * 0.54;
    const fc = ctx.createRadialGradient(fx - 18, fy - 28, 0, fx, fy, 90);
    fc.addColorStop(0, skinC[0]); fc.addColorStop(0.55, skinC[1]); fc.addColorStop(1, skinC[2]);
    ctx.beginPath(); ctx.ellipse(fx, fy, 68, 85, 0, 0, Math.PI * 2); ctx.fillStyle = fc; ctx.fill();
    ctx.beginPath(); ctx.ellipse(fx, fy + 85, 46, 40, 0, 0, Math.PI); ctx.fillStyle = skinC[1]; ctx.fill();

    ctx.fillStyle = cfg.hair;
    ctx.beginPath(); ctx.ellipse(fx, fy - 52, 72, 44, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1A1208';
    ctx.beginPath(); ctx.ellipse(fx - 24, fy - 18, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(fx + 24, fy - 18, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.42)'; ctx.beginPath(); ctx.arc(fx - 20, fy - 21, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fx + 28, fy - 21, 2, 0, Math.PI * 2); ctx.fill();

    if (side === 0 && cfg.concern === 'acne') {
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(fx - 40 + i * 18, fy - 25 + (i % 3) * 22, 3 + (i % 2) * 2, 0, Math.PI * 2); ctx.fillStyle = 'rgba(200,65,65,.42)'; ctx.fill(); }
    } else if (side === 0 && cfg.concern === 'pigmentation') {
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(fx - 48 + i * 16, fy - 38 + (i % 3) * 25, 5 + (i % 3) * 4, 0, Math.PI * 2); ctx.fillStyle = `rgba(128,88,48,.22)`; ctx.fill(); }
    } else if (side === 0 && cfg.concern === 'aging') {
      ctx.strokeStyle = 'rgba(130,100,72,.2)'; ctx.lineWidth = 0.65;
      [[fx - 38, fy - 12, fx - 15, fy - 10], [fx + 15, fy - 12, fx + 38, fy - 10], [fx - 30, fy + 20, fx + 30, fy + 24]].forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
    }

    const label = side === 0 ? 'Before' : 'After';
    const lx = side === 0 ? 10 : W - 58;
    ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillRect(lx, 10, 48, 20);
    ctx.font = 'bold 10px DM Sans'; ctx.fillStyle = '#1A1408'; ctx.textAlign = 'center';
    ctx.fillText(label, lx + 24, 23);
    ctx.restore();
  });

  ctx.beginPath(); ctx.moveTo(splitX, 0); ctx.lineTo(splitX, H);
  ctx.strokeStyle = 'rgba(255,255,255,.88)'; ctx.lineWidth = 2; ctx.stroke();
}

/* ── QUIZ ENGINE ── */
const QuizEngine = (() => {
  let step = 0;
  const answers = {};

  const RECS = {
    acne:         [{ name: 'Niacinamide 10%',       ing: 'Niacinamide · Zinc · Matmarine', price: '₹569', orig: '₹599' }, { name: 'Salicylic Acid 2%', ing: 'BHA · Oligopeptide-10 · EGCG', price: '₹494', orig: '₹549' }],
    pigmentation: [{ name: 'Alpha Arbutin 2%',      ing: 'Alpha Arbutin · Butylresorcinol',price: '₹494', orig: '₹549' }, { name: 'Vitamin C+E+F 16%', ing: 'L-Ascorbic Acid · Vit E · Ferulic', price: '₹539', orig: '₹599' }],
    aging:        [{ name: 'Retinol 0.3%',           ing: 'Retinol · Squalane · Vitamin E', price: '₹569', orig: '₹599' }, { name: 'Vitamin C 10%',    ing: 'L-Ascorbic Acid · HA',          price: '₹269', orig: '₹299' }],
    dullness:     [{ name: 'Vitamin C+E+F 16%',     ing: 'L-Ascorbic Acid · Vit E · Ferulic', price: '₹539', orig: '₹599' }, { name: 'SPF 50 Sunscreen', ing: 'Zinc Oxide · Avobenzone',     price: '₹359', orig: '₹399' }],
    dryness:      [{ name: 'Hyaluronic + PGA 2%',   ing: 'HA · Polyglutamic Acid',          price: '₹359', orig: '₹399' }, { name: 'Vitamin B5 10%',   ing: 'Panthenol · Niacinamide',       price: '₹314', orig: '₹349' }],
    pores:        [{ name: 'Niacinamide 10%',        ing: 'Niacinamide · Zinc · Matmarine', price: '₹569', orig: '₹599' }, { name: 'PHA 3% Toner',    ing: 'PHA · Hyaluronic Acid',          price: '₹379', orig: '₹399' }],
  };

  function updateProgress() {
    document.querySelectorAll('.quiz-prog-dot').forEach((d, i) => {
      d.className = 'quiz-prog-dot' + (i < step ? ' done' : i === step ? ' current' : '');
    });
  }

  function next() {
    if (step < 3) {
      step++;
      document.querySelectorAll('.quiz-step').forEach((s, i) => s.classList.toggle('active', i === step));
      updateProgress();
    }
  }

  function prev() {
    if (step > 0) {
      step--;
      document.querySelectorAll('.quiz-step').forEach((s, i) => s.classList.toggle('active', i === step));
      updateProgress();
    }
  }

  function showResult() {
    const concern = answers.q0 || 'acne';
    const recs = RECS[concern] || RECS.acne;
    const grid = document.getElementById('quiz-result-grid');
    if (grid) {
      grid.innerHTML = recs.map(p => `
        <div class="result-card">
          <div class="result-badge">Recommended</div>
          <div class="result-name">${p.name}</div>
          <div class="result-ing">${p.ing}</div>
          <div class="result-price">${p.price}<span class="result-orig">${p.orig}</span></div>
          <button class="result-add add-to-cart" data-name="${p.name}" data-price="${p.price}">Add to Cart</button>
        </div>`).join('');
    }
    document.querySelectorAll('.quiz-step').forEach(s => s.classList.remove('active'));
    const res = document.getElementById('quiz-result');
    if (res) res.classList.add('active');
    updateProgress();
  }

  function reset() {
    step = 0;
    Object.keys(answers).forEach(k => delete answers[k]);
    document.querySelectorAll('.quiz-step').forEach((s, i) => s.classList.toggle('active', i === 0));
    document.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
    const res = document.getElementById('quiz-result');
    if (res) res.classList.remove('active');
    updateProgress();
  }

  // Wire option clicks
  document.addEventListener('click', e => {
    const opt = e.target.closest('.quiz-option');
    if (!opt) return;
    const stepEl = opt.closest('.quiz-step');
    if (!stepEl) return;
    stepEl.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    answers['q' + step] = opt.dataset.value;
  });

  return { next, prev, showResult, reset };
})();

// Expose quiz functions globally for onclick attributes
window.quizNext   = () => QuizEngine.next();
window.quizPrev   = () => QuizEngine.prev();
window.quizResult = () => QuizEngine.showResult();
window.quizReset  = () => QuizEngine.reset();
