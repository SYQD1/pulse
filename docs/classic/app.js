// Pulse website: language switch, live download links from latest.json, small animations.
(() => {
  const REPO = 'SYQD1/pulse';
  const MANIFEST = `https://raw.githubusercontent.com/${REPO}/main/latest.json`;
  const DL = `https://github.com/${REPO}/releases/download/`;
  // Used until latest.json arrives (or if it can't be reached).
  const FALLBACK = {
    android: { versionName: '1.21.0', tag: 'v1.21.0', files: { standard: 'Pulse-1.21.0.apk', oldPhone: 'Pulse-Old-Phone-1.21.0.apk', tv: 'Pulse-TV-1.21.0.apk' } },
    desktop: { version: '1.12.1', tag: 'v1.12.1-pc', file: 'Pulse-Setup-1.12.1.exe' },
  };

  // ---------------------------------------------------------------- language
  const EN = {
    'nav.features': 'Features', 'nav.screens': 'Screenshots', 'nav.download': 'Download', 'nav.faq': 'FAQ', 'nav.get': 'Get Pulse',
    'hero.badge': 'Free · No ads · No account',
    'hero.title1': 'Your music,', 'hero.title2': 'everywhere',
    'hero.lead': 'Search any song and play it instantly, download it for offline listening, and keep your library with you on your phone, TV and PC.',
    'hero.cta': 'Download Pulse', 'hero.all': 'All versions',
    'hero.card1': 'Now playing', 'hero.card1s': 'Golden Hour · Nova', 'hero.card2': 'Saved for offline', 'hero.card2s': '12 songs',
    'stats.devices': 'Device types', 'stats.ads': 'Ads', 'stats.free': 'Free', 'stats.lang': 'Languages',
    'feat.eyebrow': 'Features', 'feat.title': 'Everything you need to listen',
    'f1.t': 'Fast search', 'f1.d': 'Any song or artist, playing within seconds.',
    'f2.t': 'Offline', 'f2.d': 'Download a song or a whole playlist and listen anywhere.',
    'f3.t': 'Phone ↔ PC sync', 'f3.d': 'A 6-digit code on the same Wi-Fi. Nothing is ever deleted.',
    'f4.t': 'Lyrics', 'f4.d': 'Synced lyrics, line by line.',
    'f5.t': 'Import playlists', 'f5.d': 'Paste a Spotify or YouTube playlist link and it’s added.',
    'f6.t': 'Made for TV', 'f6.d': 'Works with the remote on Android TV.',
    'f7.t': 'Automatic updates', 'f7.d': 'Pulse tells you when a new version is out and updates in one tap.',
    'f8.t': 'Dark & gold', 'f8.d': 'Smooth animations and full Arabic right-to-left support.',
    'scr.eyebrow': 'Screenshots', 'scr.title': 'Simple, fast and beautiful',
    'scr.np': 'Now playing', 'scr.search': 'Search', 'scr.lists': 'Playlists', 'scr.liked': 'Liked songs', 'scr.update': 'Updates', 'scr.settings': 'Settings',
    'scr.note': 'Songs and covers in the screenshots are examples only.',
    'dl.eyebrow': 'Download', 'dl.title': 'Pick your device',
    'dl.sub': 'Direct download of the latest version. Already have Pulse? Install over it and your library stays.',
    'dl.pc': 'Windows PC', 'dl.pcReq': 'Windows 10 & 11 · 64-bit', 'dl.btnExe': 'Download EXE',
    'dl.apk': 'Android phone', 'dl.apkReq': 'Android 8 and newer', 'dl.btnApk': 'Download APK',
    'dl.tv': 'Android TV', 'dl.tvReq': 'Android 9 and newer · remote',
    'dl.old': 'Older phones', 'dl.oldReq': 'Android 7',
    'dl.iosReq': 'We’re working on it', 'dl.soon': 'Soon', 'dl.all': 'All previous versions on GitHub →',
    'dl.rec': 'For your device',
    'ins.eyebrow': 'Install', 'ins.title': 'Three steps and you’re done',
    'ins.phone': 'Phone', 'ins.tv': 'TV', 'ins.pc': 'PC',
    'ins.p1': 'Download the APK and open it.', 'ins.p2': 'If it says “not allowed”, turn on “Allow from this source” and go back.', 'ins.p3': 'Tap Install. Done.',
    'ins.t1': 'Copy the Pulse-TV file to your TV with a USB stick or the Send Files to TV app.', 'ins.t2': 'Turn on “Unknown sources” in the TV’s security settings.', 'ins.t3': 'Open the file and install. Pulse shows up on the TV home screen.',
    'ins.c1': 'Download Pulse-Setup and run it.', 'ins.c2': 'If the blue Windows warning appears: More info → Run anyway.', 'ins.c3': 'Click Install and Pulse opens by itself.',
    'faq.eyebrow': 'FAQ', 'faq.title': 'Questions',
    'q1': 'Do I need an account or a subscription?', 'a1': 'No. It’s completely free, with no sign-up and no ads, and your data stays on your device.',
    'q2': 'Will updating delete my library?', 'a2': 'No. Updates install over the old version and everything stays: liked songs, playlists and downloads.',
    'q3': 'How do I sync my phone with my PC?', 'a3': 'On the PC: Settings → Sync. On the phone: Settings → Sync with computer, then type the code. Both must be on the same Wi-Fi.',
    'q4': 'Why does Windows show a warning?', 'a4': 'Because the app isn’t signed with a paid certificate. It’s safe: click More info, then Run anyway.',
    'q5': 'When is the iPhone version coming?', 'a5': 'We’re working on it. It will be on this page as soon as it’s ready.',
    'cta.title': 'Ready to listen?', 'cta.btn': 'Download Pulse for free',
    'foot.text': 'A music player for your phone, TV and PC.',
    'meta.version': 'Version', 'meta.for': 'for',
    'smart.pc': 'Download for Windows', 'smart.android': 'Download for Android', 'smart.old': 'Download for Android 7', 'smart.ios': 'iPhone version coming soon',
    'title': 'Pulse — Your music, everywhere',
  };
  const AR = { 'dl.rec': 'مناسبة لجهازك', 'meta.version': 'النسخة', 'meta.for': 'لـ',
    'smart.pc': 'حمّل للويندوز', 'smart.android': 'حمّل للأندرويد', 'smart.old': 'حمّل لأندرويد 7', 'smart.ios': 'نسخة الآيفون قريباً',
    'title': 'Pulse — موسيقاك بكل مكان' };
  // Arabic text lives in the HTML; remember it so switching back restores it.
  document.querySelectorAll('[data-i18n]').forEach(el => { if (!(el.dataset.i18n in AR)) AR[el.dataset.i18n] = el.textContent; });

  // ?lang=ar or ?lang=en in the link picks the language (handy for sharing).
  // Some browsers refuse to keep anything (private windows, blocked site data): the page works without it.
  const kept = {
    get: (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} },
  };
  const urlLang = new URLSearchParams(location.search).get('lang');
  let lang = (urlLang === 'ar' || urlLang === 'en') ? urlLang
    : kept.get('pulse-site-lang') || ((navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en');
  const tr = (k) => (lang === 'en' ? EN : AR)[k] ?? AR[k] ?? k;

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
    document.title = tr('title');
    document.getElementById('langBtn').textContent = lang === 'ar' ? 'EN' : 'ع';
    document.querySelectorAll('.dl.recommended').forEach(el => el.dataset.rec = tr('dl.rec'));
    updateSmart();
  }
  document.getElementById('langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    kept.set('pulse-site-lang', lang);
    applyLang();
  });

  // ---------------------------------------------------------------- downloads
  const links = {};
  const ua = navigator.userAgent;
  const androidMatch = ua.match(/Android\s+(\d+)/i);
  const device = /iPhone|iPad|iPod/i.test(ua) ? 'ios'
    : androidMatch ? (/TV|AFT|BRAVIA|SMART-TV/i.test(ua) ? 'tv' : (+androidMatch[1] < 8 ? 'oldPhone' : 'standard'))
    : 'pc';

  function fmtSize(bytes) { return bytes ? (bytes / 1048576).toFixed(bytes > 100 * 1048576 ? 0 : 1) + ' MB' : ''; }

  function fill(m) {
    const a = m.android || FALLBACK.android, d = m.desktop || FALLBACK.desktop;
    links.pc = { url: DL + d.tag + '/' + d.file, ver: d.version, tag: d.tag, file: d.file };
    for (const k of ['standard', 'oldPhone', 'tv']) {
      const file = (a.files || {})[k];
      if (file) links[k] = { url: DL + a.tag + '/' + file, ver: a.versionName, tag: a.tag, file };
    }
    for (const [k, v] of Object.entries(links)) {
      document.querySelectorAll(`[data-dl="${k}"]`).forEach(btn => { btn.href = v.url; btn.setAttribute('download', ''); });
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
    const key = device === 'pc' ? 'pc' : device;
    const l = links[key];
    label.textContent = tr(device === 'pc' ? 'smart.pc' : device === 'oldPhone' ? 'smart.old' : 'smart.android');
    if (l) {
      btn.href = l.url;
      meta.textContent = `${tr('meta.version')} \u2066${l.ver}${l.size ? ' · ' + fmtSize(l.size) : ''}\u2069`;
    }
  }

  fill({});
  fetch(MANIFEST, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(m => { if (m) fill(m); }).catch(() => {});

  // ---------------------------------------------------------------- UI bits
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  document.getElementById('burger').addEventListener('click', () => nav.classList.toggle('open'));
  document.querySelectorAll('#links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.pane').forEach(p => p.classList.toggle('active', p.dataset.pane === tab.dataset.tab));
  }));
  // Open the install tab that matches the visitor's device.
  const startTab = device === 'pc' ? 'pc' : device === 'tv' ? 'tv' : 'phone';
  document.querySelector(`.tab[data-tab="${startTab}"]`)?.click();

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  // Whatever is already on screen shows at once, and nothing stays hidden if the observer is slow.
  requestAnimationFrame(() => document.querySelectorAll('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in');
  }));
  const revealVisible = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.95 && r.bottom > 0) el.classList.add('in');
  });
  addEventListener('scroll', revealVisible, { passive: true });
  addEventListener('hashchange', () => setTimeout(revealVisible, 50));
  setTimeout(revealVisible, 1200);

  // Gold notes drifting up in the background.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const notes = document.querySelector('.notes');
  if (!reduce && notes) {
    const glyphs = ['♪', '♫', '♩', '♬'];
    const spawn = () => {
      if (document.hidden || notes.childElementCount > 14) return;
      const s = document.createElement('span');
      s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.fontSize = 12 + Math.random() * 18 + 'px';
      s.style.setProperty('--o', (0.12 + Math.random() * 0.22).toFixed(2));
      s.style.setProperty('--r', (Math.random() * 60 - 30).toFixed(0) + 'deg');
      const dur = 9 + Math.random() * 8;
      s.style.animationDuration = dur + 's';
      notes.appendChild(s);
      setTimeout(() => s.remove(), dur * 1000);
    };
    for (let i = 0; i < 5; i++) setTimeout(spawn, i * 400);
    setInterval(spawn, 1400);
  }

  applyLang();
})();
