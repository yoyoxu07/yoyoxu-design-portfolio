/* yoyo xu design — page interactions (track switch, tic-tac-toe, work filter) */
(function () {
  'use strict';

  /* ---------- Smooth, eased scroll to a section ---------- */
  var raf = 0;
  function goTo(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var start = window.pageYOffset || document.documentElement.scrollTop || 0;
    var end = el.getBoundingClientRect().top + start;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { window.scrollTo(0, end); return; }
    var dist = end - start;
    var dur = Math.min(1600, Math.max(900, Math.abs(dist) * 0.4));
    var t0 = performance.now();
    cancelAnimationFrame(raf);
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function step(now) {
      var t = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, start + dist * ease(t));
      if (t < 1) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  }
  // Stop the animation if the visitor scrolls themselves.
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function () { cancelAnimationFrame(raf); }, { passive: true });
  });
  // Links to a section on this page slide there; links to another page carry ?to=.
  document.querySelectorAll('a[data-goto]').forEach(function (a) {
    var id = a.getAttribute('data-goto');
    if (a.getAttribute('href').charAt(0) === '#' && document.getElementById(id)) {
      a.addEventListener('click', function (e) { e.preventDefault(); goTo(id); });
    }
  });
  // Arriving from another page: start at the top, then slide down.
  var arrive = new URLSearchParams(location.search).get('to');
  if (arrive && document.getElementById(arrive)) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    history.replaceState(null, '', location.pathname + location.hash);
    setTimeout(function () { goTo(arrive); }, 120);
  }

  /* ---------- Brand & Graphic / UI/UX switch (home) ---------- */
  var picks = document.querySelectorAll('[data-pick]');
  var tracks = document.querySelectorAll('[data-track]');
  var current = null;
  function setTrack(t, animate) {
    var from = current;
    current = t;
    tracks.forEach(function (el) {
      var show = el.getAttribute('data-track') === t;
      el.hidden = !show;
      el.classList.remove('trk-l', 'trk-r');
      if (show && animate && from && from !== t) {
        void el.offsetWidth;
        el.classList.add(t === 'ux' ? 'trk-r' : 'trk-l');
      }
    });
    document.querySelectorAll('.tgi').forEach(function (i) { i.classList.toggle('r', t === 'ux'); });
    document.querySelectorAll('button.tgb[data-pick]').forEach(function (b) {
      var on = b.getAttribute('data-pick') === t;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  picks.forEach(function (el) {
    el.addEventListener('click', function (e) {
      var pickT = el.getAttribute('data-pick');
      setTrack(pickT, true);
      try { localStorage.setItem('yx-track', pickT); } catch (err) {}
      if (el.tagName === 'A') { e.preventDefault(); goTo('work'); }
    });
  });
  if (tracks.length) {
    var saved = null;
    try { saved = localStorage.getItem('yx-track'); } catch (err) {}
    var qm = /[?&](?:track|view)=(ux|brand)\b/.exec(location.search);
    var first = qm ? qm[1] : saved;
    if (first === 'ux' || first === 'brand') setTrack(first, false);
    else current = 'brand';
    if (qm) { try { localStorage.setItem('yx-track', qm[1]); } catch (err) {} }
  }

  /* ---------- First visit: a playable tic-tac-toe + progress bar, then the screen lifts away ---------- */
  function yxIntroGame(el, o) {
    var cells = Array.prototype.slice.call(el.querySelectorAll('.yi-c'));
    var msg = el.querySelector('.yi-note'), strike = el.querySelector('.yi-strike'), line = strike.querySelector('line');
    var fill = el.querySelector('.yi-fill'), num = el.querySelector('.yi-num'), lbl = el.querySelector('.yi-lbl');
    var L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    var bd, over, busy, timers = [];
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); }
    function winner(b) { for (var i = 0; i < L.length; i++) { var l = L[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]], line: l }; } return null; }
    function find(who) { for (var i = 0; i < 9; i++) { if (!bd[i]) { var t = bd.slice(); t[i] = who; if (winner(t)) return i; } } return -1; }
    function pick() {
      var free = []; bd.forEach(function (v, i) { if (!v) free.push(i); });
      var w = find('O'); if (w >= 0 && Math.random() < 0.6) return w;
      var k = find('X'); if (k >= 0 && Math.random() < 0.35) return k;
      return free[Math.floor(Math.random() * free.length)];
    }
    function reset() {
      bd = [null,null,null,null,null,null,null,null,null]; over = false; busy = false;
      cells.forEach(function (c) { c.className = 'yi-c'; c.innerHTML = ''; c.setAttribute('aria-label', 'Empty square'); });
      strike.classList.remove('on'); msg.textContent = 'play while it loads ↑';
    }
    function put(i, who) {
      bd[i] = who; var c = cells[i];
      c.className = 'yi-c t'; c.setAttribute('aria-label', who === 'X' ? 'Your flower' : "Yoyo's star");
      c.innerHTML = '<img src="' + (who === 'X' ? o.flower : o.star) + '" alt="">';
    }
    function check() {
      var w = winner(bd), full = bd.every(function (v) { return v; });
      if (!w && !full) return false;
      over = true;
      if (w) {
        w.line.forEach(function (i) { cells[i].classList.add(w.who === 'X' ? 'w' : 'l'); });
        var a = w.line[0], z = w.line[2];
        line.setAttribute('x1', (a % 3) * 100 + 50); line.setAttribute('y1', Math.floor(a / 3) * 100 + 50);
        line.setAttribute('x2', (z % 3) * 100 + 50); line.setAttribute('y2', Math.floor(z / 3) * 100 + 50);
        void strike.getBoundingClientRect(); strike.classList.add('on');
        msg.textContent = w.who === 'X' ? 'you win! ✿' : 'Yoyo wins this round ☆';
      } else msg.textContent = 'a draw — again?';
      later(reset, 1700);
      return true;
    }
    cells.forEach(function (c, i) {
      c.addEventListener('click', function () {
        if (over || busy || bd[i]) return;
        put(i, 'X'); if (check()) return;
        busy = true; msg.textContent = '…';
        later(function () { put(pick(), 'O'); busy = false; if (!check()) msg.textContent = 'your turn'; }, 380);
      });
    });
    reset();
    var api = {
      set: function (p) { var n = Math.round(p * 100); fill.style.width = n + '%'; num.textContent = n + '%'; if (n >= 100) lbl.textContent = 'Ready!'; },
      stop: function () { timers.forEach(clearTimeout); }
    };
    return api;
  }

  (function () {
    var r = document.documentElement, el = document.getElementById('yx-intro');
    if (!r.classList.contains('yx-intro') || !el) return;
    var base = el.querySelector('.yi-logo').getAttribute('src').replace(/[^/]+$/, '');
    var game = yxIntroGame(el, { flower: base + 'illustrations/flower.svg', star: base + 'illustrations/star-periwinkle.svg' });
    var DUR = 4200, t0 = performance.now(), loaded = document.readyState === 'complete', gone = false;
    if (!loaded) window.addEventListener('load', function () { loaded = true; }, { once: true });
    function lift() {
      if (gone) return; gone = true; game.stop();
      try { sessionStorage.setItem('yx-intro', '1'); } catch (err) {}
      r.classList.add('yx-intro-out');
      setTimeout(function () { r.classList.remove('yx-intro', 'yx-intro-out'); }, 800);
    }
    function frame(now) {
      if (gone) return;
      var t = Math.min(1, (now - t0) / DUR), p = 1 - Math.pow(1 - t, 1.6);
      if (!loaded) p = Math.min(p, 0.92);
      game.set(p);
      if (p >= 1) { setTimeout(lift, 450); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(lift, 9000);
  })();

  /* ---------- Page transition: drift out, loading cursor, then the next page floats in ---------- */
  var root = document.documentElement;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.addEventListener('pageshow', function () { root.classList.remove('yx-loading', 'yx-leave'); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) === '#' || /^(mailto:|tel:)/.test(h)) return;
    if (a.protocol !== location.protocol || a.host !== location.host) return;
    root.classList.add('yx-loading');
    if (still) return;
    e.preventDefault();
    root.classList.add('yx-leave');
    var dest = a.href;
    setTimeout(function () { location.href = dest; }, 260);
  });

  /* ---------- Tic-tac-toe (home hero) ---------- */
  var board = document.querySelector('.ttt');
  if (board) {
    var cells = Array.prototype.slice.call(board.querySelectorAll('button[data-i]'));
    var msgEl = document.getElementById('ttt-msg');
    var again = document.getElementById('ttt-again');
    var flowerSrc = cells[0].querySelector('img').getAttribute('src').replace(/[^/]+$/, 'flower.svg');
    var ME = flowerSrc;
    var YOYO = flowerSrc.replace('flower.svg', 'star-periwinkle.svg');
    var deco = cells.map(function (c) {
      var img = c.querySelector('img');
      return { cls: c.className, src: img.getAttribute('src'), style: img.getAttribute('style') || '', label: c.getAttribute('aria-label') };
    });
    var startMsg = msgEl.textContent;
    var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    var bd = null, over = false, last = null, mine = null;

    function winner(b) {
      for (var i = 0; i < LINES.length; i++) {
        var l = LINES[i];
        if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]], line: l };
      }
      return null;
    }
    function pick(b) {
      var free = [];
      b.forEach(function (v, i) { if (!v) free.push(i); });
      // Friendly star: takes a win only sometimes, blocks only sometimes, otherwise plays anywhere.
      function find(who) {
        for (var k = 0; k < free.length; k++) { var t = b.slice(); t[free[k]] = who; if (winner(t)) return free[k]; }
        return -1;
      }
      var w = find('O'); if (w >= 0 && Math.random() < 0.6) return w;
      var blk = find('X'); if (blk >= 0 && Math.random() < 0.35) return blk;
      return free[Math.floor(Math.random() * free.length)];
    }
    function render() {
      var w = bd ? winner(bd) : null;
      var full = bd && bd.every(function (v) { return v; });
      cells.forEach(function (c, i) {
        var img = c.querySelector('img');
        if (!bd) {
          c.className = deco[i].cls; img.setAttribute('src', deco[i].src); img.setAttribute('style', deco[i].style);
          c.setAttribute('aria-label', deco[i].label);
          return;
        }
        var cls = 'c', label;
        if (bd[i]) {
          img.setAttribute('src', bd[i] === 'X' ? ME : YOYO);
          img.setAttribute('style', 'width: ' + (bd[i] === 'X' ? '70%' : '64%') + '; height: auto;');
          cls += ' taken' + ((i === last || i === mine) ? ' pop' : '');
          if (w && w.line.indexOf(i) >= 0) cls += w.who === 'X' ? ' win' : ' lose';
          label = bd[i] === 'X' ? 'Your flower' : "Yoyo's star";
        } else {
          img.setAttribute('src', ME); img.setAttribute('style', 'width: 70%; height: auto;');
          cls += ' open'; label = 'Empty square, place your flower';
        }
        c.className = cls; c.setAttribute('aria-label', label);
      });
      if (!bd) msgEl.textContent = startMsg;
      else if (w) msgEl.textContent = w.who === 'X' ? "you win! let's make something fun ✿" : 'Yoyo wins this round ☆';
      else msgEl.textContent = full ? 'a draw — rematch?' : 'your turn';
      again.style.visibility = bd ? 'visible' : 'hidden';
    }
    cells.forEach(function (c, i) {
      c.addEventListener('click', function () {
        if (over) return;
        var cur = (bd || [null, null, null, null, null, null, null, null, null]).slice();
        if (cur[i]) return;
        cur[i] = 'X'; mine = i; last = i;
        if (!winner(cur) && cur.some(function (v) { return !v; })) { var j = pick(cur); cur[j] = 'O'; last = j; }
        bd = cur;
        over = !!winner(cur) || cur.every(function (v) { return v; });
        render();
      });
    });
    again.addEventListener('click', function () { bd = null; over = false; last = null; mine = null; render(); });
  }

  /* ---------- All work: filter by category ---------- */
  var chips = document.querySelectorAll('button[data-cat]');
  if (chips.length) {
    var cards = document.querySelectorAll('[data-tags]');
    var count = document.getElementById('work-count');
    function filter(cat) {
      var n = 0;
      cards.forEach(function (card) {
        var tags = card.getAttribute('data-tags').split(' · ');
        var show = cat === 'All' || tags.indexOf(cat) !== -1;
        card.hidden = !show;
        if (show) n++;
      });
      chips.forEach(function (ch) {
        var on = ch.getAttribute('data-cat') === cat;
        ch.classList.toggle('on', on);
        ch.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      count.textContent = n + (n === 1 ? ' project' : ' projects');
    }
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () { filter(ch.getAttribute('data-cat')); });
    });
    var q = new URLSearchParams(location.search).get('cat');
    if (q) filter(q);
  }
})();
