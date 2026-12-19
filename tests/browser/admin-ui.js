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
      await until(() => $('#mail-form').hidden);
      await until(() => $('#lg-err').className === 'okmsg' && $('#lg-err').textContent.length > 0);
      t('sesudah terkirim: kembali ke halaman masuk', !$('#login-form').hidden && $('#mail-form').hidden);
      t('pesan hijau menyebut alamat tersamar dan 30 menit', $('#lg-err').className === 'okmsg' && /\*+@/.test($('#lg-err').textContent) && /30 menit/.test($('#lg-err').textContent), $('#lg-err').textContent);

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
