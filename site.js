/* Rotaserie product site: light/dark switch, the phone menu, the film, early access, screenshot zoom, fade-in on scroll,
   the Storefront page's row of samples.
   The Type to Build demo is its own script (demo/ttb.js), loaded only when the pane is near the screen. */
(function () {
  'use strict';
  // When signup opens, put the signup address in _src/site.json ("signup_url"): the page carries it (html data-signup) and
  // every call-to-action button and the form then go straight to it.
  var SIGNUP_URL = document.documentElement.getAttribute('data-signup') || '';
  var EMAIL = 'robert@rotaserie.com';

  var root = document.documentElement;
  root.classList.add('js');
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Light/dark: follows the device until the visitor picks one, then remembers it
  try { var saved = localStorage.getItem('sb-theme'); if (saved) root.dataset.theme = saved; } catch (e) { /* storage off */ }
  var toggle = $('[data-theme-toggle]');
  function isDark() { return root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  function showState() { if (toggle) toggle.setAttribute('aria-pressed', isDark() ? 'true' : 'false'); }
  if (toggle) toggle.addEventListener('click', function () {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('sb-theme', root.dataset.theme); } catch (e) { /* storage off */ }
    showState();
  });
  showState();

  // Top bar: a line once the page scrolls; the menu on phones
  var nav = $('[data-nav]'), menu = $('[data-menu]');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, {passive: true}); onScroll();
  function setMenu(open) { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  if (nav && menu) {
    menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    $$('.nav-links a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
    document.addEventListener('click', function (ev) { if (nav.classList.contains('open') && !nav.contains(ev.target)) setMenu(false); });
  }

  // The language a visitor picked is remembered (the links work without this). A visitor whose browser is set to
  // Spanish, and who hasn't picked, sees one small bar on English pages offering Spanish. Never a redirect.
  var picked = null;
  try { picked = localStorage.getItem('rs-lang'); } catch (e) { /* storage off */ }
  var pick = function (l) { try { localStorage.setItem('rs-lang', l); } catch (e) { /* storage off */ } };
  $$('[data-lang]').forEach(function (a) { a.addEventListener('click', function () { pick(a.getAttribute('data-lang')); }); });
  var bar = $('[data-langbar]');
  if (bar && !picked && /^es\b/i.test(navigator.language || '')) {
    bar.hidden = false;
    $('[data-langbar-close]', bar).addEventListener('click', function () { bar.hidden = true; pick('en'); });
  }

  // Where-from code: a postcard, letter or email links to rotaserie.com/?from=pc-shoreline. The code is kept while the
  // visitor looks around (this tab only) and goes with them to signup (the app counts sign-ups by code), or into the
  // early-access email. Letters, digits and dashes only, as the app accepts.
  var FROM = '';
  try {
    var m = /[?&]from=([a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?)(?:&|$)/i.exec(location.search);
    if (m) sessionStorage.setItem('rs-from', m[1].toLowerCase());
    FROM = sessionStorage.getItem('rs-from') || '';
  } catch (e) { /* storage off: the code only lasts on this page */ if (m) FROM = m[1].toLowerCase(); }
  if (SIGNUP_URL && FROM) SIGNUP_URL += (SIGNUP_URL.indexOf('?') < 0 ? '?' : '&') + 'from=' + FROM;

  // Early access: an email to Robert with the business filled in (until signup opens)
  if (SIGNUP_URL) {
    $$('[data-start]').forEach(function (a) { a.href = SIGNUP_URL; });
    $$('[data-early], [data-mailnote]').forEach(function (el) { el.hidden = true; });
  }
  var form = $('[data-early]');
  if (form) form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (SIGNUP_URL) { location.href = SIGNUP_URL; return; }
    var biz = form.elements.business.value.trim(), kind = form.elements.kind.value;
    var fill = function (t) { return t.replace('{biz}', biz).replace('{kind}', kind); };
    var body = fill(form.getAttribute('data-body') || '') + (FROM ? '\n\n(Code: ' + FROM + ')' : '');
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(fill(form.getAttribute('data-subject') || 'Rotaserie')) + '&body=' + encodeURIComponent(body);
  });

  // The film: a player that opens from "Watch the film" (and the footer link). Nothing loads until it opens. The file
  // is picked for the screen (4K on very large ones, 720p on phones) and for what the browser can play (AV1, else H.264).
  var film = $('[data-film]');
  if (film) {
    // An older Safari (before iOS 15.4) has no <dialog>: the player then opens as a plain full-screen layer instead
    var modal = !!film.showModal, isOpen = function () { return modal ? film.open : film.classList.contains('film-open'); };
    var show = function () { if (modal) film.showModal(); else { film.classList.add('film-open'); root.classList.add('film-lock'); } };
    var hide = function () { if (modal) film.close(); else if (isOpen()) { film.classList.remove('film-open'); root.classList.remove('film-lock'); onClose(); } };
    var frame = $('[data-film-frame]', film), video = $('[data-film-video]', film), play = $('[data-film-play]', film), loaded = false;
    var pickSource = function (full) {
      // 4K when the picture will really be that big: the film's frame in the page, or (full screen) the display itself
      var dpr = window.devicePixelRatio || 1, stem = video.getAttribute('data-stem');
      var w = full ? Math.max(screen.width, screen.height) * dpr : frame.getBoundingClientRect().width * dpr;
      var can = function (type) { try { return !!video.canPlayType(type).replace('no', ''); } catch (e) { return false; } };
      var saver = navigator.connection && navigator.connection.saveData;
      if ((window.innerWidth < 800 && !full) || saver) return stem + '-720.h264.mp4';
      if (video.hasAttribute('data-4k') && w >= 3000) return stem + '-2160.h264.mp4';
      if (can('video/mp4; codecs="av01.0.09M.08"')) return stem + '-1080.av1.mp4';
      return stem + '-1080.h264.mp4';
    };
    // If the phone won't start it (e.g. Low Power Mode), the big play button comes back for one tap, without the
    // browser's own controls on top of it (on iPhones they can swallow the tap). If that tap fails too, the browser's
    // own controls stay and the button goes, so the visitor always has a play button that is the browser's own.
    // When it won't start, the player says why in a line under the picture, with the file to open on its own. (The
    // reason in brackets is the browser's own; a visitor can read it out to us, which beats guessing from here.)
    var es = root.lang === 'es', why = null;
    var tell = function (err) {
      if (!why) { why = document.createElement('p'); why.className = 'film-why'; why.setAttribute('role', 'status'); frame.parentNode.insertBefore(why, frame.nextSibling); }
      var me = video.error, code = (err && err.name ? err.name : 'error') + (me ? ' / media ' + me.code + (me.message ? ' ' + me.message : '') : '') + ' / ' + video.readyState + video.networkState;
      why.textContent = '';
      why.appendChild(document.createTextNode(es ? 'Tu navegador no inició la película. ' : 'Your browser wouldn\u2019t start the film. '));
      var a = document.createElement('a'); a.href = video.currentSrc || video.src; a.textContent = es ? 'Ábrela sola' : 'Open it on its own';
      why.appendChild(a);
      var c = document.createElement('span'); c.className = 'num'; c.textContent = ' (' + code + ')'; why.appendChild(c);
    };
    var broken = false;
    // The page's player couldn't load the file at all (seen on an iPhone where the same file opens fine on its own,
    // likely a content blocker): from then on the big play button opens the film on its own, in Safari's own player.
    video.addEventListener('error', function () { tell(null); broken = true; video.controls = false; frame.classList.remove('on'); });
    var fails = 0;
    var fail = function (err) {
      tell(err);
      fails++;
      if (fails === 1) { video.controls = false; frame.classList.remove('on'); }
      else { video.controls = true; frame.classList.add('on'); }
    };
    video.addEventListener('playing', function () { video.controls = true; frame.classList.add('on'); if (why) why.textContent = ''; });
    var start = function (at, full) {
      if (!loaded) {
        loaded = true;
        video.muted = true;  // (the film has no sound; muted, a browser always lets it start)
        video.src = pickSource(full);
        video.controls = true;
        var tr = video.textTracks && video.textTracks[0];
        if (tr) tr.mode = 'hidden';  // (the film's words are in the picture; the track is there for anyone who turns it on)
        frame.classList.add('on');
      }
      var go = function () { if (at != null) { try { video.currentTime = at; } catch (e) { /* not ready */ } } var p; try { p = video.play(); } catch (e) { fail(e); return; } if (p && p.catch) p.catch(fail); };
      if (at != null && video.readyState < 1) video.addEventListener('loadedmetadata', go, {once: true}); else go();
      if (at != null && video.readyState < 1) video.load();
    };
    play.addEventListener('click', function () { if (broken) { location.href = video.currentSrc || video.src; return; } start(null); video.focus(); });
    $$('[data-film-seek]', film).forEach(function (b) {
      b.addEventListener('click', function () { start(parseFloat(b.getAttribute('data-film-seek'))); });
    });
    var full = $('[data-film-full]', film);
    if (full) full.addEventListener('click', function () {
      start(null, true);
      var fs = video.requestFullscreen || video.webkitRequestFullscreen || video.webkitEnterFullscreen;
      if (fs) { try { var r = fs.call(video); if (r && r.catch) r.catch(function () {}); } catch (e) { /* not allowed */ } }
    });
    var opener = null;
    var open = function (ev) {
      if (ev) ev.preventDefault();
      opener = document.activeElement;
      if (!isOpen()) show();
      start(null);
      video.focus({preventScroll: true});
    };
    $$('[data-film-go]').forEach(function (a) { a.addEventListener('click', open); });
    if (location.hash === '#film') open();  // (a link to rotaserie.com/#film opens the film)
    $('[data-film-close]', film).addEventListener('click', hide);
    film.addEventListener('click', function (ev) { if (ev.target === film) hide(); });  // (a click outside the player)
    var onClose = function () {
      video.pause();
      if (location.hash === '#film') history.replaceState(null, '', location.pathname + location.search);
      if (opener && opener.focus) opener.focus({preventScroll: true});
    };
    if (modal) film.addEventListener('close', onClose);
    else document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && isOpen()) hide(); });
  }

  // Click a screenshot to see it large
  var box = $('[data-zoombox]');
  if (box && box.showModal) {
    var big = $('img', box);
    document.addEventListener('click', function (ev) {
      var img = ev.target.closest && ev.target.closest('img[data-zoom]');
      if (!img) return;
      big.src = img.getAttribute('data-zoom') || img.currentSrc || img.src;
      big.alt = img.alt;
      box.showModal();
    });
    box.addEventListener('click', function (ev) { if (ev.target === box || ev.target.closest('[data-zoom-close]') || ev.target === big) box.close(); });
    box.addEventListener('close', function () { big.removeAttribute('src'); });
  } else $$('img[data-zoom]').forEach(function (i) { i.style.cursor = 'auto'; });

  // The staff phones are a swipe row on small screens: arrow keys move it
  $$('[data-rail]').forEach(function (rail) {
    var wrap = rail.parentNode, prev = $('[data-rail-prev]', wrap), next = $('[data-rail-next]', wrap);
    if (prev && next) {
      var step = function (dir) { rail.scrollBy({left: dir * rail.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth'}); };
      var ends = function () { prev.disabled = rail.scrollLeft < 8; next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8; };
      prev.addEventListener('click', function () { step(-1); }); next.addEventListener('click', function () { step(1); });
      rail.addEventListener('scroll', ends, {passive: true}); ends();
    }
    rail.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      if (rail.scrollWidth <= rail.clientWidth) return;
      rail.scrollBy({left: (ev.key === 'ArrowRight' ? 1 : -1) * rail.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth'});
      ev.preventDefault();
    });
  });

  // Sections fade up as they come into view (only what starts below the screen, so nothing above the fold waits)
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, {rootMargin: '0px 0px -6% 0px', threshold: 0.05});
    $$('.sec-head, .point, .tile, .week-demo, .type-shot, .type-end, .steps, .swap-live, .swap-art, .phones figure, .chat-band, .also-cards li, .devices, .plat > div, .photo, .faq, .founder, .values, .split').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('rv'); io.observe(el); }
    });
  }

  // The demos: each script arrives when its part of the page is near the screen and the browser is idle.
  // RotaLoad fetches a file once, whoever asks (the demos share the sample week in demo/state.js).
  var loads = {};
  window.RotaLoad = function (src) {
    if (!loads[src]) loads[src] = new Promise(function (ok, fail) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete loads[src]; fail(); }; document.head.appendChild(s);
    });
    return loads[src];
  };
  var slow = (navigator.deviceMemory && navigator.deviceMemory < 2) || (navigator.connection && navigator.connection.saveData);
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 300); };
  $$('[data-live][data-src]').forEach(function (el) {
    if (slow) return;
    var load = function () {
      var src = el.getAttribute('data-src'), need = (el.getAttribute('data-needs') || '').split(' ').filter(Boolean);
      var v = (src.split('?')[1] || '');
      need.reduce(function (p, n) { return p.then(function () { return window.RotaLoad(src.split('?')[0].replace(/[^/]*$/, n) + (v ? '?' + v : '')); }); }, Promise.resolve())
        .then(function () { return window.RotaLoad(src); }).catch(function () { /* the static version stays */ });
    };
    if ('IntersectionObserver' in window) {
      var po = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { po.disconnect(); idle(load); } }, {rootMargin: '300px'});
      po.observe(el);
    } else idle(load);
  });

  // Storefront page: the samples side by side. The page wears the colours of the one in view (data-on), the arrows move
  // one at a time, the names go to one, and the row moves on by itself every few seconds until the visitor touches it.
  // Without this the row still swipes and the names are plain links to each sample.
  var hero = $('[data-swipe-hero]');
  if (hero) (function () {
    var track = $('[data-swipe]', hero), slides = $$('.sr-slide', hero), jumps = $$('[data-jump]', hero);
    var arrows = $('.sr-arrows', hero), on = -1, timer = null, wait = null, done = calm, visible = false, tick = false, aim = -1, aimTimer = null;
    var EVERY = 7000, FIRST = 4000;
    function show(i) {
      if (i === on) return;
      on = i;
      hero.dataset.on = i + 1;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      jumps.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    function inView() {
      var max = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= max - 2) return slides.length - 1;
      var x = track.scrollLeft + slides[0].offsetLeft, best = 0;
      slides.forEach(function (s, k) { if (Math.abs(s.offsetLeft - x) < Math.abs(slides[best].offsetLeft - x)) best = k; });
      return best;
    }
    function go(i) {
      var wrap = i >= slides.length || i < 0;
      i = (i + slides.length) % slides.length;
      // while the row slides to it, the colours go straight to the one asked for, not through the ones passed on the way
      aim = i;
      clearTimeout(aimTimer);
      aimTimer = setTimeout(function () { aim = -1; }, 900);
      var left = slides[i].offsetLeft - slides[0].offsetLeft;
      if (wrap && !calm) {
        // from the last back to the first (or the other way): fade and jump, rather than racing back past them all
        track.classList.add('fade');
        setTimeout(function () { track.scrollTo({left: left, behavior: 'auto'}); show(i); track.classList.remove('fade'); }, 230);
        return;
      }
      track.scrollTo({left: left, behavior: calm ? 'auto' : 'smooth'});
      show(i);
    }
    function stop() {
      hero.classList.add('touched');
      if (done) return;
      done = true;
      clearInterval(timer);
      clearTimeout(wait);
      hero.classList.remove('auto');
    }
    // it waits a few seconds before the first move, so the headline gets read first
    function play() {
      if (done || timer || wait) return;
      wait = setTimeout(function () {
        wait = null;
        if (done || !visible) return;
        hero.classList.add('auto');
        timer = setInterval(function () { go(on + 1); }, EVERY);
      }, FIRST);
    }
    function pause() { clearInterval(timer); clearTimeout(wait); timer = null; wait = null; hero.classList.remove('auto'); }
    track.addEventListener('scroll', function () {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () { tick = false; if (aim < 0) show(inView()); });
    }, {passive: true});
    track.addEventListener('scrollend', function () { aim = -1; show(inView()); });
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (e) { track.addEventListener(e, function () { aim = -1; stop(); }, {passive: true}); });
    jumps.forEach(function (a, k) { a.addEventListener('click', function (e) { e.preventDefault(); stop(); go(k); }); });
    if (arrows) {
      $$('[data-step]', arrows).forEach(function (b) {
        b.addEventListener('click', function () { stop(); go(on + Number(b.getAttribute('data-step'))); });
      });
    }
    show(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) play(); else pause();
      }, {threshold: 0.6}).observe(track);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else if (visible) play(); });
  })();

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
