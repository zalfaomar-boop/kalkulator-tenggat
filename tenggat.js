/*
 * ATURAN TENGGAT DAN LOGIKA PERHITUNGAN
 * ------------------------------------------------------------------
 * Aturan tenggat bersumber dari "Tabel Upaya Hukum Perkara Hukum"
 * (kolom Tenggang Waktu Formil serta Dasar Hukum & Keterangan Pokok).
 *
 * Konvensi hitung:
 *  1. Tanggal awal (dies a quo) tidak dihitung; hari ke-1 = keesokan harinya.
 *  2. Hari kalender: semua hari dihitung. Jika hari terakhir jatuh pada
 *     Sabtu/Minggu/libur nasional/cuti bersama, batas digeser ke hari kerja
 *     berikutnya (pola SEMA Nomor 3 Tahun 1994).
 *  3. Hari kerja: hanya Senin-Jumat yang bukan libur nasional/cuti bersama
 *     (Perma Nomor 7 Tahun 2016 Pasal 4 ayat (1)).
 */
(function (global) {
  var DATA_LIBUR = (typeof module !== "undefined" && module.exports)
    ? require("./libur.js")
    : global.DATA_LIBUR;

  // ---------------------------------------------------------------- aturan
  var PK_UMUM_ALASAN = {
    label: "Alasan PK",
    opsi: [
      { id: "tipu", label: "Kebohongan/tipu muslihat atau bukti palsu",
        labelTanggal: "Tanggal kebohongan/tipu muslihat diketahui, atau putusan pidana kepalsuan berkekuatan hukum tetap" },
      { id: "novum", label: "Ditemukan surat bukti menentukan (novum)",
        labelTanggal: "Tanggal novum ditemukan" },
      { id: "petitum", label: "Dikabulkan lebih dari yang dituntut / bagian tuntutan belum diputus / kekhilafan atau kekeliruan nyata",
        labelTanggal: "Tanggal putusan berkekuatan hukum tetap" },
      { id: "bertentangan", label: "Putusan-putusan yang bertentangan",
        labelTanggal: "Tanggal putusan terakhir yang bertentangan berkekuatan hukum tetap" }
    ]
  };

  var DASAR_PK_UMUM = "Alasan PK dibatasi secara limitatif (Pasal 67 UU Nomor 14 Tahun 1985 tentang Mahkamah Agung sebagaimana diubah dengan UU Nomor 3 Tahun 2009). Tenggang waktu 180 hari dihitung (i) sejak kebohongan/tipu muslihat diketahui atau putusan pidana kepalsuan berkekuatan tetap; (ii) sejak novum ditemukan; (iii) sejak putusan berkekuatan hukum tetap untuk alasan kelebihan petitum/bagian belum diputus/kekhilafan; atau (iv) sejak putusan terakhir yang bertentangan berkekuatan tetap (Pasal 69 UU Nomor 14 Tahun 1985).";

  var REZIM = {
    perdata: {
      label: "Perdata Umum",
      upaya: {
        banding: {
          label: "Banding", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan PN perdata tingkat pertama",
          pilihan: {
            label: "Kehadiran pemohon saat putusan diucapkan",
            opsi: [
              { id: "hadir", label: "Hadir", labelTanggal: "Tanggal putusan diucapkan" },
              { id: "tidak", label: "Tidak hadir", labelTanggal: "Tanggal putusan diberitahukan" }
            ]
          },
          dasar: "Tenggang waktu banding perdata dirumuskan 14 hari sejak putusan diucapkan atau diberitahukan kepada pihak yang tidak hadir, dengan mengacu pada konstruksi tenggang waktu dalam HIR melalui penafsiran Pasal 195 dan Pasal 196 HIR (putusan baru dapat dieksekusi setelah semua upaya hukum biasa lewat waktunya); analisis praktik perdata menetapkan 14 hari sebagai batas banding."
        },
        kasasi: {
          label: "Kasasi", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan pengadilan tingkat akhir (perdata)",
          labelTanggal: "Tanggal putusan/penetapan diberitahukan kepada pemohon",
          dasar: "Kasasi perdata diajukan dalam 14 hari sejak putusan atau penetapan diberitahukan kepada pemohon, mengikuti konstruksi tenggang waktu kasasi dalam Undang-Undang tentang Mahkamah Agung."
        },
        pk: {
          label: "Peninjauan Kembali (PK)", tipe: "hitung", hari: 180, satuan: "kalender",
          objek: "Putusan perdata berkekuatan hukum tetap",
          pilihan: PK_UMUM_ALASAN,
          dasar: DASAR_PK_UMUM
        }
      }
    },

    pidana: {
      label: "Pidana",
      upaya: {
        banding: {
          label: "Banding", tipe: "hitung", hari: 7, satuan: "kalender",
          objek: "Putusan pengadilan tingkat pertama perkara pidana",
          pilihan: {
            label: "Kehadiran terdakwa saat putusan dijatuhkan",
            opsi: [
              { id: "hadir", label: "Hadir", labelTanggal: "Tanggal putusan dijatuhkan" },
              { id: "tidak", label: "Tidak hadir", labelTanggal: "Tanggal putusan diberitahukan kepada terdakwa" }
            ]
          },
          dasar: "Permintaan banding diajukan selambat-lambatnya 7 hari sesudah putusan dijatuhkan atau 7 hari setelah putusan diberitahukan kepada terdakwa yang tidak hadir, dan dicatat dalam register banding (pedoman teknis administrasi dan teknis peradilan).",
          akibatLewat: "Bila tenggang waktu 7 hari dilampaui, permohonan banding tetap dapat dicatat dengan keterangan telah lewat waktu, namun secara substansi hak banding dianggap gugur, pihak dianggap menerima putusan, dan putusan menjadi dasar untuk eksekusi."
        },
        kasasi: {
          label: "Kasasi", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan pidana tingkat banding atau putusan yang menurut hukum langsung dapat dikasasi",
          labelTanggal: "Tanggal putusan diberitahukan",
          dasar: "Tenggang waktu kasasi pidana mengikuti pola kasasi perdata (14 hari sejak pemberitahuan putusan), berdasar asas keseragaman tenggang waktu kasasi dalam hukum acara Mahkamah Agung.",
          catatan: "Tabel menulis \"± 14 hari\". Pastikan angka ini sesuai dengan hukum acara pidana yang berlaku saat ini."
        },
        pk: {
          label: "Peninjauan Kembali (PK)", tipe: "info",
          objek: "Putusan pidana berkekuatan hukum tetap",
          pilihan: {
            label: "Alasan PK",
            opsi: [
              { id: "novum", label: "Keadaan/bukti baru yang berpotensi menghasilkan putusan bebas, lepas, tidak dapat diterima, atau lebih ringan" },
              { id: "suap", label: "Hakim pemidana menerima suap" },
              { id: "khilaf", label: "Kekhilafan hakim atau kekeliruan nyata" }
            ]
          },
          pesanInfo: "Tanggal batas tidak dihitung. Tenggang waktu PK pidana mengikuti pembagian alasan, tetapi angka harinya tidak dirinci secara eksplisit. Verifikasi ke teks pasal sebelum mengajukan.",
          dasar: "Undang-Undang Nomor 20 Tahun 2025, Pasal 318 ayat (5) jo. analisis peninjauan kembali pidana. PK pidana diajukan hanya setelah putusan berkekuatan hukum tetap dan atas alasan tertentu; tenggang waktu mengikuti pembagian alasan, sejalan dengan konstruksi yang meniru pola lama (Pasal 69 UU Nomor 14 Tahun 1985), meski angka harinya tidak dirinci eksplisit dalam kutipan dasarnya."
        }
      }
    },

    pailit: {
      label: "Kepailitan & PKPU",
      upaya: {
        kasasi: {
          label: "Kasasi", tipe: "hitung", hari: 8, satuan: "kalender",
          labelTanggal: "Tanggal putusan diucapkan",
          pilihan: {
            label: "Jenis putusan",
            opsi: [
              { id: "pailit", label: "Putusan pailit Pengadilan Niaga tingkat pertama",
                dasar: "Berdasarkan Pasal 11 ayat (2) UU Nomor 37 Tahun 2004 tentang Kepailitan dan PKPU, permohonan kasasi atas putusan pailit diajukan paling lambat 8 hari setelah tanggal putusan diucapkan, didaftarkan pada panitera pengadilan yang memutus pada tingkat pertama." },
              { id: "pkpu", label: "Putusan PKPU tertentu (permohonan PKPU oleh kreditor dan rencana perdamaian debitor ditolak kreditor)",
                dasar: "Setelah Putusan Mahkamah Konstitusi Nomor 23/PUU-XIX/2021 yang menafsir Pasal 235 ayat (1) dan Pasal 293 ayat (1) UU Nomor 37 Tahun 2004, kasasi dimungkinkan untuk putusan PKPU pada kondisi tertentu (khususnya bila permohonan PKPU diajukan kreditor dan rencana perdamaian debitor ditolak kreditor). Tenggang waktu mengikuti Pasal 11 ayat (2) UU Nomor 37 Tahun 2004, yakni 8 hari." }
            ]
          },
          akibatLewat: "Lewat 8 hari, kasasi dinyatakan tidak dapat diterima.",
          catatan: "Tenggat lanjutan (belum dihitung aplikasi ini): memori kasasi, kontra memori, dan pengiriman berkas ke MA paling lambat 14 hari sejak permohonan kasasi didaftarkan (Pasal 12 ayat (2)-(4) dan Pasal 13 ayat (1)-(2) UU Nomor 37 Tahun 2004)."
        },
        pk: {
          label: "Peninjauan Kembali (PK)", tipe: "hitung", satuan: "kalender",
          objek: "Putusan pailit atau putusan PKPU yang berkekuatan hukum tetap",
          labelTanggal: "Tanggal putusan berkekuatan hukum tetap",
          pilihan: {
            label: "Alasan PK",
            opsi: [
              { id: "novum", label: "Ditemukan bukti tertulis baru yang penting (novum) — 180 hari", hari: 180 },
              { id: "keliru", label: "Pengadilan Niaga melakukan kekeliruan nyata — 30 hari", hari: 30 }
            ]
          },
          dasar: "Pasal 295 ayat (2) dan Pasal 296 ayat (1) dan (2) UU Nomor 37 Tahun 2004: PK diajukan atas alasan (1) ditemukan bukti tertulis baru yang penting, paling lambat 180 hari; atau (2) pengadilan niaga melakukan kekeliruan nyata, paling lambat 30 hari; keduanya sejak tanggal putusan yang dimohonkan PK memperoleh kekuatan hukum tetap. PK terhadap putusan PKPU mengikuti skema yang sama."
        }
      }
    },

    ptun: {
      label: "Tata Usaha Negara (PTUN)",
      upaya: {
        banding: {
          label: "Banding (PTUN → PTTUN)", tipe: "info",
          objek: "Putusan PTUN tingkat pertama",
          pesanInfo: "Tanggal batas tidak dihitung. Tabel hanya memuat tenggang waktu administratif panitera; hari pasti untuk mengajukan banding mengikuti praktik umum setelah pemberitahuan putusan.",
          dasar: "Pasal 125 dan Pasal 126 UU Nomor 5 Tahun 1986 tentang Peradilan Tata Usaha Negara: setelah pernyataan banding dicatat, dalam 30 hari panitera memberitahukan kepada para pihak bahwa berkas dapat dilihat, dan salinan putusan beserta berkas perkara dikirim ke PTTUN selambat-lambatnya 60 hari sesudah pernyataan banding."
        },
        kasasi: {
          label: "Kasasi (PTUN → MA)", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan tingkat terakhir di PTUN/PTTUN",
          labelTanggal: "Tanggal putusan diberitahukan",
          dasar: "Pasal 131 ayat (2) UU Nomor 5 Tahun 1986: terhadap putusan pengadilan tingkat terakhir dapat dimohonkan kasasi ke Mahkamah Agung dengan acara yang berlaku pada MA; dikaitkan dengan ketentuan kasasi perdata yang memberi tenggang waktu 14 hari sejak pemberitahuan putusan."
        },
        pk: {
          label: "Peninjauan Kembali (PK)", tipe: "hitung", hari: 180, satuan: "kalender",
          objek: "Putusan TUN berkekuatan hukum tetap",
          pilihan: PK_UMUM_ALASAN,
          dasar: "Rezim PK TUN merujuk pada Undang-Undang tentang Mahkamah Agung sehingga alasan dan tenggang waktunya mengikuti Pasal 67 dan Pasal 69 UU Nomor 14 Tahun 1985, yaitu 180 hari dengan titik awal berbeda sesuai alasan."
        }
      }
    },

    phi: {
      label: "Hubungan Industrial (PHI)",
      upaya: {
        banding: {
          label: "Banding", tipe: "tidak_ada",
          objek: "Semua jenis perselisihan hubungan industrial di PHI",
          pesanInfo: "Tidak ada upaya hukum banding dalam perkara PHI.",
          dasar: "Pasal 56 UU Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial: PHI memeriksa perselisihan di tingkat pertama dan, untuk jenis tertentu, sekaligus terakhir. Kewenangan banding ditiadakan demi asas cepat, tepat, adil, dan murah."
        },
        kasasi: {
          label: "Kasasi",
          pilihan: {
            label: "Jenis perselisihan",
            opsi: [
              { id: "hak", label: "Perselisihan hak atau perselisihan PHK", tipe: "hitung", hari: 14, satuan: "kerja",
                subPilihan: {
                  label: "Kehadiran pemohon saat putusan dibacakan",
                  opsi: [
                    { id: "hadir", label: "Hadir", labelTanggal: "Tanggal putusan dibacakan dalam sidang" },
                    { id: "tidak", label: "Tidak hadir", labelTanggal: "Tanggal menerima pemberitahuan putusan" }
                  ]
                },
                dasar: "Pasal 110 UU Nomor 2 Tahun 2004: putusan PHI mengenai perselisihan hak dan PHK berkekuatan hukum tetap apabila tidak diajukan kasasi selambat-lambatnya 14 hari kerja (1) bagi pihak yang hadir, sejak putusan dibacakan dalam sidang majelis hakim; (2) bagi pihak yang tidak hadir, sejak tanggal menerima pemberitahuan putusan.",
                akibatLewat: "Lewat 14 hari kerja, hak kasasi gugur dan putusan berkekuatan hukum tetap." },
              { id: "kepentingan", label: "Perselisihan kepentingan atau antar serikat pekerja/buruh dalam satu perusahaan", tipe: "tidak_ada",
                pesanInfo: "Tidak dapat dimintakan kasasi. Putusan PHI ini adalah putusan tingkat pertama dan terakhir, langsung berkekuatan hukum tetap sejak diucapkan.",
                dasar: "Pasal 56 UU Nomor 2 Tahun 2004: putusan PHI mengenai perselisihan kepentingan serta perselisihan antar serikat pekerja/serikat buruh dalam satu perusahaan adalah putusan tingkat pertama dan terakhir." }
            ]
          }
        },
        pk: {
          label: "Peninjauan Kembali (PK)", tipe: "hitung", hari: 180, satuan: "kalender",
          objek: "Semua jenis putusan PHI yang telah berkekuatan hukum tetap",
          pilihan: PK_UMUM_ALASAN,
          dasar: "Pasal 57 UU Nomor 2 Tahun 2004: hukum acara PHI adalah hukum acara perdata di peradilan umum kecuali diatur khusus; karena PK tidak diatur khusus, berlaku ketentuan umum PK perdata (Pasal 67 dan Pasal 69 UU Nomor 14 Tahun 1985), 180 hari dihitung dari saat yang berbeda bergantung alasan.",
          catatan: "Untuk alasan novum: hari dan tanggal ditemukannya bukti baru harus dinyatakan di bawah sumpah dan disahkan pejabat berwenang."
        }
      }
    }
  };

  var CATATAN_PHI_EKSEKUSI = "Putusan PHI yang dinyatakan dapat dilaksanakan lebih dahulu (serta-merta) dapat dieksekusi meskipun diajukan kasasi atau PK (Pasal 108 UU Nomor 2 Tahun 2004).";

  // Menggabungkan aturan dasar upaya hukum dengan opsi yang dipilih.
  function resolusiAturan(rezimId, upayaId, pilihanId, subPilihanId) {
    var rezim = REZIM[rezimId];
    if (!rezim) return null;
    var dasar = rezim.upaya[upayaId];
    if (!dasar) return null;
    var hasil = salin(dasar);
    delete hasil.pilihan;
    if (dasar.pilihan) {
      var opsi = cari(dasar.pilihan.opsi, pilihanId);
      if (!opsi) return { perluPilihan: dasar.pilihan };
      gabung(hasil, opsi);
      hasil.labelPilihan = opsi.label;
      if (opsi.subPilihan) {
        var sub = cari(opsi.subPilihan.opsi, subPilihanId);
        if (!sub) return { perluPilihan: opsi.subPilihan, sub: true };
        gabung(hasil, sub);
      }
    }
    delete hasil.subPilihan;
    hasil.rezim = rezim.label;
    return hasil;
  }
  function cari(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function salin(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function gabung(t, s) { for (var k in s) if (k !== "id" && k !== "label") t[k] = s[k]; }

  // ------------------------------------------------------------- tanggal
  var NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
    "Agustus", "September", "Oktober", "November", "Desember"];
  var SEHARI = 86400000;

  function parse(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return null;
    var p = s.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    if (d.getUTCMonth() !== p[1] - 1) return null;
    return d;
  }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function tambahHari(d, n) { return new Date(d.getTime() + n * SEHARI); }
  function selisihHari(a, b) { return Math.round((b.getTime() - a.getTime()) / SEHARI); }
  function formatPanjang(d) {
    return NAMA_HARI[d.getUTCDay()] + ", " + d.getUTCDate() + " " + NAMA_BULAN[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }
  function hariIniLokal(now) {
    now = now || new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  function alasanLibur(d) {
    var dow = d.getUTCDay();
    if (dow === 6) return "Sabtu";
    if (dow === 0) return "Minggu";
    var l = DATA_LIBUR.peta[iso(d)];
    return l ? l : null;
  }
  function hariKerja(d) { return alasanLibur(d) === null; }

  // ------------------------------------------------------------ hitung
  function hitungTenggat(tanggalAwal, hari, satuan, hariIni) {
    var tahunDicek = {};
    var hariKe, batas, dilewati = [];

    if (satuan === "kerja") {
      var d = tanggalAwal, n = 0;
      while (n < hari) {
        d = tambahHari(d, 1);
        tahunDicek[d.getUTCFullYear()] = true;
        var a = alasanLibur(d);
        if (a === null) n++;
        else if (a !== "Sabtu" && a !== "Minggu") dilewati.push({ tanggal: d, alasan: a });
      }
      hariKe = d; batas = d;
    } else {
      hariKe = tambahHari(tanggalAwal, hari);
      batas = hariKe;
      tahunDicek[batas.getUTCFullYear()] = true;
      while (!hariKerja(batas)) {
        dilewati.push({ tanggal: batas, alasan: alasanLibur(batas) });
        batas = tambahHari(batas, 1);
        tahunDicek[batas.getUTCFullYear()] = true;
      }
    }

    var tahunTakTercakup = Object.keys(tahunDicek).map(Number)
      .filter(function (t) { return DATA_LIBUR.tahunTercakup.indexOf(t) < 0; })
      .sort();

    var sisa = selisihHari(hariIni, batas);
    var sisaKerja = null;
    if (satuan === "kerja") {
      sisaKerja = 0;
      if (sisa > 0) {
        for (var x = tambahHari(hariIni, 1); x <= batas; x = tambahHari(x, 1)) if (hariKerja(x)) sisaKerja++;
      }
    }

    var status = sisa < 0 ? "lewat" : sisa === 0 ? "hariini" : sisa < 7 ? "mendesak" : "aman";

    return {
      hariKe: hariKe,
      batas: batas,
      digeser: satuan !== "kerja" && iso(hariKe) !== iso(batas),
      dilewati: dilewati,
      sisa: sisa,
      sisaKerja: sisaKerja,
      status: status,
      tahunTakTercakup: tahunTakTercakup
    };
  }

  function validasiTanggal(str, hariIni) {
    if (!str) return { galat: "Tanggal belum diisi. Masukkan tanggal terlebih dahulu." };
    var d = parse(str);
    if (!d) return { galat: "Format tanggal tidak valid." };
    if (d > hariIni) return { galat: "Tanggal yang dimasukkan ada di masa depan (" + formatPanjang(d) + "). Periksa kembali tanggalnya." };
    return { tanggal: d };
  }

  // --------------------------------------------------------------- ICS
  function escIcs(s) {
    return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }
  function lipat(baris) {
    // Lipat baris > 75 oktet (RFC 5545), aman untuk karakter multibyte.
    var hasil = [], cur = "", len = 0, batasLen = 75;
    for (var i = 0; i < baris.length; i++) {
      var ch = baris[i];
      var b = unescape(encodeURIComponent(ch)).length;
      if (len + b > batasLen) { hasil.push(cur); cur = " "; len = 1; batasLen = 75; }
      cur += ch; len += b;
    }
    hasil.push(cur);
    return hasil.join("\r\n");
  }
  function tglIcs(d) { return iso(d).replace(/-/g, ""); }

  function buatICS(opts) {
    // opts: { batas, judul, deskripsi, sekarang }
    var now = opts.sekarang || new Date();
    var stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    var uid = "tenggat-" + now.getTime() + "-" + Math.random().toString(36).slice(2) + "@kalkulator-tenggat";
    var alarm = function (trigger, teks) {
      return ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + escIcs(teks), "TRIGGER:" + trigger, "END:VALARM"];
    };
    var baris = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kalkulator Tenggat Perkara//ID", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + uid,
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + tglIcs(opts.batas),
      "DTEND;VALUE=DATE:" + tglIcs(tambahHari(opts.batas, 1)),
      "SUMMARY:" + escIcs(opts.judul),
      "DESCRIPTION:" + escIcs(opts.deskripsi),
      "TRANSP:TRANSPARENT"
    ]
      // Pukul 09.00 pada H-7, H-3, H-1 (relatif terhadap 00.00 hari batas).
      .concat(alarm("-P6DT15H", "H-7: " + opts.judul))
      .concat(alarm("-P2DT15H", "H-3: " + opts.judul))
      .concat(alarm("-PT15H", "H-1: " + opts.judul))
      .concat(["END:VEVENT", "END:VCALENDAR"]);
    return baris.map(lipat).join("\r\n") + "\r\n";
  }

  var API = {
    REZIM: REZIM,
    CATATAN_PHI_EKSEKUSI: CATATAN_PHI_EKSEKUSI,
    resolusiAturan: resolusiAturan,
    parse: parse, iso: iso, tambahHari: tambahHari, formatPanjang: formatPanjang,
    hariIniLokal: hariIniLokal, alasanLibur: alasanLibur, hariKerja: hariKerja,
    hitungTenggat: hitungTenggat, validasiTanggal: validasiTanggal, buatICS: buatICS,
    tahunTercakup: DATA_LIBUR.tahunTercakup
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else global.Tenggat = API;
})(this);
