// Pulse website: language, live download links from latest.json, loader, scroll state for the 3D scene.
(() => {
  const REPO = 'SYQD1/pulse';
  const MANIFEST = `https://raw.githubusercontent.com/${REPO}/main/latest.json`;
  const DL = `https://github.com/${REPO}/releases/download/`;
  // Used until latest.json arrives (or if it can't be reached).
  const FALLBACK = {
    android: { versionName: '1.11.2', tag: 'v1.11.2', files: { standard: 'Pulse-1.11.2.apk', oldPhone: 'Pulse-Old-Phone-1.11.2.apk', tv: 'Pulse-TV-1.11.2.apk' } },
    desktop: { version: '1.7.3', tag: 'v1.7.3-pc', file: 'Pulse-Setup-1.7.3.exe' },
  };

  // ---------------------------------------------------------------- language
  const EN = {
    'nav.features': 'Features', 'nav.devices': 'Devices', 'nav.download': 'Download',
    'hero.badge': 'Free · No ads · No account',
    'hero.title1': 'Your music,', 'hero.title2': 'on every screen',
    'hero.lead': 'Search any song and play it instantly, download it for offline listening, and keep your library with you on your phone, TV and PC.',
    'hero.cta': 'Download Pulse', 'hero.all': 'All versions', 'hero.scroll': 'Scroll',
    'feat.eyebrow': 'Sound', 'feat.title': 'Everything you need to listen',
    'f1.t': 'Fast search', 'f1.d': 'Any song or artist, playing within seconds.',
    'f2.t': 'Offline', 'f2.d': 'Download a song or a whole playlist and listen anywhere.',
    'f3.t': 'Shared playlists', 'f3.d': 'Make a playlist with friends. Everyone adds, everyone sees it.',
    'f4.t': 'Lyrics', 'f4.d': 'Synced lyrics, line by line.',
    'f5.t': 'Import playlists', 'f5.d': 'Paste a Spotify or YouTube playlist link and it’s added.',
    'f6.t': 'History like YouTube', 'f6.d': 'Newest first, grouped by day — and drag to reorder your songs.',
    'dev.eyebrow': 'Everywhere', 'dev.title': 'One library. Every screen.',
    'dev.sub': 'Pair your phone with your PC or TV once, and everything syncs by itself on Wi-Fi.',
    'dev.phone': 'Phone', 'dev.phoneD': 'Android 7 and newer', 'dev.pc': 'Computer', 'dev.pcD': 'Windows 10 & 11', 'dev.tv': 'TV', 'dev.tvD': 'Android TV, with the remote',
    'dev.c1': '“Playing on” bar for the other device', 'dev.c2': 'Control your PC from your phone', 'dev.c3': 'Cast to the TV', 'dev.c4': 'Automatic updates',
    'scr.eyebrow': 'The app', 'scr.title': 'Simple, fast and beautiful',
    'scr.home': 'Home', 'scr.np': 'Now playing', 'scr.lists': 'Playlists', 'scr.settings': 'Settings', 'scr.search': 'Search',
    'scr.note': 'Songs and covers in the screenshots are examples only.',
    'dl.eyebrow': 'Download', 'dl.title': 'Pick your device',
    'dl.sub': 'Direct download of the latest version. Already have Pulse? Install over it and your library stays.',
    'dl.pc': 'Windows PC', 'dl.pcReq': 'Windows 10 & 11 · 64-bit', 'dl.btnExe': 'EXE',
    'dl.apk': 'Android phone', 'dl.apkReq': 'Android 8 and newer',
    'dl.tv': 'Android TV', 'dl.tvReq': 'Android 9 and newer · remote',
    'dl.old': 'Older phones', 'dl.oldReq': 'Android 7',
    'dl.iosReq': 'We’re working on it', 'dl.soon': 'Soon', 'dl.all': 'All previous versions on GitHub →',
    'dl.rec': 'For you',
    'ins.phone': 'Phone', 'ins.tv': 'TV', 'ins.pc': 'PC',
    'ins.p1': 'Download the APK and open it.', 'ins.p2': 'If it says “not allowed”, turn on “Allow from this source” and go back.', 'ins.p3': 'Tap Install. Done.',
    'ins.t1': 'Copy the Pulse-TV file to your TV with a USB stick or the Send Files to TV app.', 'ins.t2': 'Turn on “Unknown sources” in the TV’s security settings.', 'ins.t3': 'Open the file and install. Pulse shows up on the TV home screen.',
    'ins.c1': 'Download Pulse-Setup and run it.', 'ins.c2': 'If the blue Windows warning appears: More info → Run anyway.', 'ins.c3': 'Click Install, then Open Pulse.',
    'q1': 'Do I need an account or a subscription?', 'a1': 'No. It’s completely free, with no sign-up and no ads, and your data stays on your device.',
    'q2': 'Will updating delete my library?', 'a2': 'No. Updates install over the old version and everything stays: liked songs, playlists and downloads.',
    'q3': 'How do I pair my phone with my PC?', 'a3': 'On the phone: Settings → Computers & TVs → Pair. On the PC: the cast button next to the volume, then type the code. Both must be on the same Wi-Fi.',
    'q4': 'Why does Windows show a warning?', 'a4': 'Because the app isn’t signed with a paid certificate. It’s safe: click More info, then Run anyway.',
    'q5': 'When is the iPhone version coming?', 'a5': 'We’re working on it. It will be on this page as soon as it’s ready.',
    'foot.text': 'A music player for your phone, TV and PC.', 'foot.classic': 'Classic design',
    'meta.version': 'Version',
    'smart.pc': 'Download for Windows', 'smart.android': 'Download for Android', 'smart.old': 'Download for Android 7', 'smart.ios': 'iPhone version coming soon',
    'title': 'Pulse — Your music, on every screen',
  };
  const AR = { 'dl.rec': 'لجهازك', 'meta.version': 'النسخة',
    'smart.pc': 'حمّل للويندوز', 'smart.android': 'حمّل للأندرويد', 'smart.old': 'حمّل لأندرويد 7', 'smart.ios': 'نسخة الآيفون قريباً',
    'title': 'Pulse — موسيقاك بكل شاشة' };
  // Arabic text lives in the HTML; remember it so switching back restores it.
  document.querySelectorAll('[data-i18n]').forEach(el => { if (!(el.dataset.i18n in AR)) AR[el.dataset.i18n] = el.textContent; });

  const urlLang = new URLSearchParams(location.search).get('lang');
  let lang = (urlLang === 'ar' || urlLang === 'en') ? urlLang
    : localStorage.getItem('pulse-site-lang') || ((navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en');
  const tr = (k) => (lang === 'en' ? EN : AR)[k] ?? AR[k] ?? k;

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
    document.title = tr('title');
    document.getElementById('langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    document.querySelectorAll('.dl.recommended').forEach(el => el.dataset.rec = tr('dl.rec'));
    updateSmart();
    window.dispatchEvent(new CustomEvent('pulse:lang', { detail: lang }));
  }
  document.getElementById('langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    localStorage.setItem('pulse-site-lang', lang);
    applyLang();
  });

  // ---------------------------------------------------------------- downloads
  const links = {};
  const ua = navigator.userAgent;
  const androidMatch = ua.match(/Android\s+(\d+)/i);
  const device = /iPhone|iPad|iPod/i.test(ua) ? 'ios'
    : androidMatch ? (/TV|AFT|BRAVIA|SMART-TV/i.test(ua) ? 'tv' : (+androidMatch[1] < 8 ? 'oldPhone' : 'standard'))
    : 'pc';
  const fmtSize = (b) => b ? (b / 1048576).toFixed(b > 100 * 1048576 ? 0 : 1) + ' MB' : '';

  function fill(m) {
    const a = m.android || FALLBACK.android, d = m.desktop || FALLBACK.desktop;
    links.pc = { url: DL + d.tag + '/' + d.file, ver: d.version, tag: d.tag, file: d.file };
    for (const k of ['standard', 'oldPhone', 'tv']) {
      const file = (a.files || {})[k];
      if (file) links[k] = { url: DL + a.tag + '/' + file, ver: a.versionName, tag: a.tag, file };
    }
    for (const [k, v] of Object.entries(links)) {
      document.querySelectorAll(`[data-dl="${k}"]`).forEach(el => { el.href = v.url; el.setAttribute('download', ''); });
      const card = document.querySelector(`.dl[data-key="${k}"]`);
      if (card) card.querySelector('.ver').textContent = 'v' + v.ver;
    }
    const rec = document.querySelector(`.dl[data-key="${device}"]`);
    if (rec) { rec.classList.add('recommended'); rec.dataset.rec = tr('dl.rec'); }
    updateSmart();
    loadSizes();
  }

  async function loadSizes() {
    const tags = [...new Set(Object.values(links).map(v => v.tag))];
    for (const tag of tags) {
      try {
        const r = await fetch(`https://api.github.com/repos/${REPO}/releases/tags/${encodeURIComponent(tag)}`);
        if (!r.ok) continue;
        const rel = await r.json();
        for (const [k, v] of Object.entries(links)) {
          if (v.tag !== tag) continue;
          const asset = (rel.assets || []).find(x => x.name === v.file);
          const card = document.querySelector(`.dl[data-key="${k}"]`);
          if (asset && card) { v.size = asset.size; card.querySelector('.size').textContent = fmtSize(asset.size); }
        }
      } catch (_) { /* sizes are optional */ }
    }
    updateSmart();
  }

  function updateSmart() {
    const btn = document.getElementById('smartBtn'), label = document.getElementById('smartLabel'), meta = document.getElementById('smartMeta');
    if (!btn) return;
    if (device === 'ios') { label.textContent = tr('smart.ios'); btn.href = '#download'; meta.textContent = ''; return; }
    const l = links[device];
    label.textContent = tr(device === 'pc' ? 'smart.pc' : device === 'oldPhone' ? 'smart.old' : 'smart.android');
    if (l) {
      btn.href = l.url;
      meta.textContent = `${tr('meta.version')} ⁦${l.ver}${l.size ? ' · ' + fmtSize(l.size) : ''}⁩`;
    }
  }

  fill({});
  fetch(MANIFEST + '?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(m => { if (m) fill(m); }).catch(() => {});

  // ---------------------------------------------------------------- loader
  const ring = document.getElementById('ring');
  const BARS = 60;
  for (let i = 0; i < BARS; i++) {
    const b = document.createElement('i');
    b.style.transform = `rotate(${(360 / BARS) * i}deg)`;
    ring.appendChild(b);
  }
  const bars = [...ring.children];
  const countEl = document.getElementById('count');
  let shown = 0, target = 0, finished = false;
  // scene.js reports real progress; the counter eases towards it.
  window.pulseLoad = (p) => { target = Math.max(target, Math.min(1, p)); };
  const tick = () => {
    shown += (target - shown) * 0.08 + 0.002;
    if (shown > target) shown = target;
    const pct = Math.round(shown * 100);
    countEl.textContent = String(pct).padStart(3, '0');
    const lit = Math.round(shown * BARS);
    bars.forEach((b, i) => {
      const on = i < lit;
      b.classList.toggle('on', on);
      b.style.height = on ? (14 + Math.abs(Math.sin(i * 0.9 + performance.now() / 260)) * 10) + 'px' : '14px';
    });
    if (shown >= 0.999 && !finished) { finished = true; setTimeout(finish, 250); }
    if (!finished) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  function finish() {
    document.getElementById('loader').classList.add('done');
    document.body.classList.remove('loading');
    document.body.classList.add('ready');
    revealVisible();
    window.dispatchEvent(new Event('pulse:ready'));
  }
  // Never get stuck behind the loader (no WebGL, slow network, module error).
  setTimeout(() => { if (target < 1) { document.body.classList.add('no-gl-maybe'); target = 1; } }, 9000);
  window.pulseNoGL = () => { document.body.classList.add('no-gl'); target = 1; };

  // ---------------------------------------------------------------- scroll state for the scene
  const panels = [...document.querySelectorAll('[data-scene]')];
  const bar = document.getElementById('progressBar');
  const num = document.getElementById('sceneNum');
  const navLinks = [...document.querySelectorAll('#links a')];
  // window.pulseScroll.t: 0 = hero … 4 = download, fractional while between sections.
  window.pulseScroll = { t: 0, p: 0 };
  function onScroll() {
    const y = scrollY + innerHeight * 0.5;
    let t = 0;
    for (let i = 0; i < panels.length; i++) {
      const top = panels[i].offsetTop, h = panels[i].offsetHeight;
      if (y >= top) t = i + Math.min(1, (y - top) / h);
    }
    // Hold each scene while its section fills the screen, blend only near the edges.
    const base = Math.floor(t), f = t - base;
    const eased = f < 0.55 ? 0 : (f - 0.55) / 0.45;
    window.pulseScroll.t = Math.min(panels.length - 1, base + eased * eased * (3 - 2 * eased));
    const max = document.documentElement.scrollHeight - innerHeight;
    window.pulseScroll.p = max > 0 ? scrollY / max : 0;
    bar.style.width = (window.pulseScroll.p * 100).toFixed(2) + '%';
    const idx = Math.min(panels.length, Math.round(window.pulseScroll.t) + 1);
    num.textContent = String(idx).padStart(2, '0');
    const activeId = panels[Math.round(window.pulseScroll.t)]?.id;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + activeId));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // ---------------------------------------------------------------- reveals, tabs
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting && document.body.classList.contains('ready')) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  function revealVisible() {
    document.querySelectorAll('.reveal:not(.in)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92 && r.bottom > 0) el.classList.add('in');
    });
  }
  addEventListener('scroll', () => { if (document.body.classList.contains('ready')) revealVisible(); }, { passive: true });

  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.pane').forEach(p => p.classList.toggle('active', p.dataset.pane === tab.dataset.tab));
  }));
  const startTab = device === 'pc' ? 'pc' : device === 'tv' ? 'tv' : 'phone';
  document.querySelector(`.tab[data-tab="${startTab}"]`)?.click();

  applyLang();
})();
