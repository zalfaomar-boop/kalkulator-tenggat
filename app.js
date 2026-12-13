(function () {
  "use strict";
  var T = window.Tenggat;
  var $ = function (id) { return document.getElementById(id); };
  var state = { rezim: null, upaya: null, opsi: null, sub: null, sudahHitung: false, hasil: null, aturan: null };
  var KUNCI_PANDUAN = "tenggat.panduan.sembunyikan";

  var IKON = {
    timbangan: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0L5 7Zm14 0-2.5 6a2.5 2.5 0 0 0 5 0L19 7Z"/>',
    kubah: '<path d="M4 20h16M6 20v-7M18 20v-7M5 13h14M12 4c-3.5 1.5-6 4.5-6 9h12c0-4.5-2.5-7.5-6-9ZM12 4V2.5"/>',
    palu: '<path d="m13 6 5 5M10.5 8.5l5 5M15.5 3.5l5 5-3 3-5-5 3-3ZM12.5 11.5 4 20M3 21h8"/>',
    gedung: '<path d="M3 20h18M5 20V9M19 20V9M9 20v-6h6v6M2.5 9 12 4l9.5 5"/>',
    dokumen: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
    orang: '<circle cx="9" cy="8" r="3"/><path d="M3.5 20c.5-3.5 2.8-5.5 5.5-5.5s5 2 5.5 5.5M16 5.5a3 3 0 0 1 0 5.5M17.5 14.5c1.8.6 2.8 2.6 3 5.5"/>'
  };
  var WARNA = { perdata: "#007aff", agama: "#34c759", pidana: "#ff3b30", pailit: "#ff9500", ptun: "#af52de", phi: "#30b0c7" };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function svg(nama) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IKON[nama] + "</svg>";
  }

  // ------------------------------------------------------------ tampilan
  function renderRezim() {
    var w = $("pilihRezim");
    w.innerHTML = Object.keys(T.REZIM).map(function (k) {
      var r = T.REZIM[k];
      return '<button type="button" data-id="' + k + '" aria-pressed="' + (state.rezim === k) + '" aria-label="' + esc(r.label) + '">' +
        '<span class="ikon-app" style="background:' + WARNA[k] + '">' + svg(r.ikon) + "</span>" +
        '<span class="nama">' + esc(r.singkat) + '</span><span class="ket">' + esc(r.ket) + "</span></button>";
    }).join("");
  }

  function renderSegmen(w, daftar, terpilih) {
    w.innerHTML = daftar.map(function (it) {
      return '<button type="button" data-id="' + it.id + '" aria-pressed="' + (it.id === terpilih) + '">' + esc(it.label) + "</button>";
    }).join("");
  }

  function renderDaftar(w, daftar, terpilih) {
    w.innerHTML = daftar.map(function (it) {
      return '<button type="button" class="baris" data-id="' + it.id + '" aria-pressed="' + (it.id === terpilih) + '">' +
        '<span class="cek">✓</span><span class="teks">' + esc(it.label) + "</span></button>";
    }).join("");
  }

  function render() {
    renderRezim();

    $("langkahUpaya").hidden = !state.rezim;
    if (state.rezim) {
      var up = T.REZIM[state.rezim].upaya;
      renderSegmen($("pilihUpaya"), T.URUTAN_UPAYA.filter(function (k) { return up[k]; }).map(function (k) {
        return { id: k, label: k === "pk" ? "PK" : up[k].label };
      }), state.upaya);
    }

    var dasar = state.rezim && state.upaya ? T.REZIM[state.rezim].upaya[state.upaya] : null;
    $("langkahOpsi").hidden = !(dasar && dasar.pilihan);
    if (dasar && dasar.pilihan) {
      $("judulOpsi").textContent = dasar.pilihan.label;
      renderDaftar($("pilihOpsi"), dasar.pilihan.opsi, state.opsi);
    }

    var opsi = dasar && dasar.pilihan && state.opsi
      ? dasar.pilihan.opsi.filter(function (o) { return o.id === state.opsi; })[0] : null;
    var sub = opsi && opsi.subPilihan;
    $("langkahSub").hidden = !sub;
    if (sub) {
      $("judulSub").textContent = sub.label;
      renderDaftar($("pilihSub"), sub.opsi, state.sub);
    }

    var aturan = state.upaya ? T.resolusiAturan(state.rezim, state.upaya, state.opsi, state.sub) : null;
    var lengkap = aturan && !aturan.perluPilihan;
    state.aturan = lengkap ? aturan : null;

    $("langkahTanggal").hidden = !(lengkap && aturan.tipe === "hitung");
    if (lengkap && aturan.tipe === "hitung") $("labelTanggal").textContent = aturan.labelTanggal || "Tanggal";

    if (lengkap && aturan.tipe !== "hitung") tampilInfo(aturan);
    else if (lengkap && state.sudahHitung) hitung();
    else $("panelHasil").hidden = true;
  }

  function reset() {
    state.sudahHitung = false;
    $("pesanForm").innerHTML = "";
    render();
  }

  function blokDasar(a) {
    var h = "";
    if (a.catatan) h += '<div class="pesan info">' + esc(a.catatan) + "</div>";
    h += "<details><summary>Dasar hukum dan peraturan</summary>";
    if (a.objek) h += "<p><strong>Objek putusan:</strong> " + esc(a.objek) + "</p>";
    h += "<p>" + esc(a.dasar || "") + "</p>";
    if (a.daftarRujukan && a.daftarRujukan.length) {
      h += "<h3>Peraturan dan rujukan</h3><ul>" + a.daftarRujukan.map(function (j) { return "<li>" + esc(j) + "</li>"; }).join("") + "</ul>";
    }
    return h + "</details>";
  }

  function tampilInfo(a) {
    var p = $("panelHasil");
    p.className = "hasil";
    var judul = a.tipe === "tidak_ada" ? "Upaya hukum tidak tersedia" : "Tanggal batas tidak dihitung";
    var h = '<div class="label">' + esc(a.rezim) + " · " + esc(a.label) + "</div>" +
      '<div class="tanggal">' + judul + "</div>";
    if (a.labelPilihan) h += '<div class="label">' + esc(a.labelPilihan) + "</div>";
    h += '<div class="pesan ' + (a.tipe === "tidak_ada" ? "info" : "waspada") + '">' + esc(a.pesanInfo) + "</div>";
    p.innerHTML = h + blokDasar(a);
    p.hidden = false;
  }

  function teksSisa(r) {
    if (r.status === "lewat") return "Lewat waktu " + Math.abs(r.sisa) + " hari";
    if (r.status === "hariini") return "Hari ini batas akhir";
    var s = "Sisa " + r.sisa + " hari";
    if (r.sisaKerja !== null) s += " · " + r.sisaKerja + " hari kerja";
    return s;
  }

  function barisRinci(dt, dd) { return "<div><dt>" + dt + "</dt><dd>" + dd + "</dd></div>"; }

  function hitung() {
    var a = state.aturan;
    var hariIni = T.hariIniLokal();
    var v = T.validasiTanggal($("tanggal").value, hariIni);
    if (v.galat) {
      $("pesanForm").innerHTML = '<div class="pesan galat" role="alert">' + esc(v.galat) + "</div>";
      $("panelHasil").hidden = true;
      state.hasil = null;
      return;
    }
    $("pesanForm").innerHTML = "";
    var r = T.hitungTenggat(v.tanggal, a.hari, a.satuan, hariIni);
    state.hasil = { r: r, aturan: a, awal: v.tanggal };

    var satuan = a.satuan === "kerja" ? "hari kerja" : "hari kalender";
    var h = '<div class="label">Batas akhir · ' + esc(a.rezim) + " · " + esc(a.label) + "</div>" +
      '<div class="tanggal">' + esc(T.formatPanjang(r.batas)) + "</div>" +
      '<span class="lencana ' + r.status + '">' + esc(teksSisa(r)) + "</span>";

    h += '<dl class="rincian">';
    h += barisRinci("Tenggang waktu", a.hari + " " + satuan);
    if (a.labelPilihan) h += barisRinci("Pilihan", esc(a.labelPilihan));
    h += barisRinci(esc(a.labelTanggal || "Tanggal awal"), esc(T.formatPanjang(v.tanggal)) + " (tidak dihitung)");
    h += barisRinci("Hari ke-1", esc(T.formatPanjang(T.tambahHari(v.tanggal, 1))));
    if (a.satuan === "kerja") {
      h += barisRinci("Hari kerja ke-" + a.hari, esc(T.formatPanjang(r.batas)));
      if (r.dilewati.length) h += barisRinci("Libur tidak dihitung", r.dilewati.map(function (x) {
        return esc(T.formatPanjang(x.tanggal) + " – " + x.alasan);
      }).join("<br>"));
    } else {
      h += barisRinci("Hari ke-" + a.hari, esc(T.formatPanjang(r.hariKe)));
      if (r.digeser) h += barisRinci("Pergeseran", "Hari ke-" + a.hari + " jatuh pada hari libur (" +
        r.dilewati.map(function (x) { return esc(x.alasan); }).join("; ") + "), batas bergeser ke hari kerja berikutnya.");
    }
    h += "</dl>";

    if (r.tahunTakTercakup.length) {
      h += '<div class="pesan waspada"><strong>Daftar hari libur tahun ' + r.tahunTakTercakup.join(", ") +
        " belum tersedia.</strong> Untuk tahun tersebut hanya Sabtu dan Minggu yang diperhitungkan. Verifikasi manual terhadap libur nasional dan cuti bersama.</div>";
    }
    if (r.status === "lewat" && a.akibatLewat) h += '<div class="pesan galat"><strong>Akibat lewat waktu:</strong> ' + esc(a.akibatLewat) + "</div>";
    if (r.status !== "lewat") h += '<button class="tombol-kedua" type="button" id="tombolKalender">Tambah ke Kalender</button>';
    h += blokDasar(a);

    var p = $("panelHasil");
    p.className = "hasil " + r.status;
    p.innerHTML = h;
    p.hidden = false;
  }

  function unduhKalender() {
    var s = state.hasil;
    if (!s) return;
    var a = s.aturan, r = s.r;
    var nomor = $("nomorPerkara").value.trim();
    var judul = "Batas " + a.label + " – " + a.rezim + (nomor ? " – " + nomor : "");
    var desk = [
      "Batas akhir: " + T.formatPanjang(r.batas),
      "Tenggang waktu: " + a.hari + (a.satuan === "kerja" ? " hari kerja" : " hari kalender"),
      (a.labelTanggal || "Tanggal awal") + ": " + T.formatPanjang(s.awal),
      a.labelPilihan ? "Pilihan: " + a.labelPilihan : null,
      "",
      "Dasar: " + a.dasar,
      "",
      "Dihitung dengan Kalkulator Tenggat Perkara. Alat bantu hitung, bukan nasihat hukum; verifikasi sebelum mengajukan."
    ].filter(function (x) { return x !== null; }).join("\n");
    var blob = new Blob([T.buatICS({ batas: r.batas, judul: judul, deskripsi: desk })], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "tenggat-" + state.upaya + "-" + T.iso(r.batas) + ".ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // ------------------------------------------------------------ panduan
  function bacaSembunyi() { try { return localStorage.getItem(KUNCI_PANDUAN) === "1"; } catch (e) { return false; } }
  function simpanSembunyi(v) { try { if (v) localStorage.setItem(KUNCI_PANDUAN, "1"); else localStorage.removeItem(KUNCI_PANDUAN); } catch (e) {} }
  var fokusSebelum = null;
  function bukaPanduan() {
    fokusSebelum = document.activeElement;
    $("jangan").checked = bacaSembunyi();
    $("panduan").hidden = false;
    document.body.style.overflow = "hidden";
    $("panduan").querySelector(".lembar").scrollTop = 0;
    $("tutupPanduan").focus({ preventScroll: true });
  }
  function tutupPanduan() {
    simpanSembunyi($("jangan").checked);
    $("panduan").hidden = true;
    document.body.style.overflow = "";
    if (fokusSebelum && fokusSebelum.focus) fokusSebelum.focus();
  }

  // ------------------------------------------------------------ peristiwa
  $("pilihRezim").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-id]"); if (!b) return;
    state.rezim = b.dataset.id; state.upaya = null; state.opsi = null; state.sub = null; reset();
  });
  $("pilihUpaya").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-id]"); if (!b) return;
    state.upaya = b.dataset.id; state.opsi = null; state.sub = null; reset();
  });
  $("pilihOpsi").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-id]"); if (!b) return;
    state.opsi = b.dataset.id; state.sub = null; reset();
  });
  $("pilihSub").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-id]"); if (!b) return;
    state.sub = b.dataset.id; reset();
  });
  $("panelHasil").addEventListener("click", function (e) { if (e.target.id === "tombolKalender") unduhKalender(); });
  $("tombolHitung").addEventListener("click", function () {
    state.sudahHitung = true; hitung();
    if (!$("panelHasil").hidden) $("panelHasil").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  $("tanggal").addEventListener("change", function () { if (state.sudahHitung) hitung(); });
  $("tanggal").max = T.iso(T.hariIniLokal());
  $("bukaPanduan").addEventListener("click", bukaPanduan);
  $("bukaPanduan2").addEventListener("click", bukaPanduan);
  $("tutupPanduan").addEventListener("click", tutupPanduan);
  $("panduan").addEventListener("click", function (e) { if (e.target === $("panduan")) tutupPanduan(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("panduan").hidden) tutupPanduan(); });

  $("catatanSumber").textContent = "Aturan tenggat bersumber dari " + T.SUMBER + ".";
  $("catatanLibur").textContent = "Data hari libur nasional dan cuti bersama tersedia untuk tahun " +
    T.tahunTercakup.join(" dan ") + ", sesuai Lampiran Keputusan Bersama Menteri Agama, Menteri Ketenagakerjaan, dan Menteri PANRB Nomor 1497/2/5 Tahun 2025 (tahun 2026) dan Nomor 1205/3/2 Tahun 2026 (tahun 2027). " +
    "Tanggal Idulfitri dan Iduladha dapat berubah sesuai Keputusan Menteri Agama.";

  render();
  if (!bacaSembunyi()) bukaPanduan();
})();
