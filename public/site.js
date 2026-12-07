// vorbixstudios.com — boot intro, click-to-spin logo, and the "broken code"
// effect: as each block scrolls into view it glitches into place (CSS),
// headings type themselves in with garbled characters running ahead of the
// cursor, and body text decodes from scrambled symbols into the real words.
// As a block scrolls back out of view it breaks apart again: headings
// backspace into garble, text scrambles, boxes slice apart, bubbles pop.
//
// Loaded un-deferred in <head> (and kept as an external file so the
// Content-Security-Policy can stay strict: script-src 'self').
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  // Home page: play the boot intro. A full one on the first visit of a
  // session, a quicker one after that.
  const isHome = /^\/(index\.html)?$/.test(location.pathname);
  if (isHome && !reduce) {
    root.classList.add('boot');
    try {
      if (sessionStorage.getItem('vx-booted')) root.classList.add('quick');
      sessionStorage.setItem('vx-booted', '1');
    } catch { /* storage blocked: always the full intro */ }
  }

  const GLYPHS = '#%&@$*+=<>/\\|{}[]_-~^01';
  const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
  const FRAME = 45; // ms between garble refreshes, so it flickers rather than strobes
  const BUILD_AT = 0.35; // build a block once this much of it is on screen…
  const BREAK_AT = 0.18; // …and break it apart once less than this is (the gap stops flicker)

  // Run fn(t, fresh) every animation frame until it returns true, or until
  // alive() turns false (the block started building/breaking the other way).
  function loop(alive, fn) {
    return new Promise((done) => {
      const t0 = performance.now();
      let last = -1e9;
      const tick = (now) => {
        if (!alive()) return done(false);
        const fresh = now - last >= FRAME;
        if (fresh) last = now;
        if (fn(now - t0, fresh)) return done(true);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // ---- headings: type in / backspace out ----
  function typeIn(term, alive) {
    const span = term.querySelector('.typed');
    const full = span.dataset.text || '';
    const step = Math.max(22, Math.min(40, 900 / full.length));
    term.classList.remove('done');
    span.textContent = '';
    return loop(alive, (t, fresh) => {
      const k = Math.floor(t / step);
      if (k >= full.length) { span.textContent = full; term.classList.add('done'); return true; }
      if (fresh) {
        let broken = '';
        for (let i = k; i < Math.min(k + 3, full.length); i++) broken += full[i] === ' ' ? ' ' : glyph();
        span.textContent = full.slice(0, k) + broken;
      }
      return false;
    });
  }
  function typeOut(term, alive) {
    const span = term.querySelector('.typed');
    const start = span.textContent.length;
    const full = span.dataset.text || '';
    term.classList.remove('done');
    return loop(alive, (t, fresh) => {
      const k = start - Math.floor(t / 14);
      if (k <= 0) { span.textContent = ''; return true; }
      if (fresh) {
        const keep = Math.max(0, k - 4);
        let broken = '';
        for (let i = keep; i < k; i++) broken += full[i] === ' ' ? ' ' : glyph();
        span.textContent = full.slice(0, keep) + broken;
      }
      return false;
    });
  }

  // ---- body text: scramble in / out ----
  // Each text node's real text is remembered the first time we see it.
  const ORIG = new WeakMap();
  function textNodes(el) {
    const out = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!ORIG.has(n)) ORIG.set(n, n.nodeValue);
      if (ORIG.get(n).trim()) out.push(n);
    }
    return out;
  }
  function scramble(el, dir, delay, dur, alive) {
    const nodes = textNodes(el);
    const total = nodes.reduce((sum, n) => sum + ORIG.get(n).length, 0);
    if (!total) return;
    // When each character flips: in = roughly left to right, out = random order.
    const at = Array.from({ length: total }, (_, g) =>
      delay + (dir === 'in' ? (g / total) * dur * 0.6 + Math.random() * dur * 0.4 : Math.random() * dur));
    const paint = (t) => {
      let g = 0;
      for (const n of nodes) {
        const orig = ORIG.get(n);
        let s = '';
        for (let i = 0; i < orig.length; i++, g++) {
          const c = orig[i];
          const real = dir === 'in' ? t >= at[g] : t < at[g];
          s += c.trim() === '' || real ? c : glyph();
        }
        n.nodeValue = s;
      }
    };
    if (dir === 'in') {
      // Measure with the real text, then hold that height so the layout doesn't jump.
      nodes.forEach((n) => { n.nodeValue = ORIG.get(n); });
      el.style.minHeight = '';
      el.style.minHeight = el.offsetHeight + 'px';
      paint(0); // garbled before the next paint, so the real text never flashes
    }
    loop(alive, (t, fresh) => {
      if (t >= delay + dur) {
        if (dir === 'in') { nodes.forEach((n) => { n.nodeValue = ORIG.get(n); }); el.style.minHeight = ''; }
        else paint(Infinity);
        return true;
      }
      if (fresh) paint(t);
      return false;
    });
  }

  const DECODE = '.kick, .lead, .sub, .motto, .card h3, .card p, .card .go, .feature h3, .tags li, .code, .bubble';
  function decodeTargets(block) {
    const all = [...block.querySelectorAll(DECODE)];
    return all.filter((t) => !all.some((o) => o !== t && o.contains(t)));
  }
  function terms(block) {
    const list = [...block.querySelectorAll('.term')];
    if (block.matches('.term')) list.unshift(block);
    return list;
  }
  const indexIn = (t) => {
    const box = t.closest('.card, .bubble');
    return box ? Number(box.style.getPropertyValue('--i')) || 0 : 0;
  };

  // Each block carries a generation number; starting a build or a break bumps
  // it, which cancels whatever the block was doing before.
  function claim(block) {
    const gen = (block.vxGen || 0) + 1;
    block.vxGen = gen;
    return () => block.vxGen === gen;
  }

  // Build a block: show it, glitch its boxes in, type its heading, decode its text.
  function build(block) {
    const alive = claim(block);
    block.vxShown = true;
    block.classList.remove('out');
    block.classList.add('in');
    if (reduce) { terms(block).forEach((t) => t.classList.add('done')); return Promise.resolve(); }
    // Stagger cards, bubbles and buttons by their place in their row.
    block.querySelectorAll('.card, .bubble, .btns .btn').forEach((c) => {
      c.style.setProperty('--i', [...c.parentElement.children].indexOf(c));
    });
    decodeTargets(block).forEach((t) => {
      const kick = t.matches('.kick');
      scramble(t, 'in', kick ? 0 : 260 + indexIn(t) * 100, kick ? 450 : 750, alive);
    });
    return Promise.all(terms(block).map((t) => typeIn(t, alive)));
  }

  // Break a block apart as it leaves the screen; it rebuilds when it comes back.
  function breakDown(block) {
    const alive = claim(block);
    block.vxShown = false;
    block.classList.remove('in');
    block.classList.add('out');
    decodeTargets(block).forEach((t) => scramble(t, 'out', indexIn(t) * 50, 380, alive));
    terms(block).forEach((t) => typeOut(t, alive));
    setTimeout(() => { if (alive()) block.classList.remove('out'); }, 700);
  }

  // How much of a block is on screen: 1 when it's fully visible, or when it
  // fills the whole screen (tall blocks can never be fully visible).
  function visible(e) {
    if (!e.isIntersecting) return 0;
    const vh = e.rootBounds ? e.rootBounds.height : window.innerHeight;
    return e.intersectionRect.height / Math.max(1, Math.min(e.boundingClientRect.height, vh));
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Note every block's real text now, while it's still clean.
    document.querySelectorAll(DECODE).forEach(textNodes);
    // Blank the headings; they type in when they come into view.
    if (!reduce) document.querySelectorAll('.term .typed').forEach((s) => { s.textContent = ''; });

    const hero = document.querySelector('.hero');
    const blocks = [...document.querySelectorAll('.rv')].filter((el) => !hero || !hero.contains(el));

    let watch = (el) => build(el);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          const el = e.target;
          const v = visible(e);
          if (!el.vxShown && v >= BUILD_AT) {
            build(el);
            if (reduce) io.unobserve(el); // no breaking apart for reduced motion: build once
          } else if (el.vxShown && v < BREAK_AT && !reduce) {
            breakDown(el);
          }
        });
      }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
      watch = (el) => io.observe(el);
    }
    blocks.forEach(watch);

    if (!hero) return;
    const wrap = hero.querySelector('.logo-wrap');
    const btn = hero.querySelector('.logo-btn');

    // After the logo boots: drop the nav in, type the hero line, then glitch the
    // buttons in. From then on the hero line and buttons break/rebuild like the rest.
    let started = false;
    const startHero = async () => {
      if (started) return;
      started = true;
      root.classList.remove('boot', 'quick');
      const items = [...hero.querySelectorAll('.rv')];
      const [line, ...rest] = items;
      if (line) await build(line);
      rest.forEach(build);
      items.forEach(watch);
    };
    if (root.classList.contains('boot')) {
      btn.addEventListener('animationend', (e) => { if (e.animationName === 'boot') startHero(); });
      setTimeout(startHero, root.classList.contains('quick') ? 1700 : 2700); // safety net
    } else {
      startHero();
    }

    // Click the logo (once it has booted) to spin it again.
    btn.addEventListener('click', () => {
      if (reduce || root.classList.contains('boot') || wrap.classList.contains('spin')) return;
      wrap.classList.add('spin');
    });
    btn.addEventListener('animationend', (e) => { if (e.animationName === 'spin') wrap.classList.remove('spin'); });
  });
})();
