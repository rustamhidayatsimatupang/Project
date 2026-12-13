/* =========================================================================
   main.js — menampilkan isi js/content.js ke halaman, lalu mengatur
   ganti bahasa, menu, animasi, dialog berita, dan formulir kontak.

   Biasanya file ini TIDAK perlu diedit. Untuk mengganti teks atau data,
   edit js/content.js.
   ========================================================================= */
(() => {
  'use strict';

  const SITE = window.SITE;
  if (!SITE) {
    console.error('[main.js] js/content.js tidak termuat. Pastikan file itu ada dan dipanggil sebelum main.js.');
    return;
  }

  const CFG = SITE.config;
  const CO = SITE.company;
  const UI = SITE.ui;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const LANGS = ['id', 'en'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'id';

  /* ---------------------------------------------------------------
     Utilitas teks
     --------------------------------------------------------------- */

  // Mengamankan teks sebelum dimasukkan ke HTML.
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Penanda seperti {name}, {short}, {city}, {year}, {thisYear} di dalam teks diganti otomatis.
  // Semua variabel di js/variabel.js ikut tersedia sebagai penanda (mis. {email}, {phone}, {website}).
  // Penanda yang tidak dikenal dibiarkan apa adanya.
  const vars = Object.assign({}, window.VARIABEL, { thisYear: new Date().getFullYear() });
  const tpl = (s) => s.replace(/\{(\w+)\}/g, (m, k) => (typeof vars[k] === 'string' || typeof vars[k] === 'number' ? vars[k] : m));

  // t(): ambil teks sesuai bahasa aktif. Menerima { id, en } atau teks/angka biasa.
  const t = (v) => {
    if (v === undefined || v === null) return '';
    if (typeof v === 'object') return tpl(String(v[lang] ?? v.id ?? ''));
    return tpl(String(v));
  };

  // tt(): ambil teks lewat alamat kunci, mis. "ui.nav.about".
  const tt = (path) => {
    const v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), SITE);
    if (v === undefined) {
      console.warn('[i18n] kunci tidak ditemukan:', path);
      return '';
    }
    return t(v);
  };

  // Lokal tanggal/angka dan penanda og:locale diatur di js/variabel.js. Bila nilainya tidak sah, jatuh ke bawaan.
  const V0 = window.VARIABEL || {};
  const pick = (v, fallback) => (typeof v === 'string' && v.trim() ? v.trim() : fallback);
  const locale = () => (lang === 'id' ? pick(V0.localeId, 'id-ID') : pick(V0.localeEn, 'en-GB'));
  const fmtNum = (n) => {
    try {
      return new Intl.NumberFormat(locale()).format(n);
    } catch (e) {
      return String(n);
    }
  };
  const fmtDate = (iso) => {
    const [y, m, d] = String(iso).split('-').map(Number);
    const date = new Date(y, m - 1, d);
    try {
      return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
    } catch (e) {
      return String(iso);
    }
  };

  const telHref = (p) => 'tel:' + String(p).replace(/[^\d+]/g, '');
  const mailHref = (email, subject) => 'mailto:' + email + (subject ? '?subject=' + encodeURIComponent(subject) : '');
  const waHref = () =>
    'https://wa.me/' + String(CFG.whatsapp.number).replace(/\D/g, '') + '?text=' + encodeURIComponent(t(CFG.whatsapp.message));
  const addrLine = () => {
    const a = CO.address;
    return `${a.street}, ${a.locality}, ${a.region} ${a.postalCode}`;
  };

  /* ---------------------------------------------------------------
     Ikon (diambil dari sprite SVG di index.html)
     --------------------------------------------------------------- */
  const iconIds = new Set($$('symbol[id]').map((s) => s.id));

  const ic = (name, cls = '') => {
    let id = 'i-' + name;
    if (!iconIds.has(id)) {
      console.warn('[ikon] tidak tersedia:', name);
      id = 'i-circle-check';
    }
    return `<svg class="icon ${cls}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;
  };
  const icb = (name) => {
    const id = 'b-' + name;
    if (!iconIds.has(id)) {
      console.warn('[ikon merek] tidak tersedia:', name);
      return ic('globe');
    }
    return `<svg class="icon icon-brand" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;
  };
  const badge = (name, size = '') => `<span class="icon-badge ${size}">${ic(name)}</span>`;

  const setHTML = (sel, html) => {
    const el = $(sel);
    if (el) el.innerHTML = html;
  };

  /* ---------------------------------------------------------------
     Teks statis (data-i18n) dan atribut (data-i18n-attr)
     --------------------------------------------------------------- */
  function applyI18n() {
    $$('[data-i18n]').forEach((el) => {
      el.textContent = tt(el.dataset.i18n);
    });
    $$('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const i = pair.indexOf(':');
        if (i < 1) return;
        el.setAttribute(pair.slice(0, i).trim(), tt(pair.slice(i + 1).trim()));
      });
    });
    // Lencana kedua di bagian atas disembunyikan bila teksnya dikosongkan di variabel.js.
    const badge = $('#hero-badge');
    if (badge) badge.hidden = !tt('ui.hero.chipCert').trim();
  }

  /* ---------------------------------------------------------------
     Render tiap bagian
     --------------------------------------------------------------- */
  function renderAbout() {
    const A = SITE.about;
    let html = A.paragraphs.map((p) => `<p>${esc(t(p))}</p>`).join('');
    if (CFG.brochureUrl) {
      html += `<a class="btn btn-outline" href="${esc(CFG.brochureUrl)}" download>${ic('download')}<span>${esc(tt('ui.cta.download'))}</span></a>`;
    }
    setHTML('#about-text', html);

    setHTML('#timeline', A.timeline.map((i) => `<li><span class="tl-year">${esc(i.year)}</span><p>${esc(t(i.text))}</p></li>`).join(''));
    const vision = $('#vision');
    if (vision) vision.textContent = t(A.vision);
    setHTML('#mission', A.mission.map((m) => `<li>${ic('check')}<span>${esc(t(m))}</span></li>`).join(''));
    setHTML(
      '#values',
      A.values.map((v) => `<article class="card">${badge(v.icon)}<h4>${esc(t(v.title))}</h4><p>${esc(t(v.text))}</p></article>`).join('')
    );
    setHTML(
      '#certs',
      A.certifications
        .map((c) => `<li class="cert">${badge(c.icon, 'sm')}<div><strong>${esc(t(c.name))}</strong><small>${esc(t(c.detail))}</small></div></li>`)
        .join('')
    );
  }

  let statsAnimated = false;
  const canAnimate = !reduceMotion && 'IntersectionObserver' in window;
  function statValue(s) {
    return s.auto === 'years' ? new Date().getFullYear() - CFG.foundedYear : s.value;
  }
  function renderStats() {
    // Angka mulai dari 0 hanya bila animasi hitung-naik memang akan berjalan; selain itu langsung nilai akhir.
    const startAtZero = canAnimate && !statsAnimated;
    setHTML(
      '#stats-grid',
      SITE.stats
        .map((s) => {
          const v = statValue(s);
          const suffix = s.suffix || '';
          const final = fmtNum(v) + suffix;
          // Pembaca layar membaca nilai akhir (teks tersembunyi), bukan angka yang sedang berubah.
          return `<li class="stat">${ic(s.icon)}<span class="stat-num" aria-hidden="true" data-target="${esc(v)}" data-suffix="${esc(suffix)}">${esc(startAtZero ? fmtNum(0) + suffix : final)}</span><span class="sr-only">${esc(final)}</span><span class="stat-label">${esc(t(s.label))}</span></li>`;
        })
        .join('')
    );
  }
  let statsRaf = 0; // id frame animasi hitung-naik yang sedang berjalan (0 = tidak ada)
  // Tampilkan nilai akhir dan hentikan animasi yang masih berjalan (dipakai saat cetak).
  function showFinalStats() {
    if (statsRaf) {
      cancelAnimationFrame(statsRaf);
      statsRaf = 0;
    }
    $$('.stat-num').forEach((el) => {
      el.textContent = fmtNum(Number(el.dataset.target)) + el.dataset.suffix;
    });
  }
  function animateStats() {
    if (statsAnimated) return;
    statsAnimated = true;
    if (!canAnimate) return;
    const start = performance.now();
    const duration = 1500;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      $$('.stat-num').forEach((el) => {
        el.textContent = fmtNum(Math.round(Number(el.dataset.target) * eased)) + el.dataset.suffix;
      });
      statsRaf = p < 1 ? requestAnimationFrame(tick) : 0;
    };
    statsRaf = requestAnimationFrame(tick);
  }

  function renderServices() {
    setHTML(
      '#services-grid',
      SITE.services
        .map(
          (s) => `<article class="card service-card">
            ${badge(s.icon, 'lg')}
            <h3>${esc(t(s.title))}</h3>
            <p>${esc(t(s.desc))}</p>
            <ul class="bullets">${s.items.map((i) => `<li>${esc(t(i))}</li>`).join('')}</ul>
            <a class="card-link" href="#contact" data-service="${esc(s.id)}"><span>${esc(tt('ui.cta.consult'))}<span class="sr-only">: ${esc(t(s.title))}</span></span>${ic('arrow-right')}</a>
          </article>`
        )
        .join('')
    );
  }

  // Nama bidang usaha (pendek) untuk sebuah proyek, dibaca dari daftar services lewat "service".
  const serviceOf = (id) => SITE.services.find((s) => s.id === id);
  const serviceShort = (id) => {
    const s = serviceOf(id);
    return s ? t(s.short || s.title) : '';
  };

  let projectFilter = 'all';

  function renderProjectFilters() {
    const box = $('#project-filters');
    if (!box) return;
    // Tombol filter hanya untuk bidang usaha yang benar-benar punya proyek (urutannya mengikuti daftar services).
    const used = SITE.services.filter((s) => SITE.projects.some((p) => p.service === s.id));
    if (projectFilter !== 'all' && !used.some((s) => s.id === projectFilter)) projectFilter = 'all';
    const count = (id) => (id === 'all' ? SITE.projects.length : SITE.projects.filter((p) => p.service === id).length);
    const btn = (id, label) =>
      `<button type="button" class="filter" data-filter="${esc(id)}" aria-pressed="${projectFilter === id}">${esc(label)}<span class="count" aria-hidden="true">${count(id)}</span></button>`;
    box.innerHTML = used.length > 1 ? btn('all', tt('ui.projects.filterAll')) + used.map((s) => btn(s.id, t(s.short || s.title))).join('') : '';
    box.hidden = used.length <= 1;
  }

  function applyProjectFilter(announce = false) {
    let shown = 0;
    $$('#projects-grid .project-card').forEach((card) => {
      const on = projectFilter === 'all' || card.dataset.service === projectFilter;
      card.classList.toggle('is-hidden', !on);
      card.hidden = !on;
      if (on) shown++;
    });
    $$('#project-filters .filter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === projectFilter)));
    const empty = $('#projects-empty');
    if (empty) empty.hidden = shown > 0;
    if (announce) announceStatus(tt('ui.projects.showing').replace('{n}', shown));
  }

  // Pengumuman untuk pembaca layar (tidak terlihat), mis. hasil penyaringan proyek.
  function announceStatus(msg) {
    let el = $('#sr-status');
    if (!el) {
      el = document.createElement('p');
      el.id = 'sr-status';
      el.className = 'sr-status';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = '';
    setTimeout(() => (el.textContent = msg), 50);
  }

  function renderProjects() {
    renderProjectFilters();
    setHTML(
      '#projects-grid',
      SITE.projects
        .map(
          (p, i) => `<article class="card project-card" data-service="${esc(p.service || '')}">
            <div class="project-media">
              ${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ic(p.icon)}
              <span class="chip chip-on-media">${esc(serviceShort(p.service))}</span>
            </div>
            <div class="project-body">
              <h3>${esc(t(p.title))}</h3>
              <p>${esc(t(p.desc))}</p>
              <ul class="meta">
                <li>${ic('map-pin')}<span>${esc(p.location)}</span></li>
                <li>${ic('calendar')}<span>${esc(p.year)}</span></li>
                <li>${ic('building-2')}<span><span class="sr-only">${esc(tt('ui.projects.clientLabel'))}: </span>${esc(p.client)}</span></li>
              </ul>
              ${
                p.details && p.details.length
                  ? `<button type="button" class="card-link" data-project="${i}"><span>${esc(tt('ui.cta.viewDetails'))}<span class="sr-only">: ${esc(t(p.title))}</span></span>${ic('arrow-right')}</button>`
                  : ''
              }
            </div>
          </article>`
        )
        .join('')
    );
    applyProjectFilter();

    setHTML('#clients-row', SITE.clients.map((c) => `<li>${esc(c)}</li>`).join(''));

    const stars = Array.from({ length: 5 }, () => ic('star')).join('');
    setHTML(
      '#testimonials',
      SITE.testimonials
        .map(
          (x) => `<figure class="card testimonial">
            ${ic('quote', 'quote-mark')}
            <div class="stars" role="img" aria-label="${esc(tt('ui.projects.rating'))}">${stars}</div>
            <blockquote><p>${esc(t(x.quote))}</p></blockquote>
            <figcaption><strong>${esc(x.name)}</strong><span>${esc(t(x.role))}</span><span>${esc(x.company)}</span></figcaption>
          </figure>`
        )
        .join('')
    );
  }

  function renderTeam() {
    setHTML(
      '#team-grid',
      SITE.team
        .map(
          (m) => `<article class="card team-card">
            ${
              m.photo
                ? `<img class="avatar" src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">`
                : `<div class="avatar" aria-hidden="true">${esc(m.initials || m.name.charAt(0))}</div>`
            }
            <h3>${esc(m.name)}</h3>
            <p class="role">${esc(t(m.role))}</p>
            <p>${esc(t(m.bio))}</p>
          </article>`
        )
        .join('')
    );
  }

  function renderNews() {
    setHTML(
      '#news-grid',
      SITE.news
        .map(
          (n) => `<article class="card news-card">
            <div class="news-media">${ic(n.icon)}</div>
            <div class="news-body">
              <div class="news-meta"><span class="chip">${esc(t(n.category))}</span><time datetime="${esc(n.date)}">${esc(fmtDate(n.date))}</time></div>
              <h3>${esc(t(n.title))}</h3>
              <p>${esc(t(n.excerpt))}</p>
              <button type="button" class="card-link" data-news="${esc(n.id)}"><span>${esc(tt('ui.cta.readMore'))}<span class="sr-only">: ${esc(t(n.title))}</span></span>${ic('arrow-right')}</button>
            </div>
          </article>`
        )
        .join('')
    );
  }

  function renderCareers() {
    const prefix = tt('ui.careers.subjectPrefix');
    setHTML(
      '#careers-grid',
      SITE.careers
        .map(
          (c) => `<article class="card career-card">
            <h3>${esc(t(c.title))}</h3>
            <ul class="tags">
              <li>${ic('briefcase')}${esc(t(c.dept))}</li>
              <li>${ic('map-pin')}${esc(t(c.location))}</li>
              <li>${ic('clock')}${esc(t(c.type))}</li>
            </ul>
            <ul class="bullets">${c.requirements.map((r) => `<li>${esc(t(r))}</li>`).join('')}</ul>
            <a class="btn btn-outline" href="${esc(mailHref(CFG.careersEmail, prefix + ' ' + t(c.title)))}"><span>${esc(tt('ui.cta.apply'))}<span class="sr-only">: ${esc(t(c.title))}</span></span>${ic('arrow-up-right')}</a>
          </article>`
        )
        .join('')
    );
    setHTML(
      '#careers-note',
      `${esc(tt('ui.careers.general'))} <a href="${esc(mailHref(CFG.careersEmail))}">${esc(CFG.careersEmail)}</a>`
    );
  }

  function renderFaq() {
    const wasOpen = $$('.faq-item').map((d) => d.open);
    setHTML(
      '#faq-list',
      SITE.faq
        .map(
          (f) => `<details class="faq-item"><summary><span>${esc(t(f.q))}</span>${ic('chevron-down', 'chev')}</summary><div class="faq-answer"><p>${esc(t(f.a))}</p></div></details>`
        )
        .join('')
    );
    $$('.faq-item').forEach((d, i) => {
      if (wasOpen[i]) d.open = true;
    });
  }

  function socialHtml() {
    return CO.social
      .map(
        (s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}" title="${esc(s.name)}">${icb(s.icon)}</a></li>`
      )
      .join('');
  }

  function renderContact() {
    const a = CO.address;
    const row = (icon, label, inner) =>
      `<li>${badge(icon)}<div class="info-text"><strong>${esc(tt(label))}</strong>${inner}</div></li>`;

    const rows = [
      row('map-pin', 'ui.contact.address', `<span>${esc(a.street)}<br>${esc(a.locality)}, ${esc(a.region)} ${esc(a.postalCode)}<br>${esc(t(a.countryName))}</span>`),
      row('phone', 'ui.contact.phone', `<a href="${esc(telHref(CO.phone))}">${esc(CO.phone)}</a>`),
      row('mail', 'ui.contact.email', `<a href="${esc(mailHref(CO.email))}">${esc(CO.email)}</a>`)
    ];
    if (CFG.whatsapp.number) {
      rows.push(row('message-circle', 'ui.contact.whatsapp', `<a href="${esc(waHref())}" target="_blank" rel="noopener">${esc(CFG.whatsapp.display)}</a>`));
    }
    rows.push(
      row(
        'clock',
        'ui.contact.hours',
        `<ul class="hours">${CO.hours.map((h) => `<li><span>${esc(t(h.days))}</span><span>${esc(t(h.time))}</span></li>`).join('')}</ul>`
      )
    );

    let html = `<ul class="info-list">${rows.join('')}</ul>`;
    if (CO.social.length) {
      html += `<div class="info-social"><strong>${esc(tt('ui.contact.follow'))}</strong><ul class="social">${socialHtml()}</ul></div>`;
    }
    setHTML('#contact-info', html);
  }

  function renderServiceSelect() {
    const sel = $('#f-service');
    if (!sel) return;
    const current = sel.value;
    sel.innerHTML =
      `<option value="">${esc(tt('ui.form.general'))}</option>` +
      SITE.services.map((s) => `<option value="${esc(s.id)}">${esc(t(s.title))}</option>`).join('');
    sel.value = SITE.services.some((s) => s.id === current) ? current : '';
  }

  function renderMap() {
    const q = CFG.map.query;
    const src = CFG.map.embedUrl || `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=${CFG.map.zoom || 15}&output=embed`;
    const frame = $('#map-frame');
    if (frame && frame.getAttribute('src') !== src) frame.setAttribute('src', src);
    const dir = $('#map-directions');
    if (dir) dir.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
    const text = $('#map-address-text');
    if (text) text.textContent = addrLine();
  }

  function renderWhatsApp() {
    const wa = $('#wa-float');
    if (!wa) return;
    if (!CFG.whatsapp.number) {
      wa.hidden = true;
      return;
    }
    wa.href = waHref();
    wa.hidden = false;
  }

  function renderFooter() {
    const a = CO.address;
    const keys = ['about', 'services', 'projects', 'team', 'news', 'careers', 'faq', 'contact'];
    setHTML('#footer-quick', keys.map((k) => `<li><a href="#${k}">${esc(t(UI.nav[k]))}</a></li>`).join(''));
    setHTML('#footer-services', SITE.services.map((s) => `<li><a href="#services">${esc(t(s.title))}</a></li>`).join(''));
    setHTML(
      '#footer-contact',
      `<li>${esc(a.street)}, ${esc(a.locality)}</li>
       <li><a href="${esc(telHref(CO.phone))}">${esc(CO.phone)}</a></li>
       <li><a href="${esc(mailHref(CO.email))}">${esc(CO.email)}</a></li>`
    );
    setHTML('#footer-social', socialHtml());
    const rights = $('#footer-rights');
    if (rights) rights.textContent = tt('ui.footer.rights');
  }

  // Sembunyikan bagian (dan tautannya di menu) bila datanya dikosongkan di content.js.
  function toggleSection(id, visible) {
    const sec = document.getElementById(id);
    if (sec) sec.hidden = !visible;
    $$(`.nav-list a[href="#${id}"], #footer-quick a[href="#${id}"]`).forEach((a) => {
      const li = a.closest('li');
      if (li) li.hidden = !visible;
    });
  }

  function renderAll() {
    renderAbout();
    renderStats();
    renderServices();
    renderProjects();
    renderTeam();
    renderNews();
    renderCareers();
    renderFaq();
    renderContact();
    renderServiceSelect();
    renderMap();
    renderWhatsApp();
    renderFooter();

    // Bagian tampil bila saklarnya (variabel.js) menyala DAN datanya ada.
    const on = (key) => CFG.sections[key] !== false;
    toggleSection('stats', on('stats') && SITE.stats.length > 0);
    toggleSection('projects', on('projects') && SITE.projects.length + SITE.clients.length + SITE.testimonials.length > 0);
    toggleSection('team', on('team') && SITE.team.length > 0);
    toggleSection('news', on('news') && SITE.news.length > 0);
    toggleSection('careers', on('careers') && SITE.careers.length > 0);
    toggleSection('faq', on('faq') && SITE.faq.length > 0);
  }

  /* ---------------------------------------------------------------
     Judul halaman, deskripsi, dan data terstruktur untuk Google
     --------------------------------------------------------------- */
  function updateMeta() {
    document.title = `${CO.name} — ${t(CO.tagline)}`;
    const m = $('meta[name="description"]');
    if (m) m.setAttribute('content', t(CO.description));
    const loc = $('meta[property="og:locale"]');
    if (loc) loc.setAttribute('content', lang === 'id' ? pick(V0.ogLocaleId, 'id_ID') : pick(V0.ogLocaleEn, 'en_US'));
    const ogt = $('meta[property="og:title"]');
    if (ogt) ogt.setAttribute('content', document.title);
    const ogd = $('meta[property="og:description"]');
    if (ogd) ogd.setAttribute('content', t(CO.description));
  }

  function updateJsonLd() {
    const a = CO.address;
    const data = {
      '@context': 'https://schema.org',
      '@type': CO.schemaType || 'Organization',
      name: CO.name,
      url: CO.url,
      description: t(CO.description),
      foundingDate: String(CFG.foundedYear),
      address: {
        '@type': 'PostalAddress',
        streetAddress: a.street,
        addressLocality: a.locality,
        addressRegion: a.region,
        postalCode: a.postalCode,
        addressCountry: a.countryCode
      },
      telephone: CO.phone,
      email: CO.email,
      sameAs: CO.social.map((s) => s.url)
    };
    try {
      data.logo = new URL(pick(V0.logoFile, 'assets/logo.svg'), CO.url).href;
    } catch (e) {
      /* alamat website belum valid — lewati logo */
    }
    let el = $('#ld-json');
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = 'ld-json';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
  }

  /* ---------------------------------------------------------------
     Ganti bahasa
     --------------------------------------------------------------- */
  function initialLang() {
    // Tombol bahasa dimatikan = website satu bahasa; ?lang= dan pilihan lama pengunjung diabaikan.
    if (V0.showLangSwitch === false) return CFG.defaultLang === 'en' ? 'en' : 'id';
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (LANGS.includes(q)) return q;
    } catch (e) {
      /* abaikan */
    }
    try {
      const s = localStorage.getItem('site-lang');
      if (LANGS.includes(s)) return s;
    } catch (e) {
      /* abaikan */
    }
    return CFG.defaultLang === 'en' ? 'en' : 'id';
  }

  function setLang(next, { persist = true } = {}) {
    lang = LANGS.includes(next) ? next : 'id';
    document.documentElement.lang = lang;

    if (persist) {
      try {
        localStorage.setItem('site-lang', lang);
      } catch (e) {
        /* abaikan */
      }
      try {
        const u = new URL(location.href);
        u.searchParams.set('lang', lang);
        history.replaceState(null, '', u);
      } catch (e) {
        /* dibuka langsung dari file:// — tidak masalah */
      }
    }

    // Filter proyek yang sedang fokus dipertahankan fokusnya setelah tombol dirender ulang.
    const focusedFilter = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.filter : null;
    $$('.lang-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    applyI18n();
    renderAll();
    if (focusedFilter) {
      const again = $(`#project-filters [data-filter="${CSS.escape(focusedFilter)}"]`);
      if (again) again.focus({ preventScroll: true });
    }
    updateMeta();
    updateJsonLd();
    refreshMenuLabel();
    refreshDialog();
    refreshFormMessages();
  }

  /* ---------------------------------------------------------------
     Menu seluler & navigasi
     --------------------------------------------------------------- */
  const nav = $('#site-nav');
  const menuBtn = $('.menu-toggle');

  function refreshMenuLabel() {
    const open = nav.classList.contains('open');
    menuBtn.setAttribute('aria-label', tt(open ? 'ui.closeMenu' : 'ui.openMenu'));
    menuBtn.innerHTML = ic(open ? 'x' : 'menu');
  }
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    refreshMenuLabel();
  }

  function setupNav() {
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', (e) => {
      if (nav.classList.contains('open') && !e.target.closest('.site-header')) setMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', (e) => {
      if (e.matches) setMenu(false);
    });

    // Satu penangan scroll (dibatasi per frame): bayangan header, bilah progres, tombol kembali ke atas.
    const header = $('.site-header');
    const bar = $('#progress-bar');
    const toTop = $('#to-top');
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      header.classList.toggle('scrolled', y > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, y / max)) : 0})`;
      if (toTop) {
        const show = y > window.innerHeight * 0.8;
        toTop.hidden = false;
        toTop.classList.toggle('show', show);
        toTop.tabIndex = show ? 0 : -1;
        toTop.setAttribute('aria-hidden', String(!show));
      }
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      // Dibatasi sekali per frame. Bila frame tidak pernah datang (mis. tab di latar belakang),
      // pembaruan tetap dijalankan setelah 100 ms agar tidak macet.
      let done = false;
      const run = () => {
        if (done) return;
        done = true;
        update();
      };
      requestAnimationFrame(run);
      setTimeout(run, 100);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
    if (toTop) {
      toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        const brand = $('.brand');
        if (brand) brand.focus({ preventScroll: true });   // fokus keyboard kembali ke awal halaman
      });
    }

    $$('.lang-switch button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  }

  function setupScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    const links = $$('.nav-list a[data-nav]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          links.forEach((a) => {
            const on = a.dataset.nav === en.target.id;
            a.classList.toggle('active', on);
            if (on) a.setAttribute('aria-current', 'location');
            else a.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    $$('main > section[id]').forEach((s) => io.observe(s));
  }

  /* ---------------------------------------------------------------
     Animasi: muncul saat di-scroll + hitung angka
     --------------------------------------------------------------- */
  function setupReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const els = $$('.section-head, .card, .stat, .cert, .vm-card, .timeline-card, .faq-item, .info-card, .form-card, .map-card, .clients li');
    els.forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          io.unobserve(el);
          const delay = Math.min(n++, 6) * 80;
          el.style.transitionDelay = delay + 'ms';
          el.classList.add('is-visible');
          // Setelah selesai, lepas kelas animasi agar efek hover kartu tidak ikut lambat.
          setTimeout(() => {
            el.classList.remove('reveal', 'is-visible');
            el.style.transitionDelay = '';
          }, 900 + delay);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
    );
    els.forEach((el) => io.observe(el));
  }

  // Saat dicetak / disimpan sebagai PDF: angka langsung nilai akhir (bukan 0 yang belum sempat dianimasikan),
  // semua animasi muncul dilepas, dan semua jawaban FAQ dibuka. Setelah selesai, FAQ dikembalikan seperti semula.
  let faqBeforePrint = null;
  window.addEventListener('beforeprint', () => {
    statsAnimated = true;
    showFinalStats();
    $$('.reveal').forEach((el) => el.classList.remove('reveal', 'is-visible'));
    faqBeforePrint = $$('.faq-item').map((d) => d.open);
    $$('.faq-item').forEach((d) => (d.open = true));
  });
  window.addEventListener('afterprint', () => {
    if (!faqBeforePrint) return;
    $$('.faq-item').forEach((d, i) => (d.open = !!faqBeforePrint[i]));
    faqBeforePrint = null;
  });

  function setupStatsObserver() {
    const el = $('#stats');
    if (!el || !canAnimate) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          io.disconnect();
          animateStats();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);

    // Jaring pengaman: bila bagian angka sudah terlihat di layar tetapi observer tidak memicu
    // (mis. halaman ditanam di dalam iframe), jalankan animasinya agar angka tidak tertahan di 0.
    // Bila bagian itu belum terlihat, biarkan observer yang bekerja saat pengunjung menggulir ke sana.
    setTimeout(() => {
      if (statsAnimated) return;
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        io.disconnect();
        animateStats();
      }
    }, 4000);
  }

  /* ---------------------------------------------------------------
     Dialog artikel berita
     --------------------------------------------------------------- */
  // Satu dialog dipakai bersama untuk artikel berita dan rincian proyek.
  // current = { type: 'news' | 'project', key: id berita / indeks proyek } atau null.
  const dlg = $('#news-dialog');
  let current = null;

  function fillDialog() {
    const facts = $('#nd-facts');
    const cta = $('#nd-cta');
    if (!current) return;

    if (current.type === 'news') {
      const n = SITE.news.find((x) => x.id === current.key);
      if (!n) return;
      $('#nd-cat').textContent = t(n.category);
      const time = $('#nd-date');
      time.hidden = false;
      time.textContent = fmtDate(n.date);
      time.setAttribute('datetime', n.date);
      $('#news-dialog-title').textContent = t(n.title);
      $('#nd-body').innerHTML = n.body.map((p) => `<p>${esc(t(p))}</p>`).join('');
      facts.hidden = true;
      cta.hidden = true;
      return;
    }

    const p = SITE.projects[current.key];
    if (!p) return;
    $('#nd-cat').textContent = serviceShort(p.service);
    $('#nd-date').hidden = true;
    $('#news-dialog-title').textContent = t(p.title);
    $('#nd-body').innerHTML = (p.details || []).map((d) => `<p>${esc(t(d))}</p>`).join('');
    facts.innerHTML =
      `<li>${ic('map-pin')}<span><span class="sr-only">${esc(tt('ui.projects.locationLabel'))}: </span>${esc(p.location)}</span></li>` +
      `<li>${ic('calendar')}<span>${esc(p.year)}</span></li>` +
      `<li>${ic('building-2')}<span><span class="sr-only">${esc(tt('ui.projects.clientLabel'))}: </span>${esc(p.client)}</span></li>`;
    facts.hidden = false;
    cta.textContent = tt('ui.projects.dialogCta');
    cta.dataset.service = p.service || '';
    cta.hidden = false;
  }

  function openDialog(type, key) {
    current = { type, key };
    fillDialog();
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
    document.body.classList.add('no-scroll');
  }

  function refreshDialog() {
    if (current && dlg.open) fillDialog();
  }

  // Kartu dirender ulang saat bahasa berganti, sehingga tombol pemicu yang lama hilang.
  // Setelah dialog ditutup, fokus dikembalikan ke tombol pengganti yang sama (bila ada).
  function restoreFocus(c) {
    if (!c) return;
    const sel = c.type === 'news' ? `[data-news="${CSS.escape(c.key)}"]` : `[data-project="${CSS.escape(String(c.key))}"]`;
    const btn = $(sel);
    if (btn) btn.focus({ preventScroll: true });
  }

  function setupDialog() {
    $('#news-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close(); // klik di area gelap
    });
    dlg.addEventListener('close', () => {
      document.body.classList.remove('no-scroll');
      const was = current;
      current = null;
      restoreFocus(was);
    });
    $('#news-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-news]');
      if (btn) openDialog('news', btn.dataset.news);
    });
    $('#projects-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-project]');
      if (btn) openDialog('project', Number(btn.dataset.project));
    });
    // Tombol ajakan di dialog proyek: tutup dialog, lalu pilih layanan di formulir.
    $('#nd-cta').addEventListener('click', (e) => {
      const sel = $('#f-service');
      if (sel && e.currentTarget.dataset.service) sel.value = e.currentTarget.dataset.service;
      current = null; // jangan pulihkan fokus ke kartu; pengunjung menuju formulir
      dlg.close();
    });
    // Filter proyek
    $('#project-filters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      projectFilter = b.dataset.filter;
      applyProjectFilter(true);
    });
  }

  /* ---------------------------------------------------------------
     Formulir kontak
     --------------------------------------------------------------- */
  const form = $('#contact-form');
  const statusEl = $('#form-status');
  const fld = { name: $('#f-name'), email: $('#f-email'), message: $('#f-message') };

  function setStatus(kind, html) {
    statusEl.className = 'form-status' + (kind ? ' is-' + kind : '');
    statusEl.innerHTML = html || '';
  }

  // Panjang minimum pesan diatur di variabel.js (formMessageMinLength). Nilai tak sah jatuh ke 10.
  const minMessage = () => {
    const n = Number(V0.formMessageMinLength);
    return Number.isInteger(n) && n >= 0 && n <= 200 ? n : 10;
  };

  function validate(focusFirst = true) {
    const F = UI.form;
    let firstBad = null;
    const mark = (el, msg) => {
      $('#' + el.id + '-err').textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg && !firstBad) firstBad = el;
    };
    mark(fld.name, fld.name.value.trim() ? '' : t(F.errRequired));
    const em = fld.email.value.trim();
    mark(fld.email, !em ? t(F.errRequired) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? '' : t(F.errEmail));
    const msg = fld.message.value.trim();
    mark(fld.message, !msg ? t(F.errRequired) : msg.length < minMessage() ? t(F.errShort) : '');
    if (firstBad && focusFirst) firstBad.focus();
    return !firstBad;
  }

  function refreshFormMessages() {
    setStatus('', '');
    if (Object.values(fld).some((el) => el.getAttribute('aria-invalid') === 'true')) validate(false);
  }

  function buildMailto(data) {
    const F = UI.form;
    const lines = [
      `${t(F.name)}: ${data.name}`,
      `${t(F.email)}: ${data.email}`,
      `${t(F.phone)}: ${data.phone || '-'}`,
      `${t(F.service)}: ${data.service}`,
      '',
      `${t(F.message)}:`,
      data.message
    ];
    return (
      `mailto:${CO.email}?subject=${encodeURIComponent(`${t(F.subjectPrefix)} ${data.name}`)}` +
      `&body=${encodeURIComponent(lines.join('\r\n'))}`
    );
  }

  function setupForm() {
    // Hapus pesan kesalahan begitu pengunjung mulai mengetik ulang.
    Object.values(fld).forEach((el) =>
      el.addEventListener('input', () => {
        if (el.getAttribute('aria-invalid') === 'true') {
          el.setAttribute('aria-invalid', 'false');
          $('#' + el.id + '-err').textContent = '';
        }
      })
    );

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate()) return;

      const F = UI.form;
      const svcSelect = $('#f-service');
      const data = {
        name: fld.name.value.trim(),
        email: fld.email.value.trim(),
        phone: $('#f-phone').value.trim(),
        service: svcSelect.options[svcSelect.selectedIndex].text,
        message: fld.message.value.trim()
      };

      // Kolom jebakan terisi = kemungkinan bot. Pura-pura berhasil, jangan kirim apa pun.
      if (form.elements.website.value) {
        setStatus('ok', esc(t(F.success)));
        form.reset();
        return;
      }

      const endpoint = (CFG.form.endpoint || '').trim();

      // Tanpa layanan formulir: buka aplikasi email pengunjung dengan isi yang sudah terisi.
      if (!endpoint) {
        const href = buildMailto(data);
        setStatus('info', `${esc(t(F.mailtoNote))} <a href="${esc(href)}">${esc(t(F.mailtoLink))}</a>`);
        window.location.href = href;
        return;
      }

      const submitBtn = $('button[type="submit"]', form);
      submitBtn.disabled = true;
      setStatus('info', esc(t(F.sending)));
      try {
        const payload = { ...data, subject: `${t(F.subjectPrefix)} ${data.name}` };
        if (CFG.form.accessKey) payload.access_key = CFG.form.accessKey;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        let body = null;
        try {
          body = await res.json();
        } catch (err) {
          /* respons bukan JSON */
        }
        if (!res.ok || (body && body.success === false)) throw new Error('HTTP ' + res.status);
        setStatus('ok', esc(t(F.success)));
        form.reset();
        renderServiceSelect();
      } catch (err) {
        console.error('[formulir] gagal mengirim:', err);
        setStatus('err', esc(t(F.error)));
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  /* ---------------------------------------------------------------
     Klik "Konsultasikan" di kartu layanan → pilih layanan di formulir
     --------------------------------------------------------------- */
  function setupServiceShortcut() {
    $('#services-grid').addEventListener('click', (e) => {
      const a = e.target.closest('[data-service]');
      if (!a) return;
      const sel = $('#f-service');
      if (sel) sel.value = a.dataset.service;
    });
  }

  /* ---------------------------------------------------------------
     Saklar fitur dari variabel.js (bahasa, bilah progres, gambar hero, kolom formulir)
     --------------------------------------------------------------- */
  const flag = (v, fallback = true) => (typeof v === 'boolean' ? v : fallback);

  function applyFeatureSwitches() {
    // Tombol ID/EN: bila dimatikan, website tetap satu bahasa (defaultLang).
    const sw = $('.lang-switch');
    if (sw) sw.hidden = !flag(V0.showLangSwitch);
    const pr = $('.progress');
    if (pr) pr.hidden = !flag(V0.showReadingProgress);

    // Gambar hero: dimatikan = teks mengisi lebar penuh; heroImage terisi = foto menggantikan ilustrasi.
    const art = $('.hero-art');
    const grid = $('.hero-grid');
    if (art) {
      const photo = pick(V0.heroImage, '');
      if (photo) {
        const alt = tt('ui.hero.imgAlt');
        art.innerHTML = `<img class="hero-photo" src="${esc(photo)}" alt="${esc(alt)}" width="560" height="400" fetchpriority="high">`;
      }
      art.hidden = !flag(V0.showHeroArt);
      if (grid) grid.classList.toggle('hero-grid-single', !flag(V0.showHeroArt));
    }

    // Kolom formulir opsional.
    const phone = $('#f-phone');
    if (phone && !flag(V0.formShowPhone)) {
      const fieldPhone = phone.closest('.field');
      if (fieldPhone) fieldPhone.hidden = true;
      const row = phone.closest('.field-row');
      if (row) row.classList.add('field-row-single');
    }
    const svc = $('#f-service');
    if (svc && !flag(V0.formShowService)) {
      const fieldSvc = svc.closest('.field');
      if (fieldSvc) fieldSvc.hidden = true;
    }
  }

  /* ---------------------------------------------------------------
     Mulai
     --------------------------------------------------------------- */
  function init() {
    lang = initialLang();
    $('#sample-notice').hidden = !CFG.sampleNotice;
    applyFeatureSwitches();

    setupNav();
    setupDialog();
    setupForm();
    setupServiceShortcut();
    setLang(lang, { persist: false });

    setupReveal();
    setupStatsObserver();
    setupScrollSpy();

    // Konten dibuat lewat JavaScript, jadi lompatan ke #bagian dari URL dilakukan ulang di sini.
    // Lompatannya dibuat instan (bukan menggulir pelan dari atas), seperti perilaku bawaan browser.
    if (location.hash.length > 1) {
      requestAnimationFrame(() => {
        const root = document.documentElement;
        try {
          const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
          if (target) {
            root.style.scrollBehavior = 'auto';
            target.scrollIntoView();
          }
        } catch (e) {
          /* hash tidak valid — abaikan */
        } finally {
          root.style.scrollBehavior = '';
        }
      });
    }
  }

  init();
})();
