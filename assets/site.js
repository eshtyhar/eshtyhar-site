/* Eshtyhar v3: menu, reveals, count-ups, ROAS calculator, pinned steps, forms. No library. */
(function () {
  'use strict';
  window.eshReady = true;
  var d = document;
  var root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || d).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  /* ── step screens shipped as <template>s (topic pages): build only the set this screen size shows,
     the other set the first time the window crosses 1100 px ── */
  var wideMq = window.matchMedia('(min-width: 1100px)');
  function inflate(which) {
    var made = [];
    $$('template[data-for="' + which + '"]').forEach(function (t) {
      var frag = t.content.cloneNode(true);
      made = made.concat(Array.prototype.slice.call(frag.children));
      t.parentNode.replaceChild(frag, t);
    });
    return made;
  }
  inflate(wideMq.matches ? 'wide' : 'narrow');
  if (d.querySelector('template[data-for]') && wideMq.addEventListener) {
    wideMq.addEventListener('change', function () {
      inflate(wideMq.matches ? 'wide' : 'narrow').forEach(function (el) { el.classList.add('in'); });
    });
  }
  var MARKET_CUR = { eu: '€', usa: '$', uk: '£', ca: 'CA$' };
  var MARKET_LABEL = { eu: 'Europe', usa: 'USA', uk: 'UK', ca: 'Canada' };

  /* ── count-up: keeps the prefix, suffix and decimals of the number ── */
  function parseNum(text) {
    var m = String(text).match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/);
    if (!m) return null;
    var dec = (m[2].split('.')[1] || '').length;
    return { pre: m[1], val: parseFloat(m[2].replace(/,/g, '')), dec: dec, post: m[3], comma: m[2].indexOf(',') > -1 };
  }
  function fmt(n, p) {
    var s = n.toFixed(p.dec);
    if (p.comma) { var parts = s.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); s = parts.join('.'); }
    return p.pre + s + p.post;
  }
  function countUp(el, ms) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var p = parseNum(el.textContent);
    if (!p || reduce) return;
    var t0 = null;
    var dur = ms || 900;
    el.style.fontVariantNumeric = 'tabular-nums';
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(p.val * e, p);
      if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(p.val, p);
    }
    el.textContent = fmt(0, p);
    requestAnimationFrame(step);
  }
  function countIn(el) { $$('[data-cu]', el).forEach(function (n) { countUp(n); }); }

  /* ── reveals ── */
  var watch = '.rv,.rv-r,.draw,.bars-wrap,.eq,.pair,[data-glow],.reveal-cu';
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        if (el.classList.contains('draw') || el.classList.contains('reveal-cu')) countIn(el);
        if (el.classList.contains('pair')) setTimeout(function () { el.classList.add('flip'); }, 500);
        if (el.hasAttribute('data-glow')) el.classList.add('glowpulse');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$(watch).forEach(function (el) { if (!el.closest('.hero')) io.observe(el); });
  } else {
    $$(watch).forEach(function (el) { el.classList.add('in'); });
  }

  /* ── hero: words rise, screens slide up in layers, numbers count ── */
  window.addEventListener('load', function () { root.classList.add('loaded'); });
  $$('.hero').forEach(function (h) {
    requestAnimationFrame(function () {
      h.classList.add('in');
      $$('.stack,.ex-note', h).forEach(function (s) { s.classList.add('in'); });
      setTimeout(function () { $$('.stack', h).forEach(countIn); }, 650);
    });
  });
  // While the hero scrolls away the stack drifts up 40 px and the front screen grows to 1.04.
  var heroStack = $('.hero .stack.dk');
  if (heroStack && !reduce) {
    var front = $('.s3', heroStack) || $('.s1', heroStack);
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var p = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
        heroStack.style.transform = 'translateY(' + (-40 * p) + 'px)';
        if (front) front.style.scale = String(1 + 0.04 * p);
        ticking = false;
      });
    }, { passive: true });
  }

  /* ── header: mega menu + phone menu ── */
  var mega = $('#mega');
  var megaBtns = $$('[data-mega]');
  function closeMega() {
    if (!mega || mega.hidden) return;
    mega.classList.remove('open');
    megaBtns.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    setTimeout(function () { if (!mega.classList.contains('open')) mega.hidden = true; }, 180);
  }
  megaBtns.forEach(function (b) {
    b.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var open = b.getAttribute('aria-expanded') === 'true';
      megaBtns.forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
      if (open) { closeMega(); return; }
      b.setAttribute('aria-expanded', 'true');
      mega.hidden = false;
      requestAnimationFrame(function () { mega.classList.add('open'); });
    });
  });
  d.addEventListener('click', function (e) { if (mega && !mega.hidden && !mega.contains(e.target)) closeMega(); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (mega && !mega.hidden) { var b = $('[data-mega][aria-expanded="true"]'); closeMega(); if (b) b.focus(); }
    if (burger && burger.getAttribute('aria-expanded') === 'true') toggleMenu(false);
  });
  var burger = $('.burger');
  var mmenu = $('#mmenu');
  function toggleMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mmenu.hidden = !open;
    d.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && mmenu) burger.addEventListener('click', function () { toggleMenu(burger.getAttribute('aria-expanded') !== 'true'); });

  /* ── action bar: shows with the hero, hides at the footer; phone pill hides at the footer ── */
  var bars = $$('[data-abar]');
  var hero = $('.hero');
  var foot = $('.foot');
  var heroIn = true;
  var footIn = false;
  var ticks = $('.ticks');
  function paintBars() {
    bars.forEach(function (b) {
      var phone = b.classList.contains('abar-phone');
      b.classList.toggle('show', !footIn && (phone ? (!heroIn || !hero) : (heroIn || !hero)));
    });
    if (ticks) ticks.classList.toggle('show', !heroIn && !footIn);
  }
  if (bars.length && 'IntersectionObserver' in window) {
    setTimeout(function () {
      paintBars();
      var bo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.target === hero) heroIn = e.isIntersecting; else footIn = e.isIntersecting; });
        paintBars();
      }, { threshold: 0, rootMargin: '-25% 0px -40% 0px' });
      if (hero) bo.observe(hero);
      if (foot) bo.observe(foot);
    }, 400);
  }

  /* ── chapter rail (home) ── */
  var chapters = $$('[data-ch]');
  if (chapters.length && 'IntersectionObserver' in window) {
    var railLinks = $$('.rail-panel a');
    var tickLinks = $$('.ticks .tk a');
    var tickLabel = $('.ticks p');
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = chapters.indexOf(e.target);
        railLinks.forEach(function (a, k) { a.classList.toggle('on', k === i); });
        tickLinks.forEach(function (a, k) { a.classList.toggle('on', k === i); a.classList.toggle('done', k < i); });
        if (tickLabel) tickLabel.innerHTML = '<span>' + String(i + 1).padStart(2, '0') + '</span>' + e.target.getAttribute('data-ch');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    chapters.forEach(function (c) { co.observe(c); });
  }

  /* ── market from the address (#m-uk, #b2b-ca) sets the currency ── */
  var hashMarket = (location.hash.match(/-(eu|usa|uk|ca)$/) || [])[1];
  if (hashMarket) {
    $$('select[data-market]').forEach(function (s) { s.value = MARKET_LABEL[hashMarket]; });
    if (/^#b2b-/.test(location.hash)) { var b2b = d.getElementById('b2b'); if (b2b) setTimeout(function () { b2b.scrollIntoView(); }, 50); }
  }

  /* ── ROAS calculator ── */
  $$('[data-calc]').forEach(function (calc) {
    var cur = calc.getAttribute('data-cur') || '$';
    if (hashMarket) cur = MARKET_CUR[hashMarket];
    var q = function (n) { return $('[name="' + n + '"]', calc); };
    var outs = {};
    $$('[data-out]', calc).forEach(function (o) { outs[o.getAttribute('data-out')] = o; });
    var steps = 3;
    var shown = {};
    function money(v, dec) {
      var s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
      return (v < 0 ? '-' : '') + cur + s;
    }
    function tween(key, el, to, fmtFn) {
      var from = shown[key] == null ? to : shown[key];
      shown[key] = to;
      if (reduce || from === to) { el.textContent = fmtFn(to); return; }
      var t0 = null;
      function f(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 150); el.textContent = fmtFn(from + (to - from) * k); if (k < 1) requestAnimationFrame(f); }
      requestAnimationFrame(f);
    }
    function num(n, min) { var v = parseFloat(String(q(n).value).replace(/,/g, '')); return isFinite(v) && v > (min || 0) ? v : null; }
    function run() {
      var aov = num('aov'); var margin = num('margin'); var spend = num('spend'); var cpp = num('cpp');
      var rise = (num('rise', -1) || 0) / 100;
      $$('.cs', calc).forEach(function (s) { s.textContent = cur; });
      $$('.box input', calc).forEach(function (i) { i.style.width = Math.max(2, String(i.value).length) + 0.6 + 'ch'; });
      if (!aov || !margin || !spend || !cpp) return;
      var m = Math.min(margin, 100) / 100;
      var roas = aov / cpp;
      var be = 1 / m;
      var profit = (spend / cpp) * aov * m - spend;
      tween('roas', outs.roas, roas, function (v) { return v.toFixed(2) + 'x'; });
      tween('be', outs.be, be, function (v) { return v.toFixed(2) + 'x'; });
      tween('profit', outs.profit, profit, function (v) { return money(Math.round(v)); });
      tween('maxcpp', outs.maxcpp, aov * m, function (v) { return money(v, 2); });
      outs.profit.parentNode.className = profit >= 0 ? 'g' : 'p';
      var g = $('.gauge-bar', calc);
      g.style.setProperty('--be', Math.min(100, (be / 6) * 100) + '%');
      g.style.setProperty('--you', Math.min(100, (roas / 6) * 100) + '%');
      outs.beLab.textContent = 'Break-even ' + be.toFixed(2) + '×';
      outs.youLab.textContent = 'You ' + roas.toFixed(2) + '×';
      // scaling: three budget levels up to the chosen step; cost per purchase rises per level
      var mults = [1, (1 + steps) / 2, steps];
      var rows = mults.map(function (k, i) {
        var s = spend * k; var c = cpp * (1 + rise * i);
        return { k: k, s: s, c: c, r: aov / c, p: (s / c) * aov * m - s, same: (s / cpp) * aov * m - s };
      });
      var top = Math.max.apply(null, rows.map(function (r) { return Math.max(r.p, r.same, 1); }));
      $$('.scl-col', calc).forEach(function (col, i) {
        var r = rows[i];
        var dash = $('.d', col); var solid = $('.s', col);
        dash.style.height = Math.max(4, (Math.max(r.same, 0) / top) * 170) + 'px';
        $('b', dash).textContent = money(Math.round(r.same));
        solid.style.height = Math.max(4, (Math.max(r.p, 0) / top) * 170) + 'px';
        solid.classList.toggle('neg', r.p <= 0.5);
        $('b', solid).textContent = money(Math.round(Math.abs(r.p) < 0.5 ? 0 : r.p));
        $('p', col).textContent = (r.k % 1 ? r.k.toFixed(2).replace(/0$/, '') : r.k) + '× · ' + money(Math.round(r.s));
        $('small', col).textContent = 'ROAS ' + r.r.toFixed(2) + '× · CPP ' + money(r.c, r.c % 1 ? 2 : 0);
      });
    }
    $$('input', calc).forEach(function (inp) {
      inp.addEventListener('input', function () {
        var pair = inp.getAttribute('data-pair');
        if (pair) { var other = $('[data-pair="' + pair + '"]:not([type="' + inp.type + '"])', calc); if (other) other.value = inp.value; }
        run();
      });
    });
    $$('[data-cur-btn]', calc).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-cur-btn') === cur));
      b.addEventListener('click', function () {
        cur = b.getAttribute('data-cur-btn');
        $$('[data-cur-btn]', calc).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        run();
      });
    });
    $$('[data-steps]', calc).forEach(function (b) {
      b.addEventListener('click', function () {
        steps = parseFloat(b.getAttribute('data-steps'));
        $$('[data-steps]', calc).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        run();
      });
    });
    run();
  });

  /* ── test to scale: pinned on desktop, steps follow the scroll ── */
  $$('[data-scale]').forEach(function (sec) {
    var items = $$('.scale-steps li', sec);
    var scr = $$('.screens .win', sec);
    var screensNow = function () { if (!scr.length) scr = $$('.screens .win', sec); return scr; };
    var ctr = $('.ctr strong', sec);
    var cap = $('.ctr .cap', sec);
    var lab = $('.ctr .label', sec);
    var blocks = $$('.budget .blocks i', sec);
    var bp = $('.budget .bp', sec);
    var prog = $('.scale-steps .prog', sec);
    var cur = -1;
    function setStep(i) {
      if (i === cur) return;
      var prev = cur;
      cur = i;
      var li = items[i];
      items.forEach(function (x, k) { x.classList.toggle('on', k === i); x.classList.toggle('done', k < i); });
      screensNow().forEach(function (w, k) { w.classList.toggle('on', k === i); });
      if (scr[i] && !scr[i].dataset.counted) { scr[i].dataset.counted = '1'; $$('[data-cu]', scr[i]).forEach(function (n) { delete n.dataset.done; countUp(n, 700); }); }
      blocks.forEach(function (b, k) { b.classList.toggle('f', k <= i); });
      if (prog) prog.style.setProperty('--p', (i / Math.max(1, items.length - 1)) * 100 + '%');
      lab.textContent = 'ROAS · STEP ' + String(i + 1).padStart(2, '0') + ' · ' + li.getAttribute('data-name').toUpperCase();
      cap.textContent = li.getAttribute('data-cap');
      bp.textContent = li.getAttribute('data-budget');
      var to = li.getAttribute('data-roas');
      var toN = parseFloat(to);
      if (!isFinite(toN)) { ctr.className = 'word'; ctr.innerHTML = to; return; }
      ctr.className = '';
      var from = prev >= 0 ? parseFloat(items[prev].getAttribute('data-roas')) || 0 : 0;
      if (reduce) { ctr.innerHTML = toN.toFixed(1) + '<span class="x">x</span>'; return; }
      var t0 = null;
      (function f(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 500); var e = 1 - Math.pow(1 - k, 3); ctr.innerHTML = (from + (toN - from) * e).toFixed(1) + '<span class="x">x</span>'; if (k < 1) requestAnimationFrame(f); })(performance.now());
    }
    var wide = window.matchMedia('(min-width: 1100px)');
    var top0 = 0;
    var span = 1;
    var queued = false;
    function measure() { top0 = sec.getBoundingClientRect().top + window.scrollY; span = Math.max(1, sec.offsetHeight - window.innerHeight); }
    function onScroll() {
      if (queued || !wide.matches) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        measure();
        var p = Math.min(0.999, Math.max(0, (window.scrollY - top0) / span));
        setStep(Math.floor(p * items.length));
      });
    }
    setStep(0);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); onScroll(); });
    window.addEventListener('load', function () { measure(); onScroll(); });
    measure();
    onScroll();
    // keyboard users: a step's heading is a button that scrolls the pin to it
    $$('.scale-steps button', sec).forEach(function (b, i) {
      b.addEventListener('click', function () {
        measure();
        window.scrollTo({ top: top0 + span * ((i + 0.5) / items.length), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  });

  /* ── tabs (B2C / B2B) ── */
  $$('[role="tablist"]').forEach(function (tl) {
    var tabs = $$('[role="tab"]', tl);
    function sel(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        var p = d.getElementById(x.getAttribute('aria-controls'));
        p.hidden = !on;
        if (on) $$('.rv', p).forEach(function (c) { c.classList.add('in'); });
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!n) return;
        var nt = tabs[(i + n + tabs.length) % tabs.length]; sel(nt); nt.focus();
      });
    });
  });

  /* ── footer page finder ── */
  $$('[data-finder]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var href = f.kind.value.split('#')[0];
      var mk = f.market.value;
      location.href = href + (/ecommerce-marketing/.test(href) ? '#b2b-' : '#m-') + mk;
    });
  });

  /* ── blog filter ── */
  $$('[data-filters]').forEach(function (bar) {
    var btns = $$('button', bar);
    var cards = $$('[data-topic]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-filter');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        cards.forEach(function (c) { c.hidden = k !== 'all' && (' ' + c.getAttribute('data-topic') + ' ').indexOf(' ' + k + ' ') < 0; if (!c.hidden) c.classList.add('in'); });
      });
    });
  });

  /* ── mini calculator in guides ── */
  $$('[data-mini]').forEach(function (m) {
    var inp = $('input', m);
    var out = $('strong', m);
    function run() { var v = parseFloat(inp.value); out.textContent = v > 0 ? (100 / Math.min(v, 100)).toFixed(2) + 'x' : '-'; }
    inp.addEventListener('input', run);
    run();
  });

  /* ── lead forms (Netlify form "lead"): save first, then offer the same answers on WhatsApp; GA4 generate_lead ── */
  var LABELS = { name: 'Name', business: 'Business', whatsapp: 'WhatsApp', need: 'Need', city: 'City' };
  var ev = function (name, params) { try { if (window.gtag) window.gtag('event', name, params); } catch (x) {} };
  var params = new URLSearchParams(location.search);
  var barNeed = ['store', 'platform', 'spend'].map(function (k) { return params.get(k); }).filter(function (v) { return v && v.indexOf('Choose') !== 0; });
  /* the standby copy (GitHub Pages) has no form service: the answers go as a ready WhatsApp or email (subject read by EDITH) */
  var showAlt = function (form, waHref, text, where) {
    var box = $('.lf-alt', form);
    if (!box) {
      box = document.createElement('div');
      box.className = 'lf-ok lf-alt';
      box.setAttribute('role', 'status');
      box.innerHTML = '<p><strong>One more tap to send it.</strong> Your details are filled in, pick how they reach us:</p>' +
        '<a class="btn btn-pink lf-alt-wa" target="_blank" rel="noopener">Send on WhatsApp</a><a class="btn btn-ghost lf-alt-mail">Send by email</a>';
      var note = $('.form-note', form);
      form.insertBefore(box, note && note.parentNode === form ? note : null);
      $('.lf-alt-wa', box).addEventListener('click', function () { ev('whatsapp_click', { link_location: 'form-alt-' + where }); ev('generate_lead', { form_name: 'lead', form_location: where, lead_via: 'whatsapp' }); });
      $('.lf-alt-mail', box).addEventListener('click', function () { ev('generate_lead', { form_name: 'lead', form_location: where, lead_via: 'email' }); });
    }
    var name = ((form.elements.name || {}).value || '').trim();
    $('.lf-alt-wa', box).href = waHref + '?text=' + encodeURIComponent(text);
    $('.lf-alt-mail', box).href = 'mailto:eshtyhar@gmail.com?subject=' + encodeURIComponent('Website lead from eshtyhar.com' + (name ? ': ' + name : '')) + '&body=' + encodeURIComponent(text);
    box.hidden = false;
    box.setAttribute('tabindex', '-1');
    box.focus({ preventScroll: true });
  };
  $$('form[data-lead]').forEach(function (form) {
    var where = form.getAttribute('data-lead');
    var pg = form.elements.page;
    if (pg) pg.value = location.href.split('#')[0];
    if (barNeed.length && form.elements.need && !form.elements.need.value) form.elements.need.value = 'Ecommerce ads (' + barNeed.join(', ') + ')';
    var ok = $('.lf-ok', form);
    var err = $('.lf-err', form);
    var btn = $('button[type="submit"]', form);
    var waText = function () {
      var lines = ["Hi Eshtyhar, I'd like a free strategy call.", ''];
      Object.keys(LABELS).forEach(function (k) { var f = form.elements[k]; var v = f && f.value.trim(); if (v) lines.push(LABELS[k] + ': ' + v); });
      lines.push('Page: ' + location.href.split('#')[0]);
      return lines.join('\n');
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (form.elements['bot-field'] && form.elements['bot-field'].value) return;
      var body = new URLSearchParams(new FormData(form)).toString();
      var href = form.getAttribute('data-wa-href') || $('.lf-wa', form).getAttribute('href').split('?')[0];
      form.setAttribute('data-wa-href', href);
      $$('.lf-wa', form).forEach(function (a) { a.href = href + '?text=' + encodeURIComponent(waText()); });
      if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
      if (err) err.hidden = true;
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
        .then(function (r) {
          /* no form service on this host (the site's standby copy answers 404/405): one tap on WhatsApp or email instead of an error */
          if (r.status === 404 || r.status === 405) return 'alt';
          if (!r.ok) throw new Error(r.status);
        })
        .then(function (how) {
          if (how === 'alt') { showAlt(form, href, waText(), where); return; }
          form.classList.add('is-sent');
          if (ok) { ok.hidden = false; ok.setAttribute('tabindex', '-1'); ok.focus({ preventScroll: true }); }
          ev('generate_lead', { form_name: 'lead', form_location: where, lead_need: (form.elements.need || {}).value || '', lead_city: (form.elements.city || {}).value || '' });
        })
        .catch(function () { if (err) err.hidden = false; })
        .then(function () { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); } });
    });
    $$('.lf-wa', form).forEach(function (a) { a.addEventListener('click', function () { ev('whatsapp_click', { link_location: 'form-' + where }); }); });
  });
  $$('a[data-wa-click]').forEach(function (a) { a.addEventListener('click', function () { ev('whatsapp_click', { link_location: a.getAttribute('data-wa-click') }); }); });
})();
/* Software email visits (Sir 2026-12-09, "add proper tracking"): a page opened from a software email carries ?r=sw<code>;
   counted once per browser, only when JavaScript runs (link scanners don't), on the same free counter the emails use. */
(function () {
  'use strict';
  try {
    var m = /[?&]r=(sw[a-z0-9]{2,12})(?:&|$)/.exec(location.search);
    if (!m) return;
    var k = 'esh-r-' + m[1];
    if (window.localStorage && localStorage.getItem(k)) return;
    if (window.localStorage) localStorage.setItem(k, '1');
    fetch('https://abacus.jasoncameron.dev/hit/eshtyhar-sites/' + m[1] + '-v', { mode: 'no-cors', keepalive: true }).catch(function () {});
  } catch (e) { /* never break the page */ }
})();
