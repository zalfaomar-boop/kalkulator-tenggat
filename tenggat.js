/*
 * ATURAN TENGGAT DAN LOGIKA PERHITUNGAN
 * ------------------------------------------------------------------
 * Aturan tenggat ada di aturan.js (bersumber dari tabel acuan terbaru).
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

  var ATURAN = (typeof module !== "undefined" && module.exports)
    ? require("./aturan.js")
    : global.ATURAN;
  var REZIM = ATURAN.REZIM;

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
    if (hasil.catatanOpsi) {
      hasil.catatan = hasil.catatanOpsi + (hasil.catatan ? " " + hasil.catatan : "");
      delete hasil.catatanOpsi;
    }
    hasil.rezim = rezim.label;
    hasil.daftarRujukan = (hasil.rujukan || []).map(function (k) {
      return ATURAN.PERATURAN[k] ? ATURAN.PERATURAN[k].judul : k;
    });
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
    PERATURAN: ATURAN.PERATURAN,
    URUTAN_UPAYA: ATURAN.URUTAN_UPAYA,
    SUMBER: ATURAN.SUMBER,
    resolusiAturan: resolusiAturan,
    parse: parse, iso: iso, tambahHari: tambahHari, formatPanjang: formatPanjang,
    hariIniLokal: hariIniLokal, alasanLibur: alasanLibur, hariKerja: hariKerja,
    hitungTenggat: hitungTenggat, validasiTanggal: validasiTanggal, buatICS: buatICS,
    tahunTercakup: DATA_LIBUR.tahunTercakup
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else global.Tenggat = API;
})(this);
