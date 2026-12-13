/* Halaman admin: semua formulir dibangun dari SKEMA di bawah. Tidak ada coding yang diperlukan pemakai. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach((c) => c != null && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  };

  /* ---------------- SKEMA ---------------- */
  // Jenis kolom: text, area, num, date, bool, color, icon, image, bi (dua bahasa), biarea (dua bahasa, teks panjang)
  const ICONS = ['building-2','zap','cpu','truck','package','briefcase','map-pin','phone','mail','clock','calendar','calendar-check','globe','users','target','eye','heart','handshake','lightbulb','leaf','hard-hat','shield-check','award','badge-check','factory','store','layers','hammer','server','network','boxes','ship','warehouse','sun','plug','route','scale','trending-up','folder-check','file-text','graduation-cap','settings','chart-line','star','check','circle-check'];

  const list = (prefix, count, titleKey, fields, label) => ({ type: 'list', prefix, count, titleKey, fields, label });

  const SECTIONS = [
    { group: 'Umum' },
    { id: 'identity', icon: '🏢', title: 'Identitas perusahaan', help: 'Nama, slogan, dan deskripsi yang tampil di bagian atas website.', blocks: [
      { title: 'Nama perusahaan', fields: [
        { k: 'name', t: 'text', l: 'Nama lengkap', h: 'Tampil di judul halaman dan footer.' },
        { k: 'brand', t: 'text', l: 'Nama di header dan logo' },
        { k: 'short', t: 'text', l: 'Nama pendek', h: 'Dipakai di kalimat berita dan FAQ.' },
        { k: 'year', t: 'num', l: 'Tahun berdiri', h: 'Dipakai juga untuk menghitung "tahun pengalaman".' },
        { k: 'city', t: 'text', l: 'Kota kantor pusat' } ] },
      { title: 'Logo dan tampilan saat tautan dibagikan', hint: 'Unggah berkas baru atau ketik alamat berkas yang sudah ada. Logo dan ikon sebaiknya berformat SVG atau PNG.', fields: [
        { k: 'website', t: 'text', l: 'Alamat website (diawali https:// dan diakhiri /)', h: 'Dipakai Google dan pratinjau tautan. Isi alamat final setelah domain aktif.', full: true },
        { k: 'logoFile', t: 'image', l: 'Logo (header dan footer)', h: 'Ukuran persegi, mis. 200x200 piksel.' },
        { k: 'faviconFile', t: 'image', l: 'Ikon tab browser (favicon)', h: 'Persegi kecil, SVG atau PNG.' },
        { k: 'ogImage', t: 'image', l: 'Gambar pratinjau saat tautan dibagikan', h: 'Ukuran 1200 x 630 piksel. Tampil di WhatsApp, LinkedIn, dan lainnya.' } ] },
      { title: 'Slogan', fields: [
        { k: 'slogan', t: 'bi', l: 'Slogan (bagian awal)', suffix: ['sloganId', 'sloganEn'] },
        { k: 'sloganAccent', t: 'bi', l: 'Slogan (bagian yang berwarna)', suffix: ['sloganAccentId', 'sloganAccentEn'] },
        { k: 'desc', t: 'biarea', l: 'Deskripsi singkat', suffix: ['descId', 'descEn'], h: 'Tampil di Google dan saat tautan dibagikan. Boleh memakai {name}, {city}, {year}.' } ] },
      { title: 'Bagian paling atas halaman', fields: [
        { k: 'heroEyebrow', t: 'bi', l: 'Teks kecil di atas judul', suffix: ['heroEyebrowId', 'heroEyebrowEn'] },
        { k: 'heroLead', t: 'biarea', l: 'Kalimat pembuka', suffix: ['heroLeadId', 'heroLeadEn'] },
        { k: 'heroBadge', t: 'bi', l: 'Lencana (mis. "Bersertifikat ISO")', suffix: ['heroBadgeId', 'heroBadgeEn'], h: 'Kosongkan bila tidak ada.' },
        { k: 'vision', t: 'biarea', l: 'Visi', suffix: ['visionId', 'visionEn'] } ] },
      { title: 'Angka pencapaian', fields: [
        { k: 'statProjects', t: 'num', l: 'Jumlah proyek selesai' }, { k: 'statClients', t: 'num', l: 'Jumlah klien' },
        { k: 'statStaff', t: 'num', l: 'Jumlah karyawan' }, { k: 'statSuffix', t: 'text', l: 'Tanda setelah angka', h: 'Mis. "+"' } ] },
    ] },
    { id: 'contact', icon: '📞', title: 'Kontak dan alamat', help: 'Telepon, email, alamat kantor, dan media sosial.', blocks: [
      { title: 'Kontak', fields: [
        { k: 'email', t: 'text', l: 'Email umum' }, { k: 'careersEmail', t: 'text', l: 'Email untuk lamaran kerja', h: 'Tujuan tombol "Lamar".' },
        { k: 'phone', t: 'text', l: 'Telepon kantor' },
        { k: 'whatsappNumber', t: 'text', l: 'Nomor WhatsApp (tanpa +, mis. 62812…)', h: 'Kosongkan untuk menyembunyikan tombol WhatsApp.' },
        { k: 'whatsappDisplay', t: 'text', l: 'Tampilan nomor WhatsApp', h: 'Mis. +62 812-0000-0000' } ] },
      { title: 'Alamat kantor', fields: [
        { k: 'street', t: 'text', l: 'Jalan dan gedung', full: true }, { k: 'locality', t: 'text', l: 'Kecamatan / kota' },
        { k: 'region', t: 'text', l: 'Provinsi' }, { k: 'postalCode', t: 'text', l: 'Kode pos' },
        { k: 'mapQuery', t: 'text', l: 'Alamat untuk peta', h: 'Dipakai peta dan tombol Petunjuk arah.', full: true } ] },
      { title: 'Media sosial', fields: [
        { k: 'linkedin', t: 'text', l: 'LinkedIn (alamat lengkap)' }, { k: 'instagram', t: 'text', l: 'Instagram' },
        { k: 'facebook', t: 'text', l: 'Facebook' }, { k: 'youtube', t: 'text', l: 'YouTube' },
        { k: 'x', t: 'text', l: 'X (Twitter)' }, { k: 'tiktok', t: 'text', l: 'TikTok' } ] },
    ] },
    { group: 'Isi halaman' },
    { id: 'services', icon: '🛠️', title: 'Bidang usaha', help: 'Layanan atau lini bisnis. Kosongkan judul untuk menghapus.', blocks: [
      list('service', 8, 'TitleId', [
        { k: 'Code', t: 'text', l: 'Kode unik (huruf kecil, tanpa spasi)', h: 'Dipakai tombol filter proyek. Jangan diubah bila sudah dipakai proyek.' },
        { k: 'Icon', t: 'icon', l: 'Ikon' },
        { k: 'Title', t: 'bi', l: 'Judul' }, { k: 'Short', t: 'bi', l: 'Nama pendek (tombol filter)' },
        { k: 'Desc', t: 'biarea', l: 'Deskripsi' },
        { k: 'Item1', t: 'bi', l: 'Butir layanan 1' }, { k: 'Item2', t: 'bi', l: 'Butir layanan 2' }, { k: 'Item3', t: 'bi', l: 'Butir layanan 3' },
        { k: 'Item4', t: 'bi', l: 'Butir layanan 4' }, { k: 'Item5', t: 'bi', l: 'Butir layanan 5' } ], 'Bidang usaha') ] },
    { id: 'projects', icon: '📁', title: 'Proyek dan klien', help: 'Portofolio proyek, daftar klien, dan testimoni.', blocks: [
      list('project', 12, 'TitleId', [
        { k: 'Service', t: 'text', l: 'Kode bidang usaha', h: 'Isi dengan "Kode unik" dari menu Bidang usaha, mis. construction.' },
        { k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Image', t: 'image', l: 'Foto proyek' },
        { k: 'Title', t: 'bi', l: 'Nama proyek' }, { k: 'Desc', t: 'biarea', l: 'Deskripsi singkat' },
        { k: 'Location', t: 'text', l: 'Lokasi' }, { k: 'Year', t: 'num', l: 'Tahun' }, { k: 'Client', t: 'text', l: 'Klien' },
        { k: 'Detail1', t: 'biarea', l: 'Rincian paragraf 1' }, { k: 'Detail2', t: 'biarea', l: 'Rincian paragraf 2' },
        { k: 'Detail3', t: 'biarea', l: 'Rincian paragraf 3' }, { k: 'Detail4', t: 'biarea', l: 'Rincian paragraf 4' } ], 'Proyek'),
      { title: 'Dipercaya oleh (nama klien)', fields: Array.from({ length: 12 }, (_, i) => ({ k: 'client' + (i + 1), t: 'text', l: 'Klien ' + (i + 1) })) },
      list('testimony', 6, 'Name', [
        { k: 'Quote', t: 'biarea', l: 'Kutipan' }, { k: 'Name', t: 'text', l: 'Nama' }, { k: 'Role', t: 'bi', l: 'Jabatan' }, { k: 'Company', t: 'text', l: 'Perusahaan' } ], 'Testimoni') ] },
    { id: 'team', icon: '👥', title: 'Tim manajemen', help: 'Kartu pimpinan. Kosongkan nama untuk menghapus.', blocks: [
      list('member', 8, 'Name', [
        { k: 'Name', t: 'text', l: 'Nama' }, { k: 'Initials', t: 'text', l: 'Inisial', h: 'Dipakai bila tidak ada foto.' },
        { k: 'Photo', t: 'image', l: 'Foto' }, { k: 'Role', t: 'bi', l: 'Jabatan' }, { k: 'Bio', t: 'biarea', l: 'Profil singkat' } ], 'Anggota tim') ] },
    { id: 'news', icon: '📰', title: 'Berita', help: 'Kabar terbaru perusahaan.', blocks: [
      list('news', 6, 'TitleId', [
        { k: 'Code', t: 'text', l: 'Kode unik (huruf kecil)' }, { k: 'Date', t: 'date', l: 'Tanggal' }, { k: 'Icon', t: 'icon', l: 'Ikon' },
        { k: 'Category', t: 'bi', l: 'Kategori' }, { k: 'Title', t: 'bi', l: 'Judul' }, { k: 'Excerpt', t: 'biarea', l: 'Ringkasan' },
        { k: 'Body1', t: 'biarea', l: 'Paragraf 1' }, { k: 'Body2', t: 'biarea', l: 'Paragraf 2' }, { k: 'Body3', t: 'biarea', l: 'Paragraf 3' },
        { k: 'Body4', t: 'biarea', l: 'Paragraf 4' }, { k: 'Body5', t: 'biarea', l: 'Paragraf 5' } ], 'Berita') ] },
    { id: 'careers', icon: '💼', title: 'Lowongan kerja', help: 'Tombol "Lamar" membuka email ke alamat yang diatur di menu Kontak.', blocks: [
      list('career', 8, 'TitleId', [
        { k: 'Title', t: 'bi', l: 'Posisi' }, { k: 'Dept', t: 'bi', l: 'Divisi / bidang' }, { k: 'Location', t: 'bi', l: 'Lokasi' }, { k: 'Type', t: 'bi', l: 'Jenis kerja', h: 'Mis. Penuh waktu, Kontrak, Magang' },
        { k: 'Req1', t: 'bi', l: 'Persyaratan 1' }, { k: 'Req2', t: 'bi', l: 'Persyaratan 2' }, { k: 'Req3', t: 'bi', l: 'Persyaratan 3' },
        { k: 'Req4', t: 'bi', l: 'Persyaratan 4' }, { k: 'Req5', t: 'bi', l: 'Persyaratan 5' } ], 'Lowongan') ] },
    { id: 'faq', icon: '❓', title: 'Pertanyaan umum (FAQ)', help: 'Kosongkan pertanyaan untuk menghapus.', blocks: [
      list('faq', 10, 'QId', [{ k: 'Q', t: 'bi', l: 'Pertanyaan' }, { k: 'A', t: 'biarea', l: 'Jawaban' }], 'Pertanyaan') ] },
    { id: 'about', icon: '🏛️', title: 'Profil perusahaan', help: 'Teks "Tentang Kami": paragraf, misi, linimasa, nilai, dan sertifikasi.', blocks: [
      list('aboutPara', 4, 'Id', [{ k: '', t: 'biarea', l: 'Isi paragraf', suffixOnly: true }], 'Paragraf'),
      list('mission', 6, 'Id', [{ k: '', t: 'bi', l: 'Misi', suffixOnly: true }], 'Misi'),
      list('timeline', 8, 'TextId', [{ k: 'Year', t: 'text', l: 'Tahun', h: 'Kosong = tahun berdiri.' }, { k: 'Text', t: 'bi', l: 'Kejadian' }], 'Linimasa'),
      list('value', 8, 'TitleId', [{ k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Title', t: 'bi', l: 'Nilai' }, { k: 'Text', t: 'biarea', l: 'Penjelasan' }], 'Nilai perusahaan'),
      list('cert', 8, 'NameId', [{ k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Name', t: 'bi', l: 'Nama sertifikat / legalitas' }, { k: 'Detail', t: 'bi', l: 'Keterangan' }], 'Sertifikasi') ] },
    { group: 'Tampilan' },
    { id: 'look', icon: '🎨', title: 'Warna dan tampilan', help: 'Warna merek dan pengaturan tampil/sembunyi.', blocks: [
      { title: 'Warna utama', hint: 'Cukup ubah dua warna ini. Sistem menjaga teks tetap terbaca. Warna pendamping memakai bawaan.', fields: [
        { k: 'colorPrimary', t: 'color', l: 'Warna utama (judul, footer)' }, { k: 'colorAccent', t: 'color', l: 'Warna aksen (tombol, ikon)' } ] },
      { title: 'Tampilkan atau sembunyikan bagian', fields: [
        { k: 'showStats', t: 'bool', l: 'Angka pencapaian' }, { k: 'showProjects', t: 'bool', l: 'Proyek, klien, testimoni' }, { k: 'showTeam', t: 'bool', l: 'Tim manajemen' },
        { k: 'showNews', t: 'bool', l: 'Berita' }, { k: 'showCareers', t: 'bool', l: 'Karir' }, { k: 'showFaq', t: 'bool', l: 'FAQ' },
        { k: 'showLangSwitch', t: 'bool', l: 'Tombol ganti bahasa ID/EN' }, { k: 'showHeroArt', t: 'bool', l: 'Gambar di bagian atas' }, { k: 'sampleNotice', t: 'bool', l: 'Pita "konten contoh"' } ] },
      { title: 'Lainnya', fields: [
        { k: 'defaultLang', t: 'select', l: 'Bahasa awal', opts: [['id', 'Indonesia'], ['en', 'Inggris']] },
        { k: 'allowIndexing', t: 'bool', l: 'Boleh muncul di Google', h: 'Matikan selama website masih dalam pengerjaan.' },
        { k: 'brochureUrl', t: 'image', l: 'Berkas company profile (PDF)', accept: '.pdf' } ] },
    ] },
    { group: 'Lainnya' },
    { id: 'messages', icon: '✉️', title: 'Pesan masuk', help: 'Pesan dari formulir kontak di website.', custom: 'messages' },
    { id: 'account', icon: '🔑', title: 'Akun', help: 'Ganti kata sandi admin.', custom: 'account' },
  ];

  /* ---------------- STATE ---------------- */
  let defaults = {}, overrides = {}, work = {}, dirtyKeys = new Set(), current = 'identity';
  const val = (k) => (k in work ? work[k] : defaults[k]);
  const setVal = (k, v) => { work[k] = v; dirtyKeys.add(k); markDirty(); };
  const markDirty = () => { $('#dirty').hidden = dirtyKeys.size === 0; };

  function toast(msg, kind) {
    const t = $('#toast'); t.textContent = msg; t.className = 'toast show ' + (kind || '');
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = 'toast'), 3500);
  }
  async function api(path, opts = {}) {
    const res = await fetch(path, { credentials: 'same-origin', ...opts, headers: { ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) } });
    if (res.status === 401 && !path.includes('/login')) { showLogin(); throw new Error('Sesi berakhir. Silakan masuk lagi.'); }
    let data = null; try { data = await res.json(); } catch (e) { /* bukan JSON */ }
    if (!res.ok) throw new Error((data && (data.message || data.detail)) || 'Terjadi kesalahan (' + res.status + ')');
    return data;
  }

  /* ---------------- KOLOM ---------------- */
  function keysOf(prefix, n, f) {
    if (f.suffixOnly) return [prefix + n + 'Id', prefix + n + 'En'];
    if (f.t === 'bi' || f.t === 'biarea') return [prefix + n + f.k + 'Id', prefix + n + f.k + 'En'];
    return [prefix + n + f.k];
  }

  function control(f, keys) {
    const wrap = el('div', { class: 'field' + (f.full || f.t === 'biarea' || f.t === 'bi' || f.t === 'image' ? ' full' : '') });
    wrap.append(el('label', { text: f.l }));
    const bindText = (key, area, ph) => {
      const inp = area ? el('textarea') : el('input', { type: f.t === 'num' ? 'number' : f.t === 'date' ? 'date' : 'text' });
      inp.value = val(key) == null ? '' : String(val(key));
      if (ph) inp.placeholder = ph;
      inp.addEventListener('input', () => setVal(key, f.t === 'num' ? (inp.value === '' ? '' : Number(inp.value)) : inp.value));
      inp.dataset.key = key; return inp;
    };
    if (f.t === 'bi' || f.t === 'biarea') {
      const area = f.t === 'biarea';
      const g = el('div', { class: 'langs' });
      g.append(el('div', {}, el('div', { class: 'tag', text: 'INDONESIA' }), bindText(keys[0], area)), el('div', {}, el('div', { class: 'tag', text: 'ENGLISH' }), bindText(keys[1], area)));
      wrap.append(g);
    } else if (f.t === 'bool') {
      const cb = el('input', { type: 'checkbox' }); cb.checked = !!val(keys[0]);
      cb.addEventListener('change', () => setVal(keys[0], cb.checked));
      wrap.className = 'field'; wrap.innerHTML = ''; wrap.append(el('label', { class: 'switch' }, cb, f.l));
    } else if (f.t === 'color') {
      const c = el('input', { type: 'color' }), t = el('input', { type: 'text', maxlength: 7 });
      c.value = t.value = val(keys[0]) || '#000000';
      c.addEventListener('input', () => { t.value = c.value; setVal(keys[0], c.value); });
      t.addEventListener('input', () => { if (/^#[0-9a-fA-F]{6}$/.test(t.value)) { c.value = t.value; setVal(keys[0], t.value); } });
      wrap.append(el('div', { class: 'colorrow' }, c, t));
    } else if (f.t === 'icon') {
      const s = el('select'); s.append(el('option', { value: '', text: '(bawaan)' }));
      ICONS.forEach((i) => s.append(el('option', { value: i, text: i })));
      s.value = val(keys[0]) || ''; s.addEventListener('change', () => setVal(keys[0], s.value)); wrap.append(s);
    } else if (f.t === 'select') {
      const s = el('select'); f.opts.forEach(([v, l]) => s.append(el('option', { value: v, text: l })));
      s.value = val(keys[0]); s.addEventListener('change', () => setVal(keys[0], s.value)); wrap.append(s);
    } else if (f.t === 'image') {
      const inp = bindText(keys[0], false, 'assets/img/nama-berkas.jpg');
      const file = el('input', { type: 'file', accept: f.accept || 'image/*', hidden: true });
      const prev = el('img', { class: 'imgprev', hidden: true });
      const show = () => { const v = inp.value; if (v && /\.(jpe?g|png|webp|gif|svg)$/i.test(v)) { prev.src = '/' + v.replace(/^\//, ''); prev.hidden = false; } else prev.hidden = true; };
      inp.addEventListener('input', show); show();
      const btn = el('button', { class: 'btn small', type: 'button', text: 'Unggah berkas', onclick: () => file.click() });
      file.addEventListener('change', async () => {
        if (!file.files[0]) return; const fd = new FormData(); fd.append('file', file.files[0]);
        try { btn.disabled = true; const r = await api('/api/admin/upload', { method: 'POST', body: fd }); inp.value = r.path; setVal(keys[0], r.path); show(); toast('Berkas terunggah.', 'good'); }
        catch (e) { toast(e.message, 'bad'); } finally { btn.disabled = false; file.value = ''; }
      });
      wrap.append(el('div', { class: 'row' }, inp, btn, file), prev);
    } else {
      wrap.append(bindText(keys[0], f.t === 'area'));
    }
    if (f.h) wrap.append(el('small', { text: f.h }));
    return wrap;
  }

  /* ---------------- DAFTAR ITEM ---------------- */
  function renderList(b) {
    const box = el('div', { class: 'items' });
    for (let n = 1; n <= b.count; n++) {
      const tk = b.prefix + n + b.titleKey;
      const title = () => String(val(tk) || val(tk.replace(/Id$/, 'En')) || '').trim();
      const item = el('div', { class: 'item' });
      const label = el('span', { class: 'item-title' });
      const refresh = () => { const t = title(); label.textContent = t || '(kosong — isi untuk menambah ' + b.label.toLowerCase() + ')'; item.classList.toggle('empty', !t); };
      const head = el('div', { class: 'item-head', onclick: () => item.classList.toggle('open') }, el('span', { class: 'item-no', text: n }), label, el('span', { class: 'chev', text: '▶' }));
      const body = el('div', { class: 'item-body' });
      const grid = el('div', { class: 'grid' });
      b.fields.forEach((f) => grid.append(control(f, keysOf(b.prefix, n, f))));
      body.append(grid);
      body.append(el('div', { class: 'item-actions' }, el('button', { class: 'btn small danger', type: 'button', text: 'Kosongkan item ini', onclick: () => {
        if (!confirm('Kosongkan ' + b.label.toLowerCase() + ' nomor ' + n + '? Item ini akan hilang dari website setelah Anda menyimpan.')) return;
        b.fields.forEach((f) => keysOf(b.prefix, n, f).forEach((k) => { if (typeof defaults[k] === 'number') setVal(k, 0); else setVal(k, ''); }));
        render(); } })));
      body.addEventListener('input', refresh); item.append(head, body); refresh(); box.append(item);
    }
    return el('div', { class: 'card' }, el('h3', { text: b.label }), el('p', { class: 'hint', text: 'Klik satu baris untuk membuka dan mengubahnya. Kosongkan judul untuk menyembunyikan item.' }), box);
  }

  /* ---------------- PESAN & AKUN ---------------- */
  async function renderMessages(root) {
    root.append(el('p', { class: 'muted', text: 'Memuat…' }));
    const { messages } = await api('/api/admin/messages'); root.innerHTML = '';
    updateBadge(messages.filter((m) => !m.is_read).length);
    if (!messages.length) { root.append(el('div', { class: 'empty-state', text: 'Belum ada pesan masuk.' })); return; }
    messages.forEach((m) => {
      const card = el('div', { class: 'msg' + (m.is_read ? '' : ' unread') },
        el('div', { class: 'msg-top' }, el('span', { class: 'msg-name', text: m.name }), el('span', { class: 'msg-meta', text: m.created_at })),
        el('div', { class: 'msg-meta', text: [m.email, m.phone, m.service].filter(Boolean).join(' · ') }),
        el('div', { class: 'msg-text', text: m.message }),
        el('div', { class: 'item-actions' },
          el('a', { class: 'btn small', href: 'mailto:' + m.email + '?subject=' + encodeURIComponent('Re: pesan Anda'), text: 'Balas lewat email' }),
          !m.is_read && el('button', { class: 'btn small', text: 'Tandai sudah dibaca', onclick: async () => { await api('/api/admin/messages/' + m.id + '/read', { method: 'POST' }); render(); } }),
          el('button', { class: 'btn small danger', text: 'Hapus', onclick: async () => { if (confirm('Hapus pesan ini selamanya?')) { await api('/api/admin/messages/' + m.id, { method: 'DELETE' }); render(); } } })));
      root.append(card);
    });
  }
  function updateBadge(n) { const b = $('#badge-messages'); if (b) { b.textContent = n; b.hidden = !n; } }

  function renderAccount(root) {
    const cur = el('input', { type: 'password', autocomplete: 'current-password' }), nw = el('input', { type: 'password', autocomplete: 'new-password' }), nw2 = el('input', { type: 'password', autocomplete: 'new-password' });
    const msg = el('div', { class: 'err' });
    const btn = el('button', { class: 'btn primary', type: 'button', text: 'Ganti kata sandi', onclick: async () => {
      msg.textContent = '';
      if (nw.value.length < 8) { msg.textContent = 'Kata sandi baru minimal 8 karakter.'; return; }
      if (nw.value !== nw2.value) { msg.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
      try { await api('/api/admin/password', { method: 'POST', body: JSON.stringify({ current: cur.value, new: nw.value }) }); cur.value = nw.value = nw2.value = ''; toast('Kata sandi diganti.', 'good'); } catch (e) { msg.textContent = e.message; } } });
    const reset = el('button', { class: 'btn danger', type: 'button', text: 'Kembalikan semua isi ke bawaan', onclick: async () => {
      if (!confirm('Semua perubahan isi website akan dihapus dan kembali ke isi bawaan template. Pesan masuk tidak terhapus. Lanjutkan?')) return;
      try { await api('/api/admin/reset', { method: 'POST' }); toast('Isi dikembalikan ke bawaan.', 'good'); await load(); render(); } catch (e) { toast(e.message, 'bad'); } } });
    root.append(el('div', { class: 'card' }, el('h3', { text: 'Ganti kata sandi' }), el('div', { class: 'grid' },
      el('div', { class: 'field full' }, el('label', { text: 'Kata sandi sekarang' }), cur), el('div', { class: 'field' }, el('label', { text: 'Kata sandi baru (minimal 8 karakter)' }), nw), el('div', { class: 'field' }, el('label', { text: 'Ulangi kata sandi baru' }), nw2)), msg, el('div', { class: 'item-actions' }, btn)),
      el('div', { class: 'card' }, el('h3', { text: 'Cadangkan dan pulihkan isi' }),
        el('p', { class: 'hint', text: 'Unduh seluruh perubahan isi website ke satu berkas, atau pulihkan dari berkas cadangan. Memulihkan akan MENGGANTI semua isi saat ini. Pesan masuk dan akun admin tidak ikut.' }),
        el('div', { class: 'item-actions' },
          el('a', { class: 'btn', href: '/api/admin/export', download: 'pengaturan-website.json', text: 'Unduh cadangan' }),
          (() => {
            const f = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
            f.addEventListener('change', async () => {
              const file = f.files[0]; if (!file) return;
              if (!confirm('Semua isi saat ini akan diganti dengan isi dari berkas "' + file.name + '". Lanjutkan?')) { f.value = ''; return; }
              try {
                const body = await file.text(); JSON.parse(body);
                const r = await api('/api/admin/import', { method: 'POST', body });
                toast('Dipulihkan: ' + r.imported + ' isian' + (r.skipped ? ' (' + r.skipped + ' dilewati)' : '') + '.', 'good'); await load(); render();
              } catch (e) { toast(e.message || 'Berkas tidak valid.', 'bad'); } finally { f.value = ''; }
            });
            return el('span', {}, f, el('button', { class: 'btn', type: 'button', text: 'Pulihkan dari berkas…', onclick: () => f.click() }));
          })())),
      el('div', { class: 'card' }, el('h3', { text: 'Mulai dari awal' }), el('p', { class: 'hint', text: 'Menghapus semua perubahan yang pernah Anda simpan, sehingga website kembali ke isi bawaan template.' }), reset));
  }

  /* ---------------- RENDER ---------------- */
  function renderNav() {
    const nav = $('#nav'); nav.innerHTML = '';
    SECTIONS.forEach((s) => {
      if (s.group) { nav.append(el('div', { class: 'grp', text: s.group })); return; }
      const b = el('button', { class: s.id === current ? 'on' : '', onclick: () => go(s.id) }, s.icon + ' ' + s.title);
      if (s.id === 'messages') b.append(el('span', { class: 'badge', id: 'badge-messages', hidden: true }));
      nav.append(b);
    });
  }
  async function render() {
    const s = SECTIONS.find((x) => x.id === current); renderNav();
    $('#page-title').textContent = s.title; $('#page-help').textContent = s.help || '';
    $('#btn-save').hidden = !!s.custom; const root = $('#content'); root.innerHTML = '';
    try {
      if (s.custom === 'messages') return await renderMessages(root);
      if (s.custom === 'account') return renderAccount(root);
      s.blocks.forEach((b) => {
        if (b.type === 'list') return root.append(renderList(b));
        const g = el('div', { class: 'grid' }); b.fields.forEach((f) => g.append(control(f, keysOf('', '', f).map((k, i) => (f.suffix ? f.suffix[i] : k)))));
        root.append(el('div', { class: 'card' }, el('h3', { text: b.title }), b.hint && el('p', { class: 'hint', text: b.hint }), g));
      });
    } catch (e) { root.append(el('div', { class: 'err', text: e.message })); }
  }
  function go(id) {
    if (dirtyKeys.size && !confirm('Ada perubahan yang belum disimpan. Pindah menu tanpa menyimpan? (Isian tetap tertahan di halaman ini, tetapi hilang bila halaman ditutup.)')) return;
    current = id; render();
  }

  async function save() {
    if (!dirtyKeys.size) { toast('Tidak ada perubahan untuk disimpan.'); return; }
    const values = {}; dirtyKeys.forEach((k) => { values[k] = work[k]; });
    const btn = $('#btn-save'); btn.disabled = true;
    try {
      const r = await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ values }) });
      dirtyKeys.clear(); markDirty(); toast('Tersimpan. Muat ulang website untuk melihat hasilnya.', 'good');
      if (r.ignored && r.ignored.length) console.warn('Diabaikan:', r.ignored);
    } catch (e) { toast(e.message, 'bad'); } finally { btn.disabled = false; }
  }

  async function load() { const d = await api('/api/admin/defaults'); defaults = d.defaults; overrides = d.overrides; work = { ...overrides }; dirtyKeys.clear(); markDirty(); }
  async function showLogin() {
    $('#app-view').hidden = true; $('#login-view').hidden = false;
    let needed = false;
    try { needed = (await (await fetch('/api/admin/setup')).json()).needed === true; } catch (e) { /* anggap sudah ada akun */ }
    $('#setup-form').hidden = !needed; $('#login-form').hidden = needed;
    (needed ? $('#su-user') : $('#lg-user')).focus();
  }
  $('#setup-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('#su-err'); err.textContent = '';
    if ($('#su-pass').value.length < 8) { err.textContent = 'Kata sandi minimal 8 karakter.'; return; }
    if ($('#su-pass').value !== $('#su-pass2').value) { err.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
    try {
      await api('/api/admin/setup', { method: 'POST', body: JSON.stringify({ username: $('#su-user').value.trim(), password: $('#su-pass').value }) });
      $('#su-pass').value = $('#su-pass2').value = ''; showApp();
    } catch (x) { err.textContent = x.message; }
  });
  async function showApp() { $('#login-view').hidden = true; $('#app-view').hidden = false; await load(); render(); try { const m = await api('/api/admin/messages'); updateBadge(m.messages.filter((x) => !x.is_read).length); } catch (e) { /* abaikan */ } }

  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault(); $('#lg-err').textContent = '';
    try { await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ username: $('#lg-user').value.trim(), password: $('#lg-pass').value }) }); $('#lg-pass').value = ''; showApp(); }
    catch (err) { $('#lg-err').textContent = err.message; }
  });
  $('#btn-logout').addEventListener('click', async () => { try { await api('/api/admin/logout', { method: 'POST' }); } catch (e) { /* abaikan */ } showLogin(); });
  $('#btn-save').addEventListener('click', save);
  window.addEventListener('beforeunload', (e) => { if (dirtyKeys.size) { e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (!$('#app-view').hidden) save(); } });

  api('/api/admin/me').then(showApp).catch(showLogin);
})();
