(function () {
  "use strict";
  var T = window.Tenggat;
  var $ = function (id) { return document.getElementById(id); };
  var state = { rezim: null, upaya: null, opsi: null, sub: null, sudahHitung: false, hasil: null, aturan: null };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function tombolPilihan(wadah, daftar, terpilih, onPilih) {
    wadah.innerHTML = "";
    daftar.forEach(function (item) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = item.label;
      b.setAttribute("aria-pressed", item.id === terpilih ? "true" : "false");
      b.addEventListener("click", function () { onPilih(item.id); });
      wadah.appendChild(b);
    });
  }

  function render() {
    // Langkah 1: rezim
    var daftarRezim = Object.keys(T.REZIM).map(function (k) { return { id: k, label: T.REZIM[k].label }; });
    tombolPilihan($("pilihRezim"), daftarRezim, state.rezim, function (id) {
      state.rezim = id; state.upaya = null; state.opsi = null; state.sub = null; reset();
    });

    // Langkah 2: upaya hukum
    $("langkahUpaya").hidden = !state.rezim;
    if (state.rezim) {
      var up = T.REZIM[state.rezim].upaya;
      var daftarUpaya = Object.keys(up).map(function (k) { return { id: k, label: up[k].label }; });
      tombolPilihan($("pilihUpaya"), daftarUpaya, state.upaya, function (id) {
        state.upaya = id; state.opsi = null; state.sub = null; reset();
      });
    }

    var nomor = 3;
    var aturanDasar = state.rezim && state.upaya ? T.REZIM[state.rezim].upaya[state.upaya] : null;

    // Langkah opsi (alasan PK, kehadiran, jenis putusan/perselisihan)
    $("langkahOpsi").hidden = !(aturanDasar && aturanDasar.pilihan);
    if (aturanDasar && aturanDasar.pilihan) {
      $("judulOpsi").innerHTML = '<span class="nomor">' + nomor++ + "</span>" + esc(aturanDasar.pilihan.label);
      $("pilihOpsi").setAttribute("aria-label", aturanDasar.pilihan.label);
      var kolom = aturanDasar.pilihan.opsi.some(function (o) { return o.label.length > 30; });
      $("pilihOpsi").className = "pilihan" + (kolom ? " kolom" : "");
      tombolPilihan($("pilihOpsi"), aturanDasar.pilihan.opsi, state.opsi, function (id) {
        state.opsi = id; state.sub = null; reset();
      });
    }

    // Langkah sub-opsi
    var opsiTerpilih = aturanDasar && aturanDasar.pilihan && state.opsi
      ? aturanDasar.pilihan.opsi.filter(function (o) { return o.id === state.opsi; })[0] : null;
    var sub = opsiTerpilih && opsiTerpilih.subPilihan;
    $("langkahSub").hidden = !sub;
    if (sub) {
      $("judulSub").innerHTML = '<span class="nomor">' + nomor++ + "</span>" + esc(sub.label);
      $("pilihSub").setAttribute("aria-label", sub.label);
      tombolPilihan($("pilihSub"), sub.opsi, state.sub, function (id) { state.sub = id; reset(); });
    }

    // Aturan final
    var aturan = state.upaya ? T.resolusiAturan(state.rezim, state.upaya, state.opsi, state.sub) : null;
    var lengkap = aturan && !aturan.perluPilihan;
    state.aturan = lengkap ? aturan : null;

    $("langkahTanggal").hidden = !(lengkap && aturan.tipe === "hitung");
    if (lengkap && aturan.tipe === "hitung") {
      $("nomorTanggal").textContent = nomor;
      $("labelTanggal").textContent = aturan.labelTanggal || "Tanggal";
    }

    if (lengkap && aturan.tipe !== "hitung") tampilInfo(aturan);
    else if (lengkap && state.sudahHitung) hitung();
    else { $("panelHasil").hidden = true; }
  }

  function reset() {
    state.sudahHitung = false;
    $("pesanForm").innerHTML = "";
    render();
  }

  function blokDasar(aturan) {
    var h = "";
    if (aturan.catatan) h += '<div class="pesan info">' + esc(aturan.catatan) + "</div>";
    if (state.rezim === "phi") h += '<div class="pesan info">' + esc(T.CATATAN_PHI_EKSEKUSI) + "</div>";
    h += "<details><summary>Dasar hukum &amp; keterangan</summary>";
    if (aturan.objek) h += "<p><strong>Objek putusan:</strong> " + esc(aturan.objek) + "</p>";
    h += "<p>" + esc(aturan.dasar || "") + "</p></details>";
    return h;
  }

  function tampilInfo(aturan) {
    var p = $("panelHasil");
    p.className = "panel";
    var judul = aturan.tipe === "tidak_ada" ? "Upaya hukum tidak tersedia" : "Tanggal batas tidak dihitung";
    var h = '<div class="hasil-utama"><div><div class="label">' + esc(aturan.rezim) + " · " + esc(aturan.label) +
      '</div><div class="tanggal">' + judul + "</div></div></div>";
    if (aturan.labelPilihan) h += "<p><strong>Pilihan:</strong> " + esc(aturan.labelPilihan) + "</p>";
    h += '<div class="pesan ' + (aturan.tipe === "tidak_ada" ? "info" : "waspada") + '">' + esc(aturan.pesanInfo) + "</div>";
    h += blokDasar(aturan);
    p.innerHTML = h;
    p.hidden = false;
  }

  function teksSisa(r) {
    if (r.status === "lewat") return "Lewat waktu " + Math.abs(r.sisa) + " hari";
    if (r.status === "hariini") return "Hari ini batas akhir";
    var s = "Sisa " + r.sisa + " hari";
    if (r.sisaKerja !== null) s += " (" + r.sisaKerja + " hari kerja)";
    return s;
  }

  function hitung() {
    var aturan = state.aturan;
    var hariIni = T.hariIniLokal();
    var v = T.validasiTanggal($("tanggal").value, hariIni);
    if (v.galat) {
      $("pesanForm").innerHTML = '<div class="pesan galat" role="alert">' + esc(v.galat) + "</div>";
      $("panelHasil").hidden = true;
      state.hasil = null;
      return;
    }
    $("pesanForm").innerHTML = "";
    var r = T.hitungTenggat(v.tanggal, aturan.hari, aturan.satuan, hariIni);
    state.hasil = { r: r, aturan: aturan, awal: v.tanggal };

    var satuan = aturan.satuan === "kerja" ? "hari kerja" : "hari kalender";
    var h = '<div class="hasil-utama"><div><div class="label">Batas akhir · ' + esc(aturan.rezim) + " · " + esc(aturan.label) +
      '</div><div class="tanggal">' + esc(T.formatPanjang(r.batas)) + '</div></div><span class="lencana ' + r.status + '">' +
      esc(teksSisa(r)) + "</span></div>";

    h += '<dl class="rincian">';
    h += "<dt>Tenggang waktu</dt><dd>" + aturan.hari + " " + satuan + "</dd>";
    if (aturan.labelPilihan) h += "<dt>Pilihan</dt><dd>" + esc(aturan.labelPilihan) + "</dd>";
    h += "<dt>" + esc(aturan.labelTanggal || "Tanggal awal") + "</dt><dd>" + esc(T.formatPanjang(v.tanggal)) + " (tidak dihitung)</dd>";
    h += "<dt>Hari ke-1</dt><dd>" + esc(T.formatPanjang(T.tambahHari(v.tanggal, 1))) + "</dd>";
    if (aturan.satuan === "kerja") {
      h += "<dt>Hari kerja ke-" + aturan.hari + "</dt><dd>" + esc(T.formatPanjang(r.batas)) + "</dd>";
      if (r.dilewati.length) {
        h += "<dt>Libur yang tidak dihitung</dt><dd>" + r.dilewati.map(function (x) {
          return esc(T.formatPanjang(x.tanggal) + " – " + x.alasan);
        }).join("<br>") + "</dd>";
      }
    } else {
      h += "<dt>Hari ke-" + aturan.hari + "</dt><dd>" + esc(T.formatPanjang(r.hariKe)) + "</dd>";
      if (r.digeser) {
        h += "<dt>Pergeseran</dt><dd>Hari ke-" + aturan.hari + " jatuh pada hari libur (" +
          r.dilewati.map(function (x) { return esc(x.alasan); }).join("; ") +
          "), batas akhir bergeser ke hari kerja berikutnya.</dd>";
      }
    }
    h += "</dl>";

    if (r.tahunTakTercakup.length) {
      h += '<div class="pesan waspada"><strong>Daftar hari libur untuk tahun ' + r.tahunTakTercakup.join(", ") +
        " belum tersedia.</strong> Perhitungan hanya memperhitungkan Sabtu dan Minggu untuk tahun tersebut. Verifikasi manual terhadap libur nasional dan cuti bersama.</div>";
    }
    if (r.status === "lewat" && aturan.akibatLewat) {
      h += '<div class="pesan galat"><strong>Akibat lewat waktu:</strong> ' + esc(aturan.akibatLewat) + "</div>";
    }
    if (r.status !== "lewat") {
      h += '<div class="aksi"><button class="tombol kedua" type="button" id="tombolKalender">Tambah ke Kalender</button></div>';
    }
    h += blokDasar(aturan);

    var p = $("panelHasil");
    p.className = "panel " + r.status;
    p.innerHTML = h;
    p.hidden = false;
    var tk = $("tombolKalender");
    if (tk) tk.addEventListener("click", unduhKalender);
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
    var ics = T.buatICS({ batas: r.batas, judul: judul, deskripsi: desk });
    var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "tenggat-" + state.upaya + "-" + T.iso(r.batas) + ".ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  $("tombolHitung").addEventListener("click", function () { state.sudahHitung = true; hitung(); });
  $("tanggal").addEventListener("change", function () { if (state.sudahHitung) hitung(); });
  $("tanggal").max = T.iso(T.hariIniLokal());

  $("catatanLibur").textContent = "Data hari libur nasional dan cuti bersama tersedia untuk tahun " +
    T.tahunTercakup.join(" dan ") + ", sesuai Lampiran SKB 3 Menteri Nomor 1497/2/5 Tahun 2025 (tahun 2026) dan Nomor 1205/3/2 Tahun 2026 (tahun 2027). " +
    "Tanggal Idulfitri dan Iduladha dapat berubah sesuai Keputusan Menteri Agama.";

  render();
})();
