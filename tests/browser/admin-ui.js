/* Uji panel admin di browser nyata. Disisipkan sebagai <script> ke halaman /admin oleh tests/browser/run.sh
   (hanya untuk server UJI). Hasil ditulis ke <pre id="hasil">. Lihat tests/README.md. */
(function () {
  const out = []; let pass = 0, fail = 0;
  const t = (n, c, x) => { if (c) { pass++; out.push('LULUS  ' + n); } else { fail++; out.push('GAGAL  ' + n + (x ? ' :: ' + x : '')); } };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  async function until(f, ms = 5000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (f()) return true; } catch (e) { /* tunggu */ } await sleep(50); } return false; }
  const errs = []; window.addEventListener('error', (e) => errs.push(e.message)); window.addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
  const P = window.__UJI || {};   // { user, pass } diisi pelari uji
  async function post(path, body) { const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }); return r.status; }

  (async () => {
    try {
      // ---------- halaman masuk
      await until(() => !$('#login-view').hidden && !$('#login-form').hidden);
      t('modul JS termuat: halaman masuk tampil', !$('#login-form').hidden);
      t('tautan Lupa kata sandi ada', !$('#go-forgot').hidden);
      const eyes = $$('.login-card .pw-eye').length, pws = $$('.login-card .pw-wrap input').length;
      t('SETIAP kolom sandi punya ikon mata', eyes === 9 && eyes === pws, 'mata=' + eyes + ' kolom=' + pws);
      const np2 = $('#np-pass2'), eye = np2.parentNode.querySelector('.pw-eye');
      np2.value = 'x'; eye.click(); t('klik mata: sandi tampak', np2.type === 'text'); eye.click(); t('klik lagi: tersembunyi', np2.type === 'password'); np2.value = '';

      // ---------- lupa kata sandi
      $('#lg-user').value = P.user; $('#go-forgot').click();
      t('form lupa kata sandi tampil', !$('#mail-form').hidden && $('#login-form').hidden);
      $('#ml-id').value = 'tidak-ada-orang'; $('#mail-form').requestSubmit();
      await until(() => $('#ml-err').textContent.length > 0);
      t('akun tak dikenal: pesan jelas "tidak terdaftar"', /tidak terdaftar/.test($('#ml-err').textContent), $('#ml-err').textContent);
      t('tidak ada kalimat "Jika akun itu terdaftar"', !/Jika akun/.test(document.body.innerText));
      $('#ml-id').value = P.user; const go = $('#ml-go'); $('#mail-form').requestSubmit();
      t('tombol terkunci selama mengirim', go.disabled === true && /Mengirim/.test(go.textContent));
      $('#mail-form').requestSubmit(); $('#mail-form').requestSubmit();
      await until(() => !$('#rs-done').hidden);
      t('sesudah terkirim: hanya kartu berhasil, tanpa formulir masuk atau formulir lupa sandi', !$('#rs-done').hidden && $('#login-form').hidden && $('#mail-form').hidden);
      t('kartu berhasil: tanda centang dan judul', /✓/.test($('#rs-done .done-icon').textContent) && /terkirim/i.test($('#rs-done h1').textContent));
      t('kartu berhasil: pesan menyebut alamat tersamar, folder spam, 30 menit, sekali pakai', /\*+@/.test($('#rs-done-msg').textContent) && /spam/.test($('#rs-done-msg').textContent) && /30 menit/.test($('#rs-done-msg').textContent) && /sekali/.test($('#rs-done-msg').textContent), $('#rs-done-msg').textContent);
      t('kartu berhasil: tidak ada kolom isian', $$('#rs-done input').length === 0);
      t('kartu berhasil: ada tombol kembali ke halaman masuk', /Kembali ke halaman masuk/.test($('#rs-back').textContent));
      $('#rs-back').click();
      t('tombol kembali: halaman masuk tampil, kartu berhasil hilang', !$('#login-form').hidden && $('#rs-done').hidden);

      // ---------- login
      $('#lg-err').textContent = ''; $('#lg-err').className = 'err';   // kosongkan pesan hijau lama agar yang dibaca benar-benar jawaban baru
      $('#lg-user').value = P.user; $('#lg-pass').value = 'salah-sandi-xx'; $('#login-form').requestSubmit();
      await until(() => $('#lg-err').textContent.length > 0 && $('#lg-err').className === 'err');
      t('sandi salah: pesan galat, tetap di halaman masuk', /salah/i.test($('#lg-err').textContent) && !$('#login-view').hidden, $('#lg-err').textContent);
      $('#lg-pass').value = P.pass; $('#login-form').requestSubmit();
      await until(() => !$('#app-view').hidden);
      t('login benar: aplikasi admin tampil', !$('#app-view').hidden && $('#login-view').hidden);
      await until(() => $$('#nav button').length > 5);
      const nav = $$('#nav button'); t('menu samping memuat semua 13 menu', nav.length === 13, 'menu=' + nav.length);
      t('judul halaman terisi', ($('#page-title').textContent || '').length > 0);

      // ---------- setiap menu dapat dibuka tanpa galat
      let bukaGagal = [];
      for (let i = 0; i < nav.length; i++) {
        $$('#nav button')[i].click(); await sleep(250);
        const nama = $$('#nav button')[i].textContent.trim();
        const isi = $('#content');
        if (!isi || (isi.children.length === 0)) bukaGagal.push(nama);
        if ($('#content .err') && /Cannot|undefined|is not/.test($('#content .err').textContent)) bukaGagal.push(nama + ' (galat)');
      }
      t('semua ' + nav.length + ' menu terbuka dan berisi', bukaGagal.length === 0, bukaGagal.join(', '));

      // ---------- ubah isian + simpan
      $$('#nav button')[0].click(); await sleep(300);
      const nm = $('[data-key="name"]'); t('kolom Nama lengkap ada', !!nm);
      const asli = nm.value; nm.value = asli + ' UJI'; nm.dispatchEvent(new Event('input', { bubbles: true }));
      t('perubahan menandai "belum disimpan"', !$('#dirty').hidden);
      $('#btn-save').click(); await until(() => $('#dirty').hidden, 4000);
      t('simpan berhasil: penanda hilang', $('#dirty').hidden);
      const ovr = await (await fetch('/api/admin/defaults')).json();
      t('nilai tersimpan di server', ovr.overrides && ovr.overrides.name === asli + ' UJI', JSON.stringify(ovr.overrides).slice(0, 80));
      const pub = await (await fetch('/js/variabel.js')).text();
      t('website publik memakai nilai baru', pub.indexOf(asli + ' UJI') > -1);

      // ---------- pindah menu dengan perubahan yang belum disimpan: dialog simpan / jangan simpan / batal
      const menu = (re) => $$('#nav button').find((b) => re.test(b.textContent));
      const dlg = () => $('.dlg-lapis');
      const tombolDlg = () => $$('.dlg button').map((x) => x.textContent).join('|');
      const klik = (teks) => { const b = $$('.dlg button').find((x) => x.textContent === teks); if (b) b.click(); return !!b; };
      const ke = async (re, judul) => { menu(re).click(); await until(() => !!dlg() || judul.test($('#page-title').textContent)); };
      const ketik = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };

      await ke(/Identitas perusahaan/, /Identitas/);
      const kolomNama = () => $('[data-key="name"]');
      const asliNama = kolomNama().value;
      ketik(kolomNama(), asliNama + 'X');
      t('ubah isian: tanda "belum disimpan" muncul', !$('#dirty').hidden);
      ketik(kolomNama(), asliNama);
      t('isian dikembalikan ke nilai semula: tanda hilang (bukan lagi perubahan)', $('#dirty').hidden);

      ketik(kolomNama(), asliNama + 'X');
      menu(/Kontak dan alamat/).click(); await until(() => !!dlg());
      t('pindah menu: muncul dialog dengan 3 pilihan', tombolDlg() === 'Simpan perubahan|Jangan simpan|Batal', tombolDlg());
      klik('Batal'); await sleep(100);
      t('Batal: tetap di menu semula, isian dan tanda tetap ada', !dlg() && /Identitas/.test($('#page-title').textContent) && !$('#dirty').hidden && kolomNama().value === asliNama + 'X');

      menu(/Kontak dan alamat/).click(); await until(() => !!dlg());
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(100);
      t('tombol Esc sama dengan Batal', !dlg() && /Identitas/.test($('#page-title').textContent) && !$('#dirty').hidden);

      menu(/Kontak dan alamat/).click(); await until(() => !!dlg()); klik('Jangan simpan');
      await until(() => /Kontak/.test($('#page-title').textContent));
      t('Jangan simpan: pindah menu dan tanda "belum disimpan" HILANG', !dlg() && $('#dirty').hidden);
      menu(/Identitas perusahaan/).click(); await until(() => /Identitas/.test($('#page-title').textContent));
      t('perubahan yang dibuang tidak kembali (isian kembali ke nilai tersimpan)', kolomNama().value === asliNama && !dlg() && $('#dirty').hidden);

      menu(/Kontak dan alamat/).click(); await until(() => /Kontak/.test($('#page-title').textContent));
      t('pindah menu tanpa perubahan: langsung pindah, tanpa dialog', !dlg());

      await ke(/Identitas perusahaan/, /Identitas/);
      ketik(kolomNama(), asliNama + ' DLG');
      menu(/Kontak dan alamat/).click(); await until(() => !!dlg()); klik('Simpan perubahan');
      await until(() => /Kontak/.test($('#page-title').textContent));
      const tersimpan = await (await fetch('/api/admin/defaults')).json();
      t('Simpan perubahan: tersimpan di server, pindah menu, tanda hilang', tersimpan.overrides.name === asliNama + ' DLG' && $('#dirty').hidden && !dlg(), String(tersimpan.overrides.name));

      await ke(/Identitas perusahaan/, /Identitas/);
      ketik(kolomNama(), asliNama + ' DLG');
      t('sesudah disimpan, nilai yang sama dengan yang tersimpan bukan perubahan', $('#dirty').hidden);
      ketik(kolomNama(), asliNama);
      $('#btn-save').click(); await until(() => $('#dirty').hidden, 4000);
      const pulih = await (await fetch('/api/admin/defaults')).json();
      t('nilai dikembalikan seperti semula untuk uji berikutnya', pulih.overrides.name === asliNama && $('#dirty').hidden, String(pulih.overrides.name));

      // ---------- warna: pilihan bebas, hanya bentuk #rrggbb yang diperiksa
      const simpanWarna = async (v) => { const r = await fetch('/api/admin/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ values: v }) }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
      const mirip = await simpanWarna({ colorPrimary: '#123456', colorAccent: '#123457' });
      t('warna utama dan aksen nyaris sama: DITERIMA (tidak diatur)', mirip.s === 200 && mirip.j.success === true, JSON.stringify(mirip));
      const terang = await simpanWarna({ colorPrimary: '#ffffff', colorAccent: '#fefefe' });
      t('warna sangat terang: DITERIMA (pilihan pemilik)', terang.s === 200 && terang.j.success === true, JSON.stringify(terang));
      const css = await (await fetch('/css/style.css')).text();
      t('warna pilihan dipakai di website publik', /--navy-800:\s*#ffffff/i.test(css) && /--amber-500:\s*#fefefe/i.test(css));
      const salah = await simpanWarna({ colorPrimary: 'merah', colorAccent: '#123457' });
      t('bentuk warna salah tetap ditolak dengan pesan jelas', salah.s === 400 && /#rrggbb/.test(salah.j.message || ''), JSON.stringify(salah));
      const biasa = await simpanWarna({ colorPrimary: '#0b1f3a', colorAccent: '#f5a524' });
      t('warna dikembalikan', biasa.s === 200);

      // ---------- daftar item: tambah, ubah urutan, hapus
      const idx = $$('#nav button').findIndex((b) => /Bidang usaha/.test(b.textContent)); $$('#nav button')[idx].click(); await sleep(300);
      const before = $$('#content .item').length;
      const add = $$('#content button').find((b) => /^\+ Tambah/.test(b.textContent)); t('tombol Tambah ada', !!add);
      if (add) { add.click(); await sleep(300); t('item baru muncul', $$('#content .item').length === before + 1, before + ' -> ' + $$('#content .item').length); }

      // ---------- menu Akun: semua kartu
      const iAkun = $$('#nav button').findIndex((b) => /Akun/.test(b.textContent)); $$('#nav button')[iAkun].click(); await sleep(900);
      const judul = $$('#content .card h3').map((h) => h.textContent);
      for (const k of ['Ganti kata sandi', 'Kelola admin', 'Email server', 'Batas permintaan reset kata sandi', 'Cadangkan dan pulihkan isi', 'Mulai dari awal']) t('kartu "' + k + '" tampil', judul.includes(k), judul.join('|'));
      t('Kelola admin menampilkan akun saya', /\(Anda\)/.test($('#content').innerText) && /terverifikasi/.test($('#content').innerText));
      t('Email server menampilkan status', /Server email:|BELUM diatur/.test($('#content').innerText));
      const lim = $('#content input[type=number][max="20"]'); t('kartu batas menampilkan angka 1-20', !!lim && Number(lim.value) >= 1 && Number(lim.value) <= 20, lim && lim.value);

      // ---------- pesan masuk
      const iPesan = $$('#nav button').findIndex((b) => /Pesan masuk/.test(b.textContent)); $$('#nav button')[iPesan].click(); await sleep(700);
      t('menu Pesan masuk menampilkan pesan uji', /Halo, ini uji/.test($('#content').innerText) || /Belum ada pesan/.test($('#content').innerText));

      // ---------- keluar
      $('#btn-logout').click(); await until(() => !$('#login-view').hidden);
      t('keluar: kembali ke halaman masuk', !$('#login-view').hidden && $('#app-view').hidden);
      t('sesudah keluar API menolak (401)', (await fetch('/api/admin/me')).status === 401);
      t('tidak ada galat JavaScript selama uji', errs.length === 0, errs.join(' | '));
    } catch (e) { fail++; out.push('GAGAL  galat skrip: ' + e.message + ' | ' + (e.stack || '').split('\n')[1]); }
    out.push('HASIL: ' + pass + ' lulus, ' + fail + ' gagal');
    const pre = document.createElement('pre'); pre.id = 'hasil'; pre.textContent = out.join('\n'); document.body.appendChild(pre);
  })();
})();
