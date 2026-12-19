/* Menu Warna dan tampilan: warna merek, tampil/sembunyi bagian, pengaturan mesin pencari. */

export const tampilan = { id: 'look', icon: '🎨', title: 'Warna dan tampilan', help: 'Warna merek dan pengaturan tampil/sembunyi.', blocks: [
    { title: 'Warna utama', hint: 'Cukup ubah dua warna ini; Anda bebas memilih warna apa pun. Warna pendamping (lebih terang atau gelap) dihitung otomatis.', fields: [
      { k: 'colorPrimary', t: 'color', l: 'Warna utama (judul, footer)' }, { k: 'colorAccent', t: 'color', l: 'Warna aksen (tombol, ikon)' } ] },
    { title: 'Tampilkan atau sembunyikan bagian', fields: [
      { k: 'showStats', t: 'bool', l: 'Angka pencapaian' }, { k: 'showProjects', t: 'bool', l: 'Proyek, klien, testimoni' }, { k: 'showTeam', t: 'bool', l: 'Tim manajemen' },
      { k: 'showNews', t: 'bool', l: 'Berita' }, { k: 'showCareers', t: 'bool', l: 'Karir' }, { k: 'showFaq', t: 'bool', l: 'FAQ' },
      { k: 'showReadingProgress', t: 'bool', l: 'Bilah progres baca di bawah header' }, { k: 'showLangSwitch', t: 'bool', l: 'Tombol ganti bahasa ID/EN' }, { k: 'showHeroArt', t: 'bool', l: 'Gambar di bagian atas' }, { k: 'sampleNotice', t: 'bool', l: 'Pita "konten contoh"' } ] },
    { title: 'Lainnya', fields: [
      { k: 'defaultLang', t: 'select', l: 'Bahasa awal', opts: [['id', 'Indonesia'], ['en', 'Inggris']] },
      { k: 'allowIndexing', t: 'bool', l: 'Boleh muncul di Google', h: 'Matikan selama website masih dalam pengerjaan.' },
      { k: 'brochureUrl', t: 'image', l: 'Berkas company profile (PDF)', accept: '.pdf' } ] },
    { title: 'Pengaturan untuk mesin pencari', hint: 'Biasanya tidak perlu diubah.', fields: [
      { k: 'sitemapChangefreq', t: 'select', l: 'Seberapa sering isi berubah', opts: [['daily', 'Harian'], ['weekly', 'Mingguan'], ['monthly', 'Bulanan'], ['yearly', 'Tahunan']] },
      { k: 'sitemapPriority', t: 'text', l: 'Prioritas (0.0 sampai 1.0)' } ] },
  ] };
