const test = require("node:test");
const assert = require("node:assert");
const T = require("../tenggat.js");

const d = (s) => T.parse(s);
const hit = (awal, hari, satuan, hariIni) => T.hitungTenggat(d(awal), hari, satuan, d(hariIni || awal));

test("dies a quo tidak dihitung: 1 Maret + 14 hari = 15 Maret", () => {
  // Contoh dengan tanggal yang hari ke-14-nya hari kerja biasa.
  const r = hit("2026-06-01", 14, "kalender");
  assert.strictEqual(T.iso(r.hariKe), "2026-06-15");
  assert.strictEqual(T.iso(r.batas), "2026-06-15");
  assert.strictEqual(r.digeser, false);
});

test("hari ke-14 jatuh Sabtu -> bergeser ke Senin", () => {
  // 2026-07-04 Sabtu + ... : awal 2026-06-20 (Sabtu) +14 = 2026-07-04 (Sabtu)
  const r = hit("2026-06-20", 14, "kalender");
  assert.strictEqual(T.iso(r.hariKe), "2026-07-04");
  assert.strictEqual(T.iso(r.batas), "2026-07-06");
  assert.strictEqual(r.digeser, true);
  assert.deepStrictEqual(r.dilewati.map((x) => x.alasan), ["Sabtu", "Minggu"]);
});

test("hari terakhir jatuh pada rangkaian libur Idulfitri 2026 -> bergeser ke 25 Maret", () => {
  // awal 2026-03-06 + 14 = 2026-03-20 (cuti bersama), 21-22 libur, 23-24 cuti bersama
  const r = hit("2026-03-06", 14, "kalender");
  assert.strictEqual(T.iso(r.hariKe), "2026-03-20");
  assert.strictEqual(T.iso(r.batas), "2026-03-25");
});

test("14 hari kerja PHI melewati akhir pekan dan libur", () => {
  // Awal Jumat 2026-12-11. Hari kerja: 14,15,16,17,18,21,22,23,(24 cuti),(25 natal),28,29,30,31, 2027-01-01 libur, 04,05 libur(Isra Mikraj),06
  const r = hit("2026-12-11", 14, "kerja", "2026-12-11");
  assert.strictEqual(T.iso(r.batas), "2027-01-06");
  assert.deepStrictEqual(r.dilewati.map((x) => T.iso(x.tanggal)), ["2026-12-24", "2026-12-25", "2027-01-01", "2027-01-05"]);
});

test("sisa hari dan status", () => {
  assert.strictEqual(hit("2026-06-01", 14, "kalender", "2026-06-01").status, "aman");   // sisa 14
  assert.strictEqual(hit("2026-06-01", 14, "kalender", "2026-06-08").status, "aman");   // sisa 7
  assert.strictEqual(hit("2026-06-01", 14, "kalender", "2026-06-09").status, "mendesak"); // sisa 6
  assert.strictEqual(hit("2026-06-01", 14, "kalender", "2026-06-15").status, "hariini");
  const l = hit("2026-06-01", 14, "kalender", "2026-06-18");
  assert.strictEqual(l.status, "lewat");
  assert.strictEqual(l.sisa, -3);
});

test("sisa hari kerja PHI", () => {
  const r = hit("2026-06-01", 14, "kerja", "2026-06-01");
  // hari kerja Juni 2026 setelah 1 Juni: 2,3,4,5,8,9,10,11,12,15,(16 libur),17,18,19,22 -> 22 Juni
  assert.strictEqual(T.iso(r.batas), "2026-06-22");
  assert.strictEqual(r.sisaKerja, 14);
});

test("peringatan tahun di luar daftar libur", () => {
  const r = hit("2027-12-01", 180, "kalender", "2027-12-01");
  assert.deepStrictEqual(r.tahunTakTercakup, [2028]);
  assert.deepStrictEqual(hit("2026-06-01", 14, "kalender").tahunTakTercakup, []);
});

test("validasi tanggal kosong dan masa depan", () => {
  const today = d("2026-12-09");
  assert.match(T.validasiTanggal("", today).galat, /belum diisi/);
  assert.match(T.validasiTanggal("2026-12-10", today).galat, /masa depan/);
  assert.ok(T.validasiTanggal("2026-12-09", today).tanggal);
});

