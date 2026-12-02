/* Li-Tsai Chen portfolio — small vanilla script.
   - language toggle (中 / EN), remembered in localStorage
   - project detail "pages" via URL hash: #coffee, #fivesense, #gallery, #mindthegap
   - AI Dreamscape "load more", career-map lightbox */
(function () {
  var root = document.documentElement;
  var PROJECT_VIEWS = ['coffee', 'fivesense', 'gallery', 'mindthegap'];

  /* ---------- language ---------- */
  function setLang(lang, remember) {
    root.lang = lang === 'en' ? 'en' : 'zh-Hant';
    var specs = document.querySelector('.ltc-specs');
    if (specs) {
      specs.classList.toggle('is-en', lang === 'en');
      specs.classList.toggle('is-zh', lang !== 'en');
    }
    document.querySelectorAll('.ltc-specs .b-zh').forEach(function (b) { b.setAttribute('aria-pressed', lang !== 'en'); });
    document.querySelectorAll('.ltc-specs .b-en').forEach(function (b) { b.setAttribute('aria-pressed', lang === 'en'); });
    if (remember) { try { localStorage.setItem('ltc-lang-v2', lang); } catch (e) {} }
  }

  /* ---------- views ---------- */
  function currentView() {
    var h = location.hash.replace('#', '');
    return PROJECT_VIEWS.indexOf(h) >= 0 ? h : 'home';
  }
  function showView(view) {
    document.querySelectorAll('x-view').forEach(function (v) {
      v.hidden = v.getAttribute('data-view') !== view;
    });
    buildSecNav(view);
  }

  /* ---------- project side nav (one line per section) ---------- */
  var ZH_NAMES = { 'Context': '背景', 'My Role': '我的角色', 'Process': '過程', 'Outcome & Reflection': '成果與反思' };
  var secNav = document.createElement('nav');
  secNav.className = 'ltc-secnav';
  secNav.setAttribute('aria-label', 'Sections');
  document.body.appendChild(secNav);
  var secList = [];

  function buildSecNav(view) {
    secNav.innerHTML = '';
    secList = [];
    if (view === 'home') { secNav.hidden = true; return; }
    var box = document.querySelector('x-view[data-view="' + view + '"]');
    box.querySelectorAll('section[data-label]').forEach(function (sec) {
      var name = (sec.getAttribute('data-label').split('·')[1] || '').trim();
      if (!name || name === 'Hero') return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ltc-secnav-item';
      btn.setAttribute('aria-label', name);
      btn.innerHTML = '<span class="ltc-secnav-line"></span><span class="ltc-secnav-label">' +
        '<x-zh>' + (ZH_NAMES[name] || name) + '</x-zh><x-en>' + name.toUpperCase() + '</x-en></span>';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      secNav.appendChild(btn);
      secList.push({ sec: sec, btn: btn });
    });
    secNav.hidden = secList.length === 0;
    updateSecNav();
  }
  function updateSecNav() {
    if (!secList.length) return;
    var mark = window.innerHeight * 0.4, active = 0;
    secList.forEach(function (s, i) { if (s.sec.getBoundingClientRect().top <= mark) active = i; });
    /* at the very bottom, the last section counts as reached */
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) active = secList.length - 1;
    secList.forEach(function (s, i) {
      s.btn.classList.toggle('is-active', i === active);
      if (i === active) s.btn.setAttribute('aria-current', 'true'); else s.btn.removeAttribute('aria-current');
    });
  }
  var secTick = false;
  window.addEventListener('scroll', function () {
    if (secTick) return;
    secTick = true;
    requestAnimationFrame(function () { secTick = false; updateSecNav(); });
  }, { passive: true });
  window.addEventListener('resize', updateSecNav);
  function openView(view) {
    if (location.hash !== '#' + view) history.pushState(null, '', '#' + view);
    showView(view);
    window.scrollTo(0, 0);
  }
  function goHomeAndScroll(id) {
    var wasHome = currentView() === 'home';
    if (!wasHome) history.pushState(null, '', location.pathname + location.search);
    showView('home');
    setTimeout(function () {
      if (id === '__bottom') {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      } else {
        var el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: wasHome ? 'smooth' : 'auto', block: 'start' });
      }
    }, 30);
  }

  /* ---------- dreamscape + map ---------- */
  function toggleDream(btn) {
    var open = root.classList.toggle('dream-open');
    if (btn) btn.setAttribute('aria-expanded', open);
  }
  function setMap(open) { root.classList.toggle('map-open', open); }

  var actions = {
    setZh: function () { setLang('zh', true); },
    setEn: function () { setLang('en', true); },
    goAbout: function () { goHomeAndScroll('about'); },
    goProjects: function () { goHomeAndScroll('projects'); },
    goDiscover: function () { goHomeAndScroll('discover'); },
    goContact: function () { goHomeAndScroll('__bottom'); },
    openCoffee: function () { openView('coffee'); },
    openFiveSense: function () { openView('fivesense'); },
    openGallery: function () { openView('gallery'); },
    openGap: function () { openView('mindthegap'); },
    toggleDream: function (el) { toggleDream(el); },
    openMap: function () { setMap(true); },
    closeMap: function () { setMap(false); }
  };

  /* ---------- projects dropdown on touch / narrow screens ---------- */
  var tapMenu = window.matchMedia('(max-width: 720px), (hover: none)');
  function closeMenus() {
    document.querySelectorAll('.ltc-dd.is-open').forEach(function (d) { d.classList.remove('is-open'); });
  }

  document.addEventListener('click', function (e) {
    var dd = e.target.closest('.ltc-dd');
    if (tapMenu.matches && dd && !e.target.closest('.ltc-dd-menu')) {
      e.preventDefault();
      e.stopPropagation();
      dd.classList.toggle('is-open');
      return;
    }
    closeMenus();
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var fn = actions[el.getAttribute('data-action')];
    if (!fn) return;
    e.preventDefault();
    e.stopPropagation();
    if (el.blur) el.blur();
    fn(el);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMap(false);
  });
  window.addEventListener('popstate', function () { showView(currentView()); window.scrollTo(0, 0); });

  /* ---------- init ---------- */
  var saved = null;
  try { saved = localStorage.getItem('ltc-lang-v2'); } catch (e) {}
  setLang(saved === 'zh' ? 'zh' : 'en');
  showView(currentView());
})();
