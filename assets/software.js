/* Eshtyhar custom software pages (2026-12-02): hero film, silent loops, problem columns, who-tabs, step stage and
   the sticky bar's "Book a software call". No library. Reveals (.rv) come from site.js. */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 1100px)');
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var hasIO = 'IntersectionObserver' in window;
  var ev = function (name, params) { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); };
  /** Runs `onIn` / `onOut` as an element enters or leaves the screen. */
  function whenSeen(el, onIn, onOut, opts) {
    if (!hasIO) { onIn(); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) onIn(); else if (onOut) onOut(); });
    }, opts || { threshold: 0.25 }).observe(el);
  }

  /* ── hero film: poster + play button, plays with sound on a click or tap ── */
  var film = d.querySelector('[data-sw-film]');
  function playFilm(scroll) {
    if (!film) return;
    var v = film.querySelector('video');
    film.classList.add('playing');
    v.muted = false; // muted until the visitor asks for it, then with sound
    v.controls = true;
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* the controls are there; the visitor can press play */ });
    if (scroll) film.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    ev('video_start', { video_title: (film.querySelector('figcaption span') || {}).textContent || 'film' });
  }
  if (film) {
    film.querySelector('[data-sw-play]').addEventListener('click', function () { playFilm(false); });
    $$('[data-sw-watch]').forEach(function (b) { b.addEventListener('click', function () { playFilm(true); }); });
  }

  /* ── silent loops: start only on screen, pause off screen, never with reduced motion ── */
  if (!reduce && hasIO) {
    var lo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.setAttribute('src', v.getAttribute('data-src'));
          var p = v.play();
          if (p && p.catch) p.catch(function () { /* autoplay refused: the still stays */ });
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: '120px 0px', threshold: 0.2 });
    $$('.sw-loop').forEach(function (v) {
      v.addEventListener('playing', function () { v.classList.add('on'); });
      lo.observe(v);
    });
  }

  /* ── the problem: one column open; on a computer the next opens every 3.2 s until the visitor picks one ── */
  $$('[data-sw-cols]').forEach(function (box) {
    var cols = $$('.sw-pcol', box);
    var cur = 0;
    var timer = null;
    var user = false;
    var seen = false;
    function open(i) {
      cols.forEach(function (c, k) {
        c.classList.toggle('is-open', k === i);
        c.querySelector('button').setAttribute('aria-expanded', String(k === i));
      });
      cur = i;
    }
    function stop() { clearInterval(timer); timer = null; }
    function start() {
      if (reduce || user || timer || !seen || !wide.matches) return;
      timer = setInterval(function () { open((cur + 1) % cols.length); }, 3200);
    }
    function pick(i) { user = true; stop(); open(i); }
    cols.forEach(function (c, i) {
      c.querySelector('button').addEventListener('click', function () { pick(i); });
      c.addEventListener('mouseenter', function () { if (wide.matches) pick(i); });
    });
    whenSeen(box, function () { seen = true; start(); }, function () { seen = false; stop(); });
  });

  /* ── who it is for: tabs (arrow keys move between them) ── */
  $$('[data-sw-tabs]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        var pane = d.getElementById(t.getAttribute('aria-controls'));
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && pane.hidden) {
          pane.hidden = false;
          pane.classList.remove('enter');
          void pane.offsetWidth; // restart the crossfade
          pane.classList.add('enter');
        } else if (!on) {
          pane.hidden = true;
        }
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === 'Home') step = -i;
        if (e.key === 'End') step = tabs.length - 1 - i;
        if (step === undefined) return;
        e.preventDefault();
        select((i + step + tabs.length) % tabs.length, true);
      });
    });
  });

  /* ── step by step: the stage follows the active step; plays by itself every 3.2 s until clicked ── */
  $$('[data-sw-steps]').forEach(function (box) {
    var items = $$('.sw-sitem', box);
    var shots = $$('.sw-shot', box);
    var dots = $$('.sw-dots button', box);
    var num = box.querySelector('[data-n]');
    var title = box.querySelector('[data-t]');
    var cur = 0;
    var timer = null;
    var user = false;
    var seen = false;
    function go(i) {
      cur = i;
      items.forEach(function (it, k) {
        it.classList.toggle('on', k === i);
        it.querySelector('button').setAttribute('aria-current', k === i ? 'step' : 'false');
      });
      shots.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      dots.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      num.textContent = String(i + 1);
      var b = items[i].querySelector('button');
      title.textContent = b.lastChild.textContent;
    }
    function stop() { clearInterval(timer); timer = null; }
    function start() {
      if (reduce || user || timer || !seen) return;
      timer = setInterval(function () { go((cur + 1) % items.length); }, 3200);
    }
    function pick(i) { user = true; stop(); go(i); }
    items.forEach(function (it, i) { it.querySelector('button').addEventListener('click', function () { pick(i); }); });
    dots.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    whenSeen(box, function () { seen = true; start(); }, function () { seen = false; stop(); });
  });

  /* ── sticky bar: "Book a software call" puts the picks into the form at the end and goes there ── */
  $$('[data-sw-bar]').forEach(function (bar) {
    bar.addEventListener('submit', function (e) {
      e.preventDefault();
      var target = d.querySelector('#talk form[data-lead]') || d.querySelector('form[data-lead]');
      if (!target) return;
      var picks = $$('select', bar).map(function (s) {
        var label = s.closest('label').querySelector('span').textContent;
        return label + ': ' + s.value;
      }).join(', ');
      var base = bar.getAttribute('data-sw-bar');
      if (target.elements.need) target.elements.need.value = base ? base + ' (' + picks + ')' : picks;
      (d.getElementById('talk') || target).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { if (target.elements.name) target.elements.name.focus({ preventScroll: true }); }, reduce ? 0 : 700);
      ev('software_bar', { lead_need: target.elements.need ? target.elements.need.value : '' });
    });
  });
})();
/* December offer (Sir, 18 Dec 2026): from 1 Jan 2027 the free-build line goes and the button reads "Free strategy call" again. */
(function () {
  'use strict';
  var b = document.querySelector('[data-dec-free-btn]');
  if (!b || new Date().toISOString().slice(0, 10) < b.getAttribute('data-dec-end')) return;
  b.textContent = 'Free strategy call';
  b.setAttribute('href', '#lead');
  b.removeAttribute('data-wa-click');
  document.querySelectorAll('[data-dec-free]').forEach(function (e) { e.hidden = true; });
})();
