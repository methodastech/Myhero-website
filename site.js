// MyHero Website 6: nav menu, feature tabs, FAQ accordions and demo forms.
(function () {
  // Big screens zoom the whole page (site.css). Zoom also scales vh, so give the CSS
  // the real screen height in page pixels instead: --mh-vh = 1% of it.
  function pageZoom() { return parseFloat(getComputedStyle(document.documentElement).zoom) || 1; }
  function setVh() { document.documentElement.style.setProperty('--mh-vh', (window.innerHeight / pageZoom() / 100) + 'px'); }
  setVh();
  window.addEventListener('resize', function () { requestAnimationFrame(setVh); setTimeout(setVh, 150); });

  var toastEl = document.querySelector('.mh-toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  }

  // Header shadow on scroll
  var header = document.querySelector('.mh-header');
  // Floating island: stays for the first 120px, hides after 24px of steady downward scroll,
  // comes back after 10px of upward scroll, and never hides while a menu is open or focused
  var lastY = window.scrollY, down = 0, up = 0;
  function menuBusy() {
    return !!document.querySelector('.mh-burger[aria-expanded="true"], .mh-dd.is-open, .mh-dd:hover') || (header && header.contains(document.activeElement) && document.activeElement !== document.body);
  }
  function onScroll() {
    if (!header) return;
    var y = window.scrollY, d = y - lastY;
    lastY = y;
    header.classList.toggle('is-scrolled', y > 8);
    if (y < 120 || menuBusy()) { header.classList.remove('is-hidden'); down = up = 0; return; }
    if (d > 0) { down += d; up = 0; if (down > 24) header.classList.add('is-hidden'); }
    else if (d < 0) { up -= d; down = 0; if (up > 10) header.classList.remove('is-hidden'); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function fitHead() {}


  // Intro preloader: hold until the line fills and the page has loaded, then fly the wordmark into the nav logo
  (function () {
    var d = document.documentElement, pre = document.querySelector('.mh-pre');
    if (!pre || !d.classList.contains('mh-intro')) return;
    var start = Date.now(), MIN = 1500, done = false;
    function fly() {
      var word = pre.querySelector('.mh-pre-word'), target = document.querySelector('.mh-logo img');
      if (!word || !target) return 0;
      var cs = getComputedStyle(word);
      word.style.animation = 'none';
      word.style.opacity = '1';
      var a = word.getBoundingClientRect(), b = target.getBoundingClientRect();
      if (!b.height) return 0;
      // On a zoomed page the measured boxes are in screen pixels but the transform is in page pixels
      var k = (word.offsetWidth && a.width / word.offsetWidth) || 1;
      var dx = ((b.left + b.width / 2) - (a.left + a.width / 2)) / k, dy = ((b.top + b.height / 2) - (a.top + a.height / 2)) / k, s = b.height / a.height;
      word.getBoundingClientRect();
      word.style.transition = 'transform .9s cubic-bezier(.65, 0, .25, 1)';
      word.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
      return 900;
    }
    function go() {
      if (done) return; done = true;
      var wait = Math.max(0, MIN - (Date.now() - start));
      setTimeout(function () {
        try { sessionStorage.setItem('mh-intro', '1'); } catch (e) {}
        var t = fly();
        pre.classList.add('is-leaving');
        d.classList.add('mh-intro-out');
        setTimeout(function () { d.classList.add('mh-logo-landed'); pre.remove(); }, t || 650);
      }, wait);
    }
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    setTimeout(go, 3500); // never hold a slow page longer than this
  })();


  // Feedback button: turn white whenever the background behind it is teal or dark (footer, teal sections)
  (function () {
    var fab = document.querySelector('.mh-fab');
    if (!fab || !document.elementsFromPoint) return;
    function rgbOf(el) {
      var cs = getComputedStyle(el), c = cs.backgroundColor, m = c.match(/rgba?\(([^)]+)\)/);
      if (m) { var v = m[1].split(',').map(parseFloat); if (v.length < 4 || v[3] > 0.5) return v; }
      var g = cs.backgroundImage.match(/rgba?\(([^)]+)\)/);
      if (g) { var w = g[1].split(',').map(parseFloat); if (w.length < 4 || w[3] > 0.5) return w; }
      if (/#[0-9a-f]{6}/i.test(cs.backgroundImage)) { var h = cs.backgroundImage.match(/#([0-9a-f]{6})/i)[1]; return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; }
      return null;
    }
    function check() {
      var r = fab.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dark = false;
      var els = document.elementsFromPoint(x, y);
      for (var i = 0; i < els.length; i++) {
        if (els[i] === fab || fab.contains(els[i])) continue;
        var c = rgbOf(els[i]);
        if (c) { var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]); dark = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 < 0.6 || (mx - mn > 90 && els[i].offsetWidth > window.innerWidth * 0.4); break; }
      }
      fab.classList.toggle('on-footer', dark);
    }
    var t; function soon() { clearTimeout(t); t = setTimeout(check, 60); }
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    check();
  })();

  // Phone menu
  var burger = document.querySelector('.mh-burger');
  var drawer = document.getElementById('mh-drawer');
  if (burger && drawer) {
    // Open and close with a slide: the lines turn into an X, the panel grows, the links fade in
    var closeTimer;
    function setMenu(open) {
      clearTimeout(closeTimer);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', isBMMenu ? (open ? 'Tutup menu' : 'Buka menu') : (open ? 'Close menu' : 'Open menu'));
      if (open) {
        drawer.hidden = false;
        void drawer.offsetHeight; // let the browser draw the closed state first so the opening animates
        drawer.classList.add('is-open');
      } else {
        drawer.classList.remove('is-open');
        closeTimer = setTimeout(function () { drawer.hidden = true; }, 340);
      }
    }
    var isBMMenu = document.documentElement.lang === 'ms';
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
  }

  // For you dropdown: hover on desktop, tap to open on touch, closes on outside tap or Escape
  document.querySelectorAll('.mh-dd').forEach(function (dd) {
    var btn = dd.querySelector('.mh-dd-btn');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !dd.classList.contains('is-open');
      dd.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) { dd.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { dd.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
  });

  // Language: English pages live in site/, Bahasa Malaysia pages in site/bm/ with the same file names
  var isBM = document.documentElement.lang === 'ms';
  (function () {
    var file = location.pathname.split('/').pop() || 'index.html';
    var enHref = isBM ? '../' + file : file, bmHref = isBM ? file : 'bm/' + file;
    document.querySelectorAll('.mh-lang button').forEach(function (btn) {
      var mine = (btn.dataset.lang === 'bm') === isBM;
      btn.setAttribute('aria-pressed', mine ? 'true' : 'false');
      btn.addEventListener('click', function () { if (!mine) location.href = btn.dataset.lang === 'bm' ? bmHref : enHref; });
    });
    var foot = document.querySelectorAll('.mh-footer [role="group"] a');
    if (foot.length === 2) {
      foot[0].setAttribute('href', enHref); foot[1].setAttribute('href', bmHref);
      if (isBM) { var s0 = foot[0].getAttribute('style'); foot[0].setAttribute('style', foot[1].getAttribute('style')); foot[1].setAttribute('style', s0); }
      foot[isBM ? 1 : 0].setAttribute('aria-current', 'true');
    }
  })();

  // Links with no page yet
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]');
    if (!a) return;
    e.preventDefault();
    var nm = a.textContent.trim().replace(/\s+/g, ' ').slice(0, 40);
    toast(isBM ? 'Halaman "' + nm + '" belum siap lagi.' : '"' + nm + '" page is not built yet.');
  });

  // Home: feature tabs
  var dataEl = document.getElementById('mh-tabs');
  if (dataEl) {
    var tabs = JSON.parse(dataEl.textContent);
    var on = 'background: #00A3B8; color: #FFFFFF; border: 1px solid #0B4F56';
    var off = 'background: #FFFFFF; color: #18222C; border: 1px solid #D5E2E2';
    var buttons = [].slice.call(document.querySelectorAll('[data-tab]'));
    // Phones: one card under the icon row shows the selected feature's text (hidden on desktop by CSS)
    var detail = null;
    if (buttons.length) { detail = document.createElement('div'); detail.className = 'mh-ft-detail'; detail.setAttribute('aria-live', 'polite'); buttons[0].parentNode.parentNode.insertBefore(detail, buttons[0].parentNode.nextSibling); var b0 = buttons[0].querySelector('.mh-ft-body'); detail.innerHTML = b0 ? b0.innerHTML : ''; }
    var current = 0, userPicked = false, timer = null;
    function show(i) {
      current = i;
      var t = tabs[i];
      buttons.forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      if (detail) { var body = buttons[i].querySelector('.mh-ft-body'); detail.innerHTML = body ? body.innerHTML : ''; }
      var vid = document.querySelector('[data-cur="vid"]');
      if (vid) { vid.style.opacity = '0'; setTimeout(function () { vid.poster = t.img; vid.src = t.vid; vid.setAttribute('aria-label', t.alt); var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); vid.style.opacity = '1'; }, 180); }
    }
    var vid0 = document.querySelector('[data-cur="vid"]');
    if (vid0) vid0.style.transition = 'opacity .18s ease';
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { userPicked = true; clearInterval(timer); show(+btn.dataset.tab); });
    });
    // Move to the next feature every 7 seconds until someone picks one
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && buttons.length) {
      timer = setInterval(function () { if (!userPicked && !document.hidden) show((current + 1) % buttons.length); }, 7000);
    }
  }

  // Home: FAQ (one open at a time)
  var faqBtns = document.querySelectorAll('[data-faq]');
  faqBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var opening = btn.getAttribute('aria-expanded') !== 'true';
      faqBtns.forEach(function (b) {
        var open = b === btn && opening;
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        var sign = b.querySelector('.mh-sign');
        if (sign) sign.textContent = open ? '−' : '+';
        var card = b.closest('[data-faq-card]');
        if (card) {
          card.style.background = open ? '#F4FBFC' : '#FFFFFF';
          card.style.borderColor = open ? '#BFE9EE' : '#E2EBEB';
          card.style.boxShadow = open ? '0 22px 44px -30px rgba(11, 79, 86, 0.45)' : 'none';
        }
        var icon = b.querySelector('[data-faq-icon]');
        if (icon) {
          icon.style.background = open ? '#00A3B8' : '#EEF5F5';
          icon.style.color = open ? '#FFFFFF' : '#0B4F56';
          icon.style.transform = open ? 'rotate(180deg)' : 'none';
        }
        var panel = b.parentElement.querySelector('[data-faq-panel]');
        if (panel) panel.hidden = !open;
      });
    });
  });

  // For families: question cards (one open at a time)
  var accBtns = document.querySelectorAll('[data-acc]');
  accBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var opening = btn.getAttribute('aria-expanded') !== 'true';
      accBtns.forEach(function (b) {
        var open = b === btn && opening;
        var card = b.closest('[data-acc-card]');
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        card.style.borderColor = open ? '#17CBD9' : '#E2EBEB';
        card.style.boxShadow = open ? '0 18px 40px -20px rgba(11, 79, 86, 0.35)' : 'none';
        var sign = b.querySelector('[data-acc-sign]');
        sign.style.background = open ? '#E0213F' : '#F1F5F5';
        sign.style.color = open ? '#FFFFFF' : '#0B4F56';
        sign.style.transform = open ? 'rotate(45deg)' : 'none';
        var panel = card.querySelector('[data-acc-panel]');
        if (panel) panel.hidden = !open;
      });
    });
  });

  // Home: before and after slider (drag, keys, and one gentle sweep when it first comes into view)
  document.querySelectorAll('[data-compare]').forEach(function (box) {
    var after = box.querySelector('[data-after]'), handle = box.querySelector('[data-handle]');
    var pos = 50, touched = false;
    function set(p) {
      pos = Math.max(0, Math.min(100, p));
      after.style.clipPath = 'inset(0 0 0 ' + pos + '%)';
      handle.style.left = pos + '%';
      handle.setAttribute('aria-valuenow', Math.round(pos));
    }
    function fromEvent(e) {
      var r = box.getBoundingClientRect();
      set((e.clientX - r.left) / r.width * 100);
    }
    var dragging = false;
    box.addEventListener('pointerdown', function (e) { dragging = true; touched = true; box.setPointerCapture(e.pointerId); fromEvent(e); });
    box.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    box.addEventListener('pointerup', function () { dragging = false; });
    box.addEventListener('pointercancel', function () { dragging = false; });
    handle.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { touched = true; set(pos - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { touched = true; set(pos + 5); e.preventDefault(); }
    });
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        if (touched) return;
        set(94);
        var t0 = null;
        function step(t) {
          if (touched) return;
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / 1600), ease = 1 - Math.pow(1 - k, 3);
          set(94 - 44 * ease);
          if (k < 1) requestAnimationFrame(step);
        }
        setTimeout(function () { requestAnimationFrame(step); }, 350);
      }, { threshold: 0.45 });
      io.observe(box);
    }
  });

  // Home explainer video: the play button starts it with sound and shows the normal controls
  document.querySelectorAll('[data-explainer]').forEach(function (box) {
    var v = box.querySelector('video'), btn = box.querySelector('[data-explainer-play]');
    if (!v || !btn) return;
    btn.addEventListener('click', function () {
      v.controls = true;
      btn.hidden = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () { btn.hidden = false; });
    });
    v.addEventListener('ended', function () { v.controls = false; v.load(); btn.hidden = false; });
  });

  // Phones: turn the Home step cards and AI cards into swipe carousels with dots
  var SLIDERS = [
    '#steps div[style*="minmax(300px"]', '#ai div[style*="minmax(300px"]',
    'body[data-page="features"] main div[style*="repeat(auto-fit, minmax(300px, 1fr))"]',
    '.fam-bento', '.fam-feat', 'main div[style*="repeat(auto-fit, minmax(230px, 1fr))"]',
    '.pv-grid', 'main ol[style*="repeat(auto-fit, minmax(240px"]', '.ab-why', '.ab-vals'
  ];
  var tracks = [];
  SLIDERS.forEach(function (sel) { document.querySelectorAll(sel).forEach(function (t) { if (tracks.indexOf(t) < 0) tracks.push(t); }); });
  tracks.forEach(function (track) {
    if (track.children.length < 2 || track.closest('form')) return;
    track.classList.add('mh-slide');
    var dots = document.createElement('div');
    dots.className = 'mh-dots';
    var items = Array.prototype.slice.call(track.children);
    items.forEach(function (it, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', (isBM ? 'Kad ' : 'Card ') + (i + 1));
      b.addEventListener('click', function () { track.scrollTo({ left: it.offsetLeft - (track.clientWidth - it.clientWidth) / 2, behavior: 'smooth' }); });
      dots.appendChild(b);
    });
    track.parentNode.insertBefore(dots, track.nextSibling);
    var sec = track.closest('section');
    if (sec && /#00A3B8|#00a3b8|#1CC3D6|#2CD0E2/.test(sec.getAttribute('style') || '')) dots.classList.add('on-dark');
    function mark() {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = 1e9;
      items.forEach(function (it, i) { var d = Math.abs(it.offsetLeft + it.clientWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
      Array.prototype.forEach.call(dots.children, function (b, i) { b.setAttribute('aria-current', i === best ? 'true' : 'false'); });
    }
    track.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true });
    mark();
  });

  // Forms. Contact and Feedback send through FormSubmit (action="https://formsubmit.co/<email>", set in
  // tools/build_site.py). Until that email is set, and for every other form, nothing is sent.
  document.querySelectorAll('form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var action = form.getAttribute('action') || '';
      if (!/formsubmit\.co\//.test(action) || /FORM_EMAIL/.test(action)) {
        toast(isBM ? 'Terima kasih. Borang ini belum disambungkan, jadi tiada apa-apa yang dihantar.' : 'Thanks. This form is not connected yet, so nothing was sent.');
        form.reset();
        return;
      }
      var honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) { form.reset(); return; }
      var data = {};
      new FormData(form).forEach(function (v, k) {
        if (k === '_honey' || v === '') return;
        data[k] = k in data ? data[k] + ', ' + v : v;
      });
      data['Language'] = isBM ? 'Bahasa Malaysia' : 'English';
      data['Sent from'] = location.href.split('#')[0];
      var btn = form.querySelector('[type="submit"]'), label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = isBM ? 'Menghantar…' : 'Sending…'; }
      var feedback = form.getAttribute('data-fs') === 'feedback';
      fetch(action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (String(res.success) !== 'true') throw new Error(res.message || 'not sent');
        toast(feedback
          ? (isBM ? 'Terima kasih. Maklum balas anda telah dihantar.' : 'Thank you. Your feedback has been sent.')
          : (isBM ? 'Terima kasih. Mesej anda telah dihantar. Kami akan membalas dalam masa dua hari bekerja.' : 'Thanks. Your message has been sent. We reply within two working days.'));
        form.reset();
      }).catch(function () {
        toast(isBM ? 'Maaf, borang tidak dapat dihantar. Sila cuba lagi, atau e-mel amira@myhero.care.' : 'Sorry, that did not send. Please try again, or email amira@myhero.care.');
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  });
})();
