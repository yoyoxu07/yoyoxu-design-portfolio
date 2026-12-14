/* yoyo xu design — page interactions (track switch, tic-tac-toe, work filter) */
(function () {
  'use strict';

  /* ---------- Smooth, eased scroll to a section ---------- */
  var raf = 0;
  function scrollToY(end) {
    var start = window.pageYOffset || document.documentElement.scrollTop || 0;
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
  function goTo(id) {
    var el = document.getElementById(id);
    if (!el) return;
    scrollToY(el.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0));
  }
  // Project pages: the chapter switch floats at the top while reading; after switching, start again from where it sits under the cover.
  function toChapterStart(force) {
    var s = document.getElementById('chstart');
    if (!s) return;
    var cur = window.pageYOffset || document.documentElement.scrollTop || 0;
    var y = s.getBoundingClientRect().top + cur + 40;
    if (force || cur > y + 2) scrollToY(y);
  }
  var chsw = document.querySelector('.chsw');
  if (chsw && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { chsw.classList.toggle('stuck', e[0].intersectionRatio < 1); }, { threshold: [1] }).observe(chsw);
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
    setTimeout(function () {
      if (arrive === 'chstart') { var cs = document.getElementById('chstart'); scrollToY(cs.getBoundingClientRect().top + (window.pageYOffset || 0) + 40); } else goTo(arrive);
    }, 120);
  }

  /* ---------- Burger menu on small screens ---------- */
  (function () {
    var bg = document.querySelector('[data-burger]'), nav = document.getElementById('hnav');
    if (!bg || !nav) return;
    function set(open) { nav.classList.toggle('open', open); bg.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    bg.addEventListener('click', function (e) { e.stopPropagation(); set(!nav.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !(e.target.closest && e.target.closest('.bg'))) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 640) set(false); });
  })();

  /* ---------- Brand & Graphic / UI/UX switch (home) ---------- */
  var picks = document.querySelectorAll('[data-pick]');
  var tracks = document.querySelectorAll('[data-track]');
  var current = null;
  var yxr = document.querySelector('.yxr');
  function setTrack(t, animate) {
    var from = current;
    applyTrack(t, animate);
  }
  function applyTrack(t, animate) {
    var from = current;
    current = t;
    if (yxr) yxr.classList.toggle('t-ux', t === 'ux');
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
    document.querySelectorAll('button.tgb[data-pick], button.tcard[data-pick]').forEach(function (b) {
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
      if (el.tagName === 'BUTTON') { if (el.hasAttribute('data-jump')) scrollToY(0); else toChapterStart(false); }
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


  /* ---------- Home extras: live clock, reveal, View cursor, copy email, back to top ---------- */
  (function () {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var frs = document.querySelectorAll('[data-hl] .fr');
    if (frs.length && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var c = document.createElement('div'); c.className = 'vcur'; c.setAttribute('aria-hidden', 'true'); c.textContent = 'View';
      document.body.appendChild(c); document.documentElement.classList.add('has-vc');
      var on = false;
      document.addEventListener('mousemove', function (e) {
        c.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
        var art = e.target.closest && e.target.closest('[data-hl]'), o = false;
        o = !!art;
        if (o !== on) { on = o; if (o) { var r = document.querySelector('.yxr'); c.style.background = r ? getComputedStyle(r).getPropertyValue('--acc') : '#B9DA5F'; } c.classList.toggle('on', o); }
      }, { passive: true });
      document.addEventListener('mouseleave', function () { on = false; c.classList.remove('on'); });
    }
    /* Video page: one clip with sound at a time; clips pause off-screen */
    var vids = Array.prototype.slice.call(document.querySelectorAll('.vf video'));
    if (vids.length) {
      document.addEventListener('click', function (e) {
        var bt = e.target.closest && e.target.closest('[data-vsnd]');
        if (!bt) return;
        var v = bt.parentNode.querySelector('video'), turnOn = v.muted;
        document.querySelectorAll('[data-vsnd]').forEach(function (x) {
          x.parentNode.querySelector('video').muted = true;
          x.setAttribute('aria-pressed', 'false');
          x.setAttribute('aria-label', x.getAttribute('aria-label').replace('Turn sound off', 'Turn sound on'));
        });
        if (turnOn) {
          v.muted = false; v.currentTime = 0; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
          bt.setAttribute('aria-pressed', 'true');
          bt.setAttribute('aria-label', bt.getAttribute('aria-label').replace('Turn sound on', 'Turn sound off'));
        }
      });
      var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (en) {
            var v = en.target;
            if (en.isIntersecting && !(still && v.muted)) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
            else v.pause();
          });
        }, { threshold: 0.25 });
        vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); io.observe(v); });
      }
    }
    /* whole highlighted-project section opens the project */
    document.addEventListener('click', function (e) {
      var art = e.target.closest && e.target.closest('[data-hl]');
      if (!art || e.target.closest('a,button')) return;
      var l = art.querySelector('a.fr'); if (l) l.click();
    });
    document.querySelectorAll('button.cpy').forEach(function (btn) {
      var lab = btn.querySelector('span') || btn, orig = lab.textContent, em = 'irenexu07@gmail.com', t = 0;
      function ok() { lab.textContent = 'Copied! ✓'; clearTimeout(t); t = setTimeout(function () { lab.textContent = orig; }, 1800); }
      function fb() { var a = document.createElement('textarea'); a.value = em; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { location.href = 'mailto:' + em; } a.remove(); }
      btn.addEventListener('click', function () { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(em).then(ok, fb); else fb(); });
    });
    document.querySelectorAll('button.btop').forEach(function (b) { b.addEventListener('click', function () { cancelAnimationFrame(raf); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); }); });
  })();

  /* ---------- First visit: logo + a quick tic-tac-toe, then the logo shrinks into the header and the page slides up ---------- */
  // Hand-off: the game fades out while the logo shrinks into the header logo's spot.
  function yxIntroFinish(el, target, done) {
    var logo = el.querySelector('.yi-logo'), stage = el.querySelector('.yi-stage');
    stage.classList.add('out');
    var a = logo.getBoundingClientRect(), b = target ? target.getBoundingClientRect() : a;
    var s = b.width / a.width;
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    logo.classList.add('fly'); void logo.offsetWidth;
    logo.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
    setTimeout(done, 560);
  }

  (function () {
    var r = document.documentElement, el = document.getElementById('yx-intro');
    if (!r.classList.contains('yx-intro') || !el) return;
    var PLAY = 2500, t0 = performance.now(), gone = false, started = false;
    function lift() {
      if (gone) return; gone = true;
      try { sessionStorage.setItem('yx-intro', '1'); } catch (err) {}
      r.classList.add('yx-intro-out');
      setTimeout(function () { r.classList.remove('yx-intro', 'yx-intro-out'); }, 700);
    }
    function go() {
      if (started || gone) return; started = true;
      yxIntroFinish(el, document.querySelector('header img'), lift);
    }
    function ready() { setTimeout(go, Math.max(0, PLAY - (performance.now() - t0))); }
    if (document.readyState !== 'loading') ready(); else document.addEventListener('DOMContentLoaded', ready, { once: true });
    setTimeout(go, 6000);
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
      if (count) count.textContent = n + (n === 1 ? ' project' : ' projects');
    }
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () { filter(ch.getAttribute('data-cat')); });
    });
    var q = new URLSearchParams(location.search).get('cat');
    if (q) filter(q);
  }

  /* ---------- Back to top (project pages) ---------- */
  var btt = document.querySelector('.btt');
  if (btt) {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var upd = function () { btt.classList.toggle('hide', (window.pageYOffset || document.documentElement.scrollTop || 0) < 500); };
    upd(); window.addEventListener('scroll', upd, { passive: true });
    btt.addEventListener('click', function (e) { e.preventDefault(); if (still) window.scrollTo(0, 0); else window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
})();
