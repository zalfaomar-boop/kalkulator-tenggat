/*
 * ATURAN TENGGAT UPAYA HUKUM
 * ------------------------------------------------------------------
 * Sumber: "Tabel tenggat waktu pengajuan upaya hukum" (Google Drive,
 * versi 12 Desember 2026). Ubah file ini bila tabel acuan berubah.
 *
 * Struktur tiap upaya hukum:
 *   tipe        : "hitung" | "info" | "tidak_ada"
 *   hari        : jumlah hari tenggang waktu
 *   satuan      : "kalender" | "kerja"
 *   labelTanggal: label kolom tanggal awal
 *   pilihan     : { label, opsi: [ {id, label, ...menimpa field di atas} ] }
 *   dasar       : ringkasan dasar hukum (dengan judul peraturan)
 *   rujukan     : kunci-kunci dari PERATURAN (ditampilkan dengan judul lengkap)
 *   akibatLewat : akibat bila tenggat terlewati
 *   catatan     : catatan tambahan
 */
(function (global) {
  // Judul lengkap peraturan dan rujukan. Tanda periksa:true = judul belum
  // dicocokkan dengan teks resmi; mohon diverifikasi.
  var PERATURAN = {
    hir: { judul: "Herzien Inlandsch Reglement (HIR)" },
    rbg: { judul: "Rechtsreglement voor de Buitengewesten (RBg)" },
    uu20_1947: { judul: "Undang-Undang Nomor 20 Tahun 1947 tentang Peradilan Ulangan di Jawa dan Madura", periksa: true },
    uudrt1_1951: { judul: "Undang-Undang Darurat Nomor 1 Tahun 1951 tentang Tindakan-Tindakan Sementara untuk Menyelenggarakan Kesatuan Susunan, Kekuasaan dan Acara Pengadilan-Pengadilan Sipil", periksa: true },
    uu14_1985: { judul: "Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung" },
    uu5_2004: { judul: "Undang-Undang Nomor 5 Tahun 2004 tentang Perubahan atas Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung" },
    uu3_2009: { judul: "Undang-Undang Nomor 3 Tahun 2009 tentang Perubahan Kedua atas Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung" },
    uu20_2025: { judul: "Undang-Undang Nomor 20 Tahun 2025 tentang Hukum Acara Pidana (KUHAP baru)", periksa: true },
    uu37_2004: { judul: "Undang-Undang Nomor 37 Tahun 2004 tentang Kepailitan dan Penundaan Kewajiban Pembayaran Utang" },
    uu5_1986: { judul: "Undang-Undang Nomor 5 Tahun 1986 tentang Peradilan Tata Usaha Negara" },
    uu2_2004: { judul: "Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial" },
    uu7_1989: { judul: "Undang-Undang Nomor 7 Tahun 1989 tentang Peradilan Agama (sebagaimana telah diubah)" },
    sema8_2011: { judul: "Surat Edaran Mahkamah Agung Nomor 8 Tahun 2011 tentang Perkara yang Tidak Memenuhi Syarat Kasasi dan Peninjauan Kembali", periksa: true },
    sema2_2026: { judul: "Surat Edaran Mahkamah Agung Nomor 2 Tahun 2026 (judul tidak tercantum dalam tabel acuan)" },
    tuaka2_2022: { judul: "Surat Ketua Kamar Tata Usaha Negara Mahkamah Agung Nomor 2/TUAKA.TUN/I/2022" },
    mk23_2021: { judul: "Putusan Mahkamah Konstitusi Nomor 23/PUU-XIX/2021" },
    ma806_2016: { judul: "Putusan Mahkamah Agung Nomor 806 K/Pdt/2016" },
    sema3_1994: { judul: "Surat Edaran Mahkamah Agung Nomor 3 Tahun 1994 tentang Tenggang Waktu Perlawanan, Banding, Kasasi dan Peninjauan Kembali Selama Masa Uji Coba 5 (Lima) Hari Kerja" },
    perma7_2016: { judul: "Peraturan Mahkamah Agung Nomor 7 Tahun 2016 tentang Penegakan Disiplin Kerja Hakim pada Mahkamah Agung dan Badan Peradilan yang Berada di Bawahnya" }
  };

  // Alasan PK menurut Pasal 67 dan titik awal menurut Pasal 69 UU 14/1985.
  var PK_PASAL_69 = {
    label: "Alasan PK",
    opsi: [
      { id: "tipu", label: "Kebohongan/tipu muslihat atau bukti palsu (Pasal 69 huruf a)",
        labelTanggal: "Tanggal kebohongan/tipu muslihat diketahui, atau putusan pidana atas pemalsuan berkekuatan hukum tetap dan diberitahukan" },
      { id: "novum", label: "Ditemukan surat bukti baru yang menentukan / novum (huruf b)",
        labelTanggal: "Tanggal bukti baru ditemukan (dinyatakan di bawah sumpah)" },
      { id: "petitum", label: "Ultra petita, tuntutan belum diputus, atau kekhilafan/kekeliruan nyata (huruf c, d, f)",
        labelTanggal: "Tanggal putusan berkekuatan hukum tetap dan diberitahukan kepada para pihak" },
      { id: "bertentangan", label: "Putusan-putusan yang bertentangan (huruf e)",
        labelTanggal: "Tanggal putusan terakhir yang bertentangan berkekuatan hukum tetap dan diberitahukan" }
    ]
  };
  var DASAR_PK_69 = "Pasal 67 Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung (sebagaimana diubah dengan Undang-Undang Nomor 5 Tahun 2004 dan Undang-Undang Nomor 3 Tahun 2009) menetapkan alasan PK: kebohongan/tipu muslihat, bukti baru yang menentukan, ultra petita, tuntutan belum diputus, putusan bertentangan, serta kekhilafan/kekeliruan nyata. Pasal 69 menentukan tenggang 180 hari dengan titik awal berbeda: huruf a sejak kebohongan/tipu muslihat diketahui atau putusan pidana atas pemalsuan berkekuatan tetap; huruf b sejak bukti baru ditemukan, dengan tanggal temuan dinyatakan di bawah sumpah; huruf c, d, f sejak putusan berkekuatan tetap dan diberitahukan; huruf e sejak putusan terakhir yang bertentangan berkekuatan tetap.";
  var RUJUKAN_PK_69 = ["uu14_1985", "uu5_2004", "uu3_2009", "sema8_2011"];
  var AKIBAT_PK = "Permohonan PK yang melampaui 180 hari dinyatakan tidak dapat diterima secara formil.";

  var KASASI_PERDATA_DASAR = "Pasal 46 ayat (1) Undang-Undang Nomor 5 Tahun 2004 tentang Perubahan atas Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung: permohonan kasasi diajukan melalui panitera pengadilan tingkat pertama dalam waktu 14 hari sesudah putusan atau penetapan diberitahukan kepada pemohon. Pasal 46 ayat (2): bila 14 hari lewat tanpa kasasi, para pihak dianggap menerima putusan.";
  var MEMORI_KASASI_PERDATA = "Memori kasasi wajib diajukan dalam 14 hari setelah permohonan kasasi dicatat (Pasal 47 ayat (1) Undang-Undang Nomor 5 Tahun 2004). Bila terlambat, berdasarkan Pasal 45A ayat (3) undang-undang tersebut dan Surat Edaran Mahkamah Agung Nomor 8 Tahun 2011, ketua pengadilan tingkat pertama menyatakan permohonan kasasi tidak dapat diterima dan berkas tidak dikirim ke Mahkamah Agung.";

  var REZIM = {
    perdata: {
      label: "Perdata Umum", singkat: "Perdata", ket: "Peradilan umum", ikon: "timbangan",
      upaya: {
        banding: {
          label: "Banding", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan pengadilan negeri perkara perdata",
          pilihan: {
            label: "Kehadiran pemohon saat putusan diucapkan",
            opsi: [
              { id: "hadir", label: "Hadir", labelTanggal: "Tanggal putusan diucapkan" },
              { id: "tidak", label: "Tidak hadir", labelTanggal: "Tanggal pemberitahuan putusan diterima" }
            ]
          },
          dasar: "Dalam praktik perdata umum digunakan Undang-Undang Nomor 20 Tahun 1947 tentang Peradilan Ulangan di Jawa dan Madura: permohonan pemeriksaan ulang (banding) diajukan dalam 14 hari sejak hari berikutnya putusan diumumkan kepada pihak yang bersangkutan, sebagaimana ditafsir bersama Pasal 7 ayat (1)–(2) Undang-Undang Darurat Nomor 1 Tahun 1951. Putusan Mahkamah Agung Nomor 806 K/Pdt/2016 menegaskan banding yang melampaui 14 hari lewat waktu, sehingga putusan pengadilan negeri berkekuatan hukum tetap.",
          rujukan: ["uu20_1947", "uudrt1_1951", "hir", "rbg", "ma806_2016"],
          akibatLewat: "Banding yang melampaui 14 hari dinilai lewat waktu dan putusan pengadilan negeri berkekuatan hukum tetap; upaya yang tersisa hanya PK (Putusan Mahkamah Agung Nomor 806 K/Pdt/2016)."
        },
        kasasi: {
          label: "Kasasi", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan/penetapan pengadilan tinggi atau pengadilan tingkat terakhir",
          labelTanggal: "Tanggal putusan/penetapan diberitahukan kepada pemohon",
          dasar: KASASI_PERDATA_DASAR,
          rujukan: ["uu14_1985", "uu5_2004", "sema8_2011"],
          akibatLewat: "Bila 14 hari lewat tanpa permohonan kasasi, para pihak dianggap menerima putusan (Pasal 46 ayat (2) Undang-Undang Nomor 5 Tahun 2004).",
          catatan: MEMORI_KASASI_PERDATA
        },
        pk: {
          label: "Peninjauan Kembali", tipe: "hitung", hari: 180, satuan: "kalender",
          objek: "Putusan perdata berkekuatan hukum tetap",
          pilihan: PK_PASAL_69, dasar: DASAR_PK_69, rujukan: RUJUKAN_PK_69, akibatLewat: AKIBAT_PK
        }
      }
    },

    agama: {
      label: "Peradilan Agama", singkat: "Agama", ket: "Perdata agama, mis. perceraian", ikon: "kubah",
      upaya: {
        banding: {
          label: "Banding", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan pengadilan agama",
          labelTanggal: "Tanggal putusan pengadilan agama diberitahukan",
          dasar: "Banding di peradilan agama mengikuti kerangka banding perdata umum (Herzien Inlandsch Reglement, Rechtsreglement voor de Buitengewesten, dan Undang-Undang Nomor 20 Tahun 1947 tentang Peradilan Ulangan di Jawa dan Madura) dengan tenggang 14 hari sejak putusan diberitahukan, sebagaimana dimaknai dalam praktik peradilan dan Pedoman Teknis Perdata.",
          rujukan: ["uu7_1989", "hir", "rbg", "uu20_1947"]
        },
        kasasi: {
          label: "Kasasi", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan pengadilan tinggi agama atau putusan tingkat terakhir",
          labelTanggal: "Tanggal putusan/penetapan diberitahukan kepada pemohon",
          dasar: "Pasal 63 Undang-Undang Nomor 7 Tahun 1989 tentang Peradilan Agama (sebagaimana diubah): atas putusan pengadilan tinggi agama dapat dimintakan kasasi ke Mahkamah Agung. Ketentuan umum kasasi mengikuti Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung sebagaimana diubah dengan Undang-Undang Nomor 5 Tahun 2004; Pasal 46 ayat (1) mengatur permohonan kasasi dalam 14 hari sejak pemohon diberitahu putusan/penetapan.",
          rujukan: ["uu7_1989", "uu14_1985", "uu5_2004"],
          akibatLewat: "Jika lewat 14 hari tidak diajukan kasasi, para pihak dianggap menerima putusan.",
          catatan: MEMORI_KASASI_PERDATA
        },
        pk: {
          label: "Peninjauan Kembali", tipe: "hitung", hari: 180, satuan: "kalender",
          objek: "Putusan peradilan agama berkekuatan hukum tetap",
          pilihan: PK_PASAL_69,
          dasar: "PK di lingkungan peradilan agama tunduk pada rezim umum PK perdata. " + DASAR_PK_69,
          rujukan: ["uu7_1989"].concat(RUJUKAN_PK_69), akibatLewat: AKIBAT_PK
        }
      }
    },

    pidana: {
      label: "Pidana", singkat: "Pidana", ket: "KUHAP baru (UU 20/2025)", ikon: "palu",
      upaya: {
        banding: {
          label: "Banding", tipe: "hitung", hari: 7, satuan: "kalender",
          objek: "Putusan pengadilan negeri perkara pidana",
          pilihan: {
            label: "Kehadiran terdakwa saat putusan dijatuhkan",
            opsi: [
              { id: "hadir", label: "Hadir", labelTanggal: "Tanggal putusan dijatuhkan" },
              { id: "tidak", label: "Tidak hadir", labelTanggal: "Tanggal pemberitahuan putusan kepada terdakwa" }
            ]
          },
          dasar: "Pasal 285 ayat (2) Undang-Undang Nomor 20 Tahun 2025: permohonan banding diterima panitera pengadilan negeri paling lama 7 hari setelah putusan dijatuhkan atau setelah pemberitahuan putusan kepada terdakwa yang tidak hadir.",
          rujukan: ["uu20_2025"],
          akibatLewat: "Bila 7 hari lewat tanpa permohonan banding, terdakwa/advokat dan/atau penuntut umum dianggap menerima putusan dan panitera wajib membuat akta penerimaan putusan (Pasal 286 ayat (1) Undang-Undang Nomor 20 Tahun 2025)."
        },
        kasasi: {
          label: "Kasasi", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan pidana yang dimintakan kasasi",
          pilihan: {
            label: "Titik awal penghitungan",
            opsi: [
              { id: "dibacakan", label: "Sejak putusan dibacakan dalam sidang terbuka (Pasal 300 ayat (1))",
                labelTanggal: "Tanggal putusan dibacakan dalam sidang terbuka untuk umum" },
              { id: "sema", label: "Putusan PT tidak mencantumkan hadir/tidaknya para pihak (SEMA 2/2026)",
                labelTanggal: "Tanggal pemberitahuan putusan pengadilan tinggi oleh pengadilan negeri",
                catatanOpsi: "Menurut tabel acuan, sejak 1 Agustus 2026 penghitungan kembali ke pola Pasal 300 ayat (1), yaitu sejak putusan dibacakan dalam sidang terbuka. Pastikan opsi ini masih berlaku untuk putusan yang Anda hitung." }
            ]
          },
          dasar: "Pasal 300 ayat (1) Undang-Undang Nomor 20 Tahun 2025: permohonan kasasi disampaikan paling lama 14 hari sejak putusan yang dimintakan kasasi dibacakan dalam sidang terbuka untuk umum. Surat Edaran Mahkamah Agung Nomor 2 Tahun 2026 merinci bahwa bila putusan pengadilan tinggi belum mencantumkan hadir/tidaknya para pihak, tenggang 14 hari dihitung sejak pemberitahuan putusan oleh pengadilan negeri.",
          rujukan: ["uu20_2025", "sema2_2026"],
          akibatLewat: "Bila 14 hari lewat tanpa permohonan kasasi, terdakwa/advokat atau penuntut umum dianggap menerima putusan; permohonan yang terlambat menggugurkan hak kasasi (Pasal 301 ayat (1)–(2) Undang-Undang Nomor 20 Tahun 2025).",
          catatan: "Memori kasasi wajib diajukan dalam 14 hari setelah permohonan kasasi; bila terlambat, hak kasasi gugur (Pasal 303 ayat (1) dan (3) Undang-Undang Nomor 20 Tahun 2025)."
        },
        pk: {
          label: "Peninjauan Kembali", tipe: "hitung", hari: 180, satuan: "kalender",
          objek: "Putusan pidana berkekuatan hukum tetap",
          pilihan: {
            label: "Alasan PK",
            opsi: [
              { id: "novum", label: "Keadaan/bukti baru (novum)", labelTanggal: "Tanggal keadaan/bukti baru ditemukan" },
              { id: "suap", label: "Hakim pemidana menerima suap", labelTanggal: "Tanggal alasan PK (suap hakim) diketahui" },
              { id: "khilaf", label: "Kekhilafan hakim atau kekeliruan nyata", labelTanggal: "Tanggal putusan berkekuatan hukum tetap dan diberitahukan" }
            ]
          },
          dasar: "Pasal 318 ayat (1) Undang-Undang Nomor 20 Tahun 2025: PK diajukan terpidana terhadap putusan berkekuatan hukum tetap; alasan PK diparalelkan antara Pasal 263 ayat (2) KUHAP lama dan Pasal 318 ayat (5) UU 20/2025. Tenggang waktu mengikuti konstruksi Pasal 69 Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung, yaitu 180 hari dengan titik awal per alasan.",
          rujukan: ["uu20_2025", "uu14_1985", "sema8_2011"],
          akibatLewat: "Lewat tenggang, PK tidak dapat diterima secara formil oleh Mahkamah Agung.",
          catatan: "Angka 180 hari untuk PK pidana berasal dari analisis praktik dalam tabel acuan, bukan dari bunyi pasal yang tegas. Titik awal untuk tiap alasan disusun mengikuti pola Pasal 69 UU 14/1985. Verifikasi sebelum mengajukan."
        }
      }
    },

    pailit: {
      label: "Kepailitan & PKPU", singkat: "Niaga", ket: "Kepailitan & PKPU", ikon: "gedung",
      upaya: {
        banding: {
          label: "Banding", tipe: "tidak_ada",
          objek: "Putusan pengadilan niaga dalam perkara kepailitan/PKPU",
          pesanInfo: "Tidak ada upaya hukum banding dalam kepailitan dan PKPU. Upaya hukum biasa hanya kasasi; upaya hukum luar biasa berupa PK.",
          dasar: "Analisis hukum acara kepailitan menurut Undang-Undang Nomor 37 Tahun 2004 tentang Kepailitan dan Penundaan Kewajiban Pembayaran Utang menegaskan bahwa dalam kepailitan tidak dikenal banding, untuk menjamin kecepatan proses.",
          rujukan: ["uu37_2004"]
        },
        kasasi: {
          label: "Kasasi", tipe: "hitung", hari: 8, satuan: "kalender",
          labelTanggal: "Tanggal putusan diucapkan",
          pilihan: {
            label: "Jenis putusan",
            opsi: [
              { id: "pailit", label: "Putusan pernyataan pailit",
                objek: "Putusan permohonan pernyataan pailit pengadilan niaga",
                dasar: "Pasal 11 ayat (1) dan (2) Undang-Undang Nomor 37 Tahun 2004 tentang Kepailitan dan Penundaan Kewajiban Pembayaran Utang: upaya hukum terhadap putusan pernyataan pailit adalah kasasi, diajukan paling lambat 8 hari setelah tanggal putusan diucapkan dengan mendaftarkan ke panitera pengadilan niaga. Ayat (3) memberi hak kasasi kepada debitor, kreditor pihak pertama, maupun kreditor lain yang bukan pihak tingkat pertama.",
                rujukan: ["uu37_2004"] },
              { id: "pkpu", label: "Putusan PKPU (diajukan kreditor dan rencana perdamaian ditolak)",
                objek: "Putusan PKPU yang dapat dikasasi",
                dasar: "Putusan Mahkamah Konstitusi Nomor 23/PUU-XIX/2021 menafsirkan Pasal 235 ayat (1) dan Pasal 293 ayat (1) Undang-Undang Nomor 37 Tahun 2004 tentang Kepailitan dan Penundaan Kewajiban Pembayaran Utang: putusan PKPU hanya dapat dikasasi jika (i) PKPU diajukan kreditor dan (ii) rencana perdamaian debitor ditolak kreditor. Tenggang dan teknis kasasi mengikuti Pasal 11–13: 8 hari sejak putusan diucapkan.",
                rujukan: ["uu37_2004", "mk23_2021"] }
            ]
          },
          akibatLewat: "Lewat 8 hari, kasasi dinyatakan tidak dapat diterima.",
          catatan: "Memori kasasi wajib disampaikan pada tanggal permohonan kasasi didaftarkan (Pasal 12 ayat (1)). Panitera mengirim berkas ke Mahkamah Agung paling lambat 14 hari sejak pendaftaran (Pasal 12 ayat (4)), dan Mahkamah Agung wajib memutus dalam 60 hari (Pasal 13)."
        },
        pk: {
          label: "Peninjauan Kembali", tipe: "hitung", satuan: "kalender",
          objek: "Putusan pailit atau PKPU yang berkekuatan hukum tetap",
          labelTanggal: "Tanggal putusan berkekuatan hukum tetap",
          pilihan: {
            label: "Alasan PK",
            opsi: [
              { id: "novum", label: "Bukti tertulis baru yang menentukan (novum) · 180 hari", hari: 180 },
              { id: "keliru", label: "Kekeliruan nyata pengadilan niaga · 30 hari", hari: 30 }
            ]
          },
          dasar: "Pasal 14 Undang-Undang Nomor 37 Tahun 2004 tentang Kepailitan dan Penundaan Kewajiban Pembayaran Utang: terhadap putusan pailit berkekuatan tetap dapat diajukan PK; rinciannya di Pasal 295–298. Pasal 296 ayat (1)–(2): 180 hari sejak putusan berkekuatan tetap bila alasannya bukti tertulis baru yang menentukan, atau 30 hari bila alasannya kekeliruan nyata pengadilan niaga.",
          rujukan: ["uu37_2004"],
          catatan: "Panitera wajib menyampaikan salinan permohonan PK dan bukti pendukung kepada pihak lawan dalam 2×24 jam; Mahkamah Agung wajib memutus PK dalam 30 hari sejak permohonan diterima."
        }
      }
    },

    ptun: {
      label: "Tata Usaha Negara", singkat: "TUN", ket: "PTUN · PTTUN", ikon: "dokumen",
      upaya: {
        banding: {
          label: "Banding", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan PTUN tingkat pertama",
          labelTanggal: "Tanggal pemberitahuan putusan diterima",
          dasar: "Pasal 65 juncto Pasal 123 Undang-Undang Nomor 5 Tahun 1986 tentang Peradilan Tata Usaha Negara: tenggang banding ke PTTUN 14 hari setelah putusan diberitahukan secara sah melalui surat tercatat. Surat Ketua Kamar TUN Nomor 2/TUAKA.TUN/I/2022 menegaskan \"teori penerimaan\": tenggang dihitung sejak tanggal diterimanya pemberitahuan putusan (dapat dibuktikan dengan pelacakan kiriman PT Pos).",
          rujukan: ["uu5_1986", "tuaka2_2022"],
          catatan: "Gunakan tanggal pemberitahuan DITERIMA, bukan tanggal dikirim (teori pengiriman dinyatakan tidak lagi relevan)."
        },
        kasasi: {
          label: "Kasasi", tipe: "hitung", hari: 14, satuan: "kalender",
          objek: "Putusan tingkat terakhir PTUN/PTTUN",
          labelTanggal: "Tanggal pemberitahuan putusan diterima",
          dasar: "Pasal 131 Undang-Undang Nomor 5 Tahun 1986 tentang Peradilan Tata Usaha Negara: terhadap putusan tingkat terakhir dapat dimohonkan kasasi ke Mahkamah Agung dengan prosedur Pasal 55 ayat (1) Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung, sehingga mengikuti Pasal 46 ayat (1) Undang-Undang Nomor 5 Tahun 2004: 14 hari sejak putusan diberitahukan. Surat Ketua Kamar TUN Nomor 2/TUAKA.TUN/I/2022 menegaskan perhitungan memakai teori penerimaan.",
          rujukan: ["uu5_1986", "uu14_1985", "uu5_2004", "sema8_2011", "tuaka2_2022"],
          akibatLewat: "Kasasi yang melampaui tenggang (atau memori yang terlambat) tidak memenuhi syarat, tidak dikirim ke Mahkamah Agung, dan dinyatakan tidak dapat diterima oleh ketua pengadilan tingkat pertama (Surat Edaran Mahkamah Agung Nomor 8 Tahun 2011)."
        },
        pk: {
          label: "Peninjauan Kembali", tipe: "hitung", hari: 180, satuan: "kalender",
          objek: "Putusan TUN berkekuatan hukum tetap",
          pilihan: PK_PASAL_69,
          dasar: "PK terhadap putusan TUN tunduk pada rezim PK umum. " + DASAR_PK_69,
          rujukan: ["uu5_1986"].concat(RUJUKAN_PK_69), akibatLewat: AKIBAT_PK
        }
      }
    },

    phi: {
      label: "Hubungan Industrial", singkat: "PHI", ket: "Perselisihan ketenagakerjaan", ikon: "orang",
      upaya: {
        banding: {
          label: "Banding", tipe: "tidak_ada",
          objek: "Semua jenis perselisihan hubungan industrial",
          pesanInfo: "Tidak ada upaya hukum banding dalam perkara PHI. Perselisihan hak dan PHK langsung dapat dikasasi; perselisihan kepentingan dan antar serikat pekerja bersifat tingkat pertama dan terakhir.",
          dasar: "Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial tidak mengenal banding, demi asas cepat dan sederhana.",
          rujukan: ["uu2_2004"]
        },
        kasasi: {
          label: "Kasasi",
          pilihan: {
            label: "Jenis perselisihan",
            opsi: [
              { id: "hak", label: "Perselisihan hak atau PHK", tipe: "hitung", hari: 14, satuan: "kerja",
                objek: "Putusan PHI dalam perselisihan hak dan perselisihan PHK",
                subPilihan: {
                  label: "Kehadiran pemohon saat putusan dibacakan",
                  opsi: [
                    { id: "hadir", label: "Hadir", labelTanggal: "Tanggal putusan dibacakan dalam sidang" },
                    { id: "tidak", label: "Tidak hadir", labelTanggal: "Tanggal menerima pemberitahuan putusan" }
                  ]
                },
                dasar: "Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial: putusan PHI mengenai perselisihan hak dan PHK berkekuatan hukum tetap bila tidak diajukan kasasi dalam 14 hari kerja, (a) bagi pihak yang hadir sejak putusan dibacakan dalam sidang; (b) bagi pihak yang tidak hadir sejak tanggal menerima pemberitahuan putusan. Pemeriksaan kasasi mengikuti Pasal 46–48 Undang-Undang Nomor 5 Tahun 2004 tentang Perubahan atas Undang-Undang Nomor 14 Tahun 1985 tentang Mahkamah Agung.",
                rujukan: ["uu2_2004", "uu5_2004"],
                akibatLewat: "Lewat 14 hari kerja tanpa kasasi, putusan PHI berkekuatan hukum tetap dan wajib dilaksanakan." },
              { id: "kepentingan", label: "Perselisihan kepentingan atau antar serikat pekerja", tipe: "tidak_ada",
                objek: "Putusan PHI dalam perselisihan kepentingan dan antar serikat pekerja/buruh dalam satu perusahaan",
                pesanInfo: "Tidak dapat dimintakan kasasi. Putusan PHI ini bersifat tingkat pertama dan terakhir.",
                dasar: "Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial: putusan perselisihan kepentingan dan perselisihan antar serikat pekerja dalam satu perusahaan bersifat tingkat pertama dan terakhir tanpa kasasi.",
                rujukan: ["uu2_2004"] }
            ]
          }
        },
        pk: {
          label: "Peninjauan Kembali", tipe: "hitung", hari: 180, satuan: "kalender",
          objek: "Putusan PHI berkekuatan hukum tetap",
          pilihan: PK_PASAL_69,
          dasar: "Undang-Undang Nomor 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial tidak mengatur PK secara eksplisit, tetapi ketiadaan pengaturan bukan larangan; berlaku lex generalis. " + DASAR_PK_69,
          rujukan: ["uu2_2004"].concat(RUJUKAN_PK_69),
          akibatLewat: "Bila lewat 180 hari, ketua pengadilan tingkat pertama harus menolak PK secara formil.",
          catatan: "Untuk alasan novum: hari dan tanggal ditemukannya surat bukti harus dinyatakan di bawah sumpah dan disahkan pejabat berwenang."
        }
      }
    }
  };

  var URUTAN_UPAYA = ["banding", "kasasi", "pk"];
  var SUMBER = "Tabel tenggat waktu pengajuan upaya hukum (versi 12 Desember 2026)";

  var data = { PERATURAN: PERATURAN, REZIM: REZIM, URUTAN_UPAYA: URUTAN_UPAYA, SUMBER: SUMBER };
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else global.ATURAN = data;
})(this);
