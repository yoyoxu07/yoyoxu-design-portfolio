/* yoyo xu design — small, accessible interactions. No dependencies. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Header: border when scrolled ---- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    updateProgress();
  }

  /* ---- Mobile menu ---- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  var mq = window.matchMedia('(max-width: 760px)');
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-toggle__label').textContent = open ? 'Close' : 'Menu';
    if (mq.matches) nav.hidden = !open; else nav.hidden = false;
  }
  if (toggle && nav) {
    setMenu(false);
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
      if (toggle.getAttribute('aria-expanded') === 'true') {
        var first = nav.querySelector('a');
        if (first) first.focus();
      }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && mq.matches) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    var onMq = function () { setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else mq.addListener(onMq);
  }

  /* ---- Work tabs: Brand & Graphic / UI/UX ---- */
  var tablist = document.querySelector('[role="tablist"]');
  var STORE_KEY = 'yx-track';
  function readStore() { try { return localStorage.getItem(STORE_KEY); } catch (e) { return null; } }
  function writeStore(v) { try { localStorage.setItem(STORE_KEY, v); } catch (e) { /* storage unavailable */ } }

  function selectTrack(track, opts) {
    if (!tablist) return;
    opts = opts || {};
    var tabs = tablist.querySelectorAll('[role="tab"]');
    var found = false;
    tabs.forEach(function (tab) {
      var on = tab.dataset.track === track;
      if (on) found = true;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
      if (on && opts.focus) tab.focus();
    });
    if (!found) return;
    writeStore(track);
    if (opts.updateUrl && history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set('track', track);
      url.hash = 'work';
      history.replaceState(null, '', url);
    }
    revealVisible();
  }

  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTrack(tab.dataset.track, { updateUrl: true }); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTrack(next.dataset.track, { focus: true, updateUrl: true }); }
      });
    });
    var fromUrl = new URLSearchParams(window.location.search).get('track');
    selectTrack(fromUrl || readStore() || 'graphic');

    // Hero buttons pick a track, then jump to Work
    document.querySelectorAll('[data-pick-track]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        selectTrack(btn.dataset.pickTrack, { updateUrl: true });
        var work = document.getElementById('work');
        if (work) {
          work.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
          var active = tablist.querySelector('[aria-selected="true"]');
          if (active) active.focus({ preventScroll: true });
        }
      });
    });
  }

  /* ---- Copy email ---- */
  var toast = document.querySelector('.toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2400);
  }
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.dataset.copy;
      var done = function () { showToast('Email copied — talk soon!'); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  /* ---- Reading progress (project pages) ---- */
  var progress = document.querySelector('.progress');
  function updateProgress() {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
  }

  /* ---- Reveal on scroll ---- */
  var io = null;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }
  function revealVisible() {
    // Panels shown after a tab switch reveal at once
    document.querySelectorAll('[role="tabpanel"]:not([hidden]) .reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---- Hide links to files that aren't uploaded yet (e.g. resume) ---- */
  document.querySelectorAll('[data-needs-file]').forEach(function (a) {
    if (!window.fetch) return;
    fetch(a.getAttribute('href'), { method: 'HEAD' }).then(function (r) {
      if (!r.ok) a.hidden = true;
    }).catch(function () { /* offline: leave it */ });
  });

  /* ---- Current year ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