test("resolusi aturan dari tabel acuan terbaru", () => {
  assert.strictEqual(T.resolusiAturan("perdata", "banding", "hadir").hari, 14);
  assert.strictEqual(T.resolusiAturan("pidana", "banding", "tidak").hari, 7);
  const kp = T.resolusiAturan("pidana", "kasasi", "dibacakan");
  assert.strictEqual(kp.hari, 14);
  assert.match(kp.labelTanggal, /dibacakan dalam sidang terbuka/);
  assert.match(T.resolusiAturan("pidana", "kasasi", "sema").catatan, /1 Agustus 2026/);
  const pkp = T.resolusiAturan("pidana", "pk");
  assert.match(pkp.labelTanggal, /alasan PK timbul/);
  assert.strictEqual(pkp.tipe, "hitung");
  assert.strictEqual(pkp.hari, 180);
  assert.strictEqual(T.resolusiAturan("pailit", "banding").tipe, "tidak_ada");
  assert.strictEqual(T.resolusiAturan("pailit", "kasasi", "pailit").hari, 8);
  assert.strictEqual(T.resolusiAturan("pailit", "pk", "keliru").hari, 30);
  assert.strictEqual(T.resolusiAturan("pailit", "pk", "novum").hari, 180);
  const ptb = T.resolusiAturan("ptun", "banding");
  assert.strictEqual(ptb.tipe, "hitung");
  assert.strictEqual(ptb.hari, 14);
  const phi = T.resolusiAturan("phi", "kasasi", "hak", "tidak");
  assert.strictEqual(phi.satuan, "kerja");
  assert.strictEqual(phi.labelTanggal, "Tanggal menerima pemberitahuan putusan");
  assert.ok(T.resolusiAturan("phi", "kasasi", "hak").perluPilihan);
  assert.strictEqual(T.resolusiAturan("phi", "kasasi", "kepentingan").tipe, "tidak_ada");
  assert.strictEqual(T.resolusiAturan("phi", "banding").tipe, "tidak_ada");
  assert.strictEqual(T.resolusiAturan("agama", "banding").hari, 14);
  assert.strictEqual(T.resolusiAturan("agama", "kasasi").hari, 14);
  assert.strictEqual(T.resolusiAturan("agama", "pk", "novum").hari, 180);
  assert.match(T.resolusiAturan("ptun", "pk", "novum").labelTanggal, /bukti baru ditemukan/);
});

test("setiap upaya punya rujukan dengan judul lengkap", () => {
  for (const [rid, r] of Object.entries(T.REZIM)) {
    for (const uid of Object.keys(r.upaya)) {
      const dasar = r.upaya[uid];
      const opsi = dasar.pilihan ? dasar.pilihan.opsi : [null];
      for (const o of opsi) {
        let a = T.resolusiAturan(rid, uid, o && o.id);
        if (a.perluPilihan) a = T.resolusiAturan(rid, uid, o.id, a.perluPilihan.opsi[0].id);
        assert.ok(a.daftarRujukan.length > 0, rid + "/" + uid);
        for (const j of a.daftarRujukan) assert.ok(!/^[a-z0-9_]+$/.test(j), "kunci tak dikenal: " + j);
        if (a.tipe === "hitung") assert.ok(a.hari > 0 && a.labelTanggal, rid + "/" + uid);
      }
    }
  }
});

test("file ICS valid", () => {
  const ics = T.buatICS({ batas: d("2026-06-15"), judul: "Batas Banding; Perdata, No. 12/Pdt.G/2026", deskripsi: "baris1\nbaris2", sekarang: new Date("2026-06-01T00:00:00Z") });
  assert.match(ics, /DTSTART;VALUE=DATE:20260615\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20260616\r\n/);
  assert.match(ics, /SUMMARY:Batas Banding\\; Perdata\\, No. 12\/Pdt.G\/2026/);
  assert.strictEqual((ics.match(/BEGIN:VALARM/g) || []).length, 3);
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
});
