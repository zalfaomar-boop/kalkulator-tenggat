/*
 * DAFTAR HARI LIBUR NASIONAL DAN CUTI BERSAMA
 * ------------------------------------------------------------------
 * Sumber : SKB 3 Menteri tentang Hari Libur Nasional dan Cuti Bersama
 *          - Tahun 2026: SKB Nomor 1497 Tahun 2025, Nomor 2 Tahun 2025,
 *            Nomor 5 Tahun 2025 (ditetapkan 19 September 2025)
 *            STATUS: sudah dicocokkan dengan Lampiran SKB (16 butir libur
 *            nasional = 17 tanggal; 6 butir cuti bersama = 8 tanggal).
 *          - Tahun 2027: SKB Menteri Agama Nomor 1205 Tahun 2026, Menteri
 *            Ketenagakerjaan Nomor 3 Tahun 2026, Menteri PANRB Nomor 2 Tahun 2026
 *            (ditetapkan 15 September 2026).
 *            STATUS: sudah dicocokkan dengan Lampiran SKB (17 butir libur
 *            nasional = 18 tanggal; 6 butir cuti bersama = 8 tanggal).
 *          Catatan Diktum KEDUA pada kedua SKB: tanggal 1 Ramadan, Idulfitri, dan
 *          Iduladha (1447 H dan 1448 H) ditetapkan dengan Keputusan Menteri Agama, sehingga
 *          dapat berubah. Perbarui daftar ini bila ada penetapan berbeda.
 *
 * Cara mengubah:
 *   - Tambah/hapus baris dengan format  ["YYYY-MM-DD", "Keterangan"].
 *   - Untuk tahun baru, tambahkan blok tahun baru dan masukkan tahunnya ke
 *     TAHUN_TERCAKUP. Di luar tahun yang tercakup, aplikasi memberi peringatan.
 *   - Jika pemerintah mengubah cuti bersama di tengah tahun, ubah di sini.
 */
(function (global) {
  var LIBUR = {
    2026: [
      ["2026-01-01", "Tahun Baru 2026 Masehi"],
      ["2026-01-16", "Isra Mikraj Nabi Muhammad SAW"],
      ["2026-02-16", "Cuti bersama Tahun Baru Imlek"],
      ["2026-02-17", "Tahun Baru Imlek 2577 Kongzili"],
      ["2026-03-18", "Cuti bersama Hari Suci Nyepi"],
      ["2026-03-19", "Hari Suci Nyepi Tahun Baru Saka 1948"],
      ["2026-03-20", "Cuti bersama Idulfitri 1447 H"],
      ["2026-03-21", "Idulfitri 1447 H"],
      ["2026-03-22", "Idulfitri 1447 H"],
      ["2026-03-23", "Cuti bersama Idulfitri 1447 H"],
      ["2026-03-24", "Cuti bersama Idulfitri 1447 H"],
      ["2026-04-03", "Wafat Yesus Kristus"],
      ["2026-04-05", "Kebangkitan Yesus Kristus (Paskah)"],
      ["2026-05-01", "Hari Buruh Internasional"],
      ["2026-05-14", "Kenaikan Yesus Kristus"],
      ["2026-05-15", "Cuti bersama Kenaikan Yesus Kristus"],
      ["2026-05-27", "Iduladha 1447 H"],
      ["2026-05-28", "Cuti bersama Iduladha 1447 H"],
      ["2026-05-31", "Hari Raya Waisak 2570 BE"],
      ["2026-06-01", "Hari Lahir Pancasila"],
      ["2026-06-16", "1 Muharam Tahun Baru Islam 1448 H"],
      ["2026-08-17", "Proklamasi Kemerdekaan RI"],
      ["2026-08-25", "Maulid Nabi Muhammad SAW"],
      ["2026-12-24", "Cuti bersama Kelahiran Yesus Kristus"],
      ["2026-12-25", "Kelahiran Yesus Kristus (Natal)"]
    ],
    2027: [
      ["2027-01-01", "Tahun Baru 2027 Masehi"],
      ["2027-01-05", "Isra Mikraj Nabi Muhammad SAW 1448 H"],
      ["2027-02-05", "Cuti bersama Tahun Baru Imlek"],
      ["2027-02-06", "Tahun Baru Imlek 2578 Kongzili"],
      ["2027-03-08", "Hari Suci Nyepi Tahun Baru Saka 1949"],
      ["2027-03-09", "Cuti bersama Idulfitri 1448 H"],
      ["2027-03-10", "Idulfitri 1448 H"],
      ["2027-03-11", "Idulfitri 1448 H"],
      ["2027-03-12", "Cuti bersama Idulfitri 1448 H"],
      ["2027-03-15", "Cuti bersama Idulfitri 1448 H"],
      ["2027-03-25", "Cuti bersama Wafat Yesus Kristus"],
      ["2027-03-26", "Wafat Yesus Kristus"],
      ["2027-03-28", "Kebangkitan Yesus Kristus (Paskah)"],
      ["2027-05-01", "Hari Buruh Internasional"],
      ["2027-05-06", "Kenaikan Yesus Kristus"],
      ["2027-05-17", "Iduladha 1448 H"],
      ["2027-05-18", "Cuti bersama Iduladha 1448 H"],
      ["2027-05-19", "Cuti bersama Hari Raya Waisak"],
      ["2027-05-20", "Hari Raya Waisak 2571 BE"],
      ["2027-06-01", "Hari Lahir Pancasila"],
      ["2027-06-06", "1 Muharam Tahun Baru Islam 1449 H"],
      ["2027-08-15", "Maulid Nabi Muhammad SAW"],
      ["2027-08-17", "Proklamasi Kemerdekaan RI"],
      ["2027-12-24", "Cuti bersama Kelahiran Yesus Kristus"],
      ["2027-12-25", "Kelahiran Yesus Kristus (Natal)"],
      ["2027-12-26", "Isra Mikraj Nabi Muhammad SAW 1449 H"]
    ]
  };

  var TAHUN_TERCAKUP = [2026, 2027];

  var peta = {};
  Object.keys(LIBUR).forEach(function (th) {
    LIBUR[th].forEach(function (b) { peta[b[0]] = b[1]; });
  });

  var data = { peta: peta, tahunTercakup: TAHUN_TERCAKUP };
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else global.DATA_LIBUR = data;
})(this);
