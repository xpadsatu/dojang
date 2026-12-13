import { db, isFirebaseConfigured } from "./firebase-config.js";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  writeBatch
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

(() => {
  const STORAGE_SABEUM_KEY = "samparaja_sabeum_single_v1";
  const STORAGE_ANGGOTA_KEY = "samparaja_anggota_v1";
  const STORAGE_CONTENT_KEY = "samparaja_content_v1";
  const STORAGE_GALERI_KEY = "samparaja_galeri_v1";
  const STORAGE_ACCOUNTS_KEY = "samparaja_sabeum_accounts_v1";
  const STORAGE_AUTH_KEY = "samparaja_sabeum_session";
  const STORAGE_PENDAFTARAN_KEY = "samparaja_pendaftaran_v1";
  const STORAGE_NEWSLETTER_KEY = "samparaja_newsletter_v1";

  const FS_SETTINGS_COLLECTION = "dojang_settings";
  const FS_ANGGOTA_COLLECTION = "anggota";
  const FS_GALERI_COLLECTION = "galeri";
  const FS_PENDAFTARAN_COLLECTION = "pendaftaran";
  const FS_NEWSLETTER_COLLECTION = "newsletter";

  /* =========================================================
     AKUN SABEUM RESMI
     Username & kata sandi dapat diubah langsung dari Menu
     "Akun & Backup" setelah Sabeum login di website.
     ========================================================= */
  const DEFAULT_SABEUM_ACCOUNTS = [
    {
      username: "sabeum1",
      password: "sabeum1",
      nama: "Sabeum Nim M. Ridwan, S.Pd.",
      peran: "Pelatih Utama"
    }
  ];

  /* =========================================================
     DATA KONTEN DOJANG SAMPARAJA
     Seluruh bagian di bawah ini dapat diedit langsung dari
     Panel Kelola Website setelah Sabeum login.
     ========================================================= */
  const DEFAULT_DOJANG_CONTENT = {
    hero: {
      kicker: "Disiplin, hormat, dan\nprestasi dari Kabupaten Bima.",
      title: "Dojang Taekwondo\nSAMPARAJA\nKabupaten Bima.",
      subtitle: "Membina generasi atlet Taekwondo berkarakter,\nberstandar Kukkiwon & PBTI di Bima, NTB.",
      image: "assets/hero-samparaja-3d.png"
    },
    stats: [
      { value: "2016", suffix: "", label: "Tahun Berdiri di Kab. Bima" },
      { value: "142", suffix: "+", label: "Anggota Aktif Terdaftar" },
      { value: "14", suffix: "+", label: "Tahun Pengalaman Sabeum" },
      { value: "48", suffix: "+", label: "Medali Kejurda & Porprov NTB" }
    ],
    cta: {
      title: "Siap berlatih bersama keluarga besar SAMPARAJA?",
      subtitle: "Daftarkan diri atau putra-putri Anda untuk sesi pengenalan (trial) gratis di Kabupaten Bima."
    },
    programsList: [
      {
        key: "prakadet",
        badge: "PK",
        badgeClass: "badge-coral",
        tag: "Usia 6–11 Tahun",
        isHighlight: false,
        judul: "Kelas Pra-Kadet & Dasar",
        deskripsi: "Membangun koordinasi motorik, kelenturan, disiplin adab dojang, kuda-kuda dasar (Seogi), serta tendangan fundamental.",
        sabuk: "Sabuk Putih – Hijau",
        jadwal: "Senin, Rabu, Jumat · 16.00 – 17.30 WITA",
        pelatih: "Sabeum Nim M. Ridwan, S.Pd.",
        target: "Sabuk Putih – Hijau & Pembentukan Motorik",
        materi: [
          "Pengenalan adab dojang, salam hormat, dan baris-berbaris disiplin",
          "Latihan kelenturan (stretching), keseimbangan, dan koordinasi tubuh anak",
          "Teknik dasar Seogi, Makgi (tangkisan), Jireugi (pukulan), dan Ap/Dollyo Chagi",
          "Persiapan Ujian Kenaikan Tingkat (UKT) Geup 10 hingga Geup 5"
        ]
      },
      {
        key: "kadet",
        badge: "KJ",
        badgeClass: "badge-emerald",
        tag: "Usia 12–17 Tahun",
        isHighlight: false,
        judul: "Kelas Kadet & Junior",
        deskripsi: "Pendalaman kombinasi teknik tendangan, penguasaan jurus Taegeuk 4–8, strategi bertanding, dan persiapan Ujian Kenaikan Tingkat.",
        sabuk: "Sabuk Biru – Merah",
        jadwal: "Senin, Rabu, Jumat · 16.00 – 18.00 WITA",
        pelatih: "Sabeum Nim M. Ridwan, S.Pd.",
        target: "Sabuk Biru – Merah & Kejuaraan Pelajar",
        materi: [
          "Penguasaan jurus wajib Taegeuk 4 sampai Taegeuk 8 dengan presisi ritme",
          "Kombinasi tendangan beruntun (double/triple kick) & kontrol jarak",
          "Dasar strategi pertandingan Kyorugi dan simulasi Protector Scoring",
          "Pemantapan fisik kardio & pembinaan menuju kelas prestasi"
        ]
      },
      {
        key: "kyorugi",
        badge: "KY",
        badgeClass: "badge-indigo",
        tag: "Tim Inti Pelatkab",
        isHighlight: true,
        judul: "Prestasi Kyorugi (Tarung)",
        deskripsi: "Program intensif atlet proyeksi Kejurda NTB, Popda, dan Porprov. Fokus pada kecepatan reaksi, footwork, VO2max, dan taktik Protector Scoring.",
        sabuk: "Seleksi / Sabuk Biru+",
        jadwal: "Selasa & Kamis 16.00–18.30 WITA · Minggu 07.00 WITA",
        pelatih: "Sabeum Nim M. Ridwan, S.Pd.",
        target: "Kejurda NTB, Popda & Porprov NTB",
        materi: [
          "Program interval kecepatan reaksi, footwork eksplosif, dan agility ladder",
          "Analisis taktik lawan, counter-attack, clinch, dan manajemen poin 3 ronde",
          "Sparring terstruktur dengan body protector & headguard standar WT/PBTI",
          "Pemantauan berat badan kelas tanding dan pemulihan cedera ringan"
        ]
      },
      {
        key: "poomsae",
        badge: "PS",
        badgeClass: "badge-plum",
        tag: "Presisi & Seni Jurus",
        isHighlight: false,
        judul: "Kelas Poomsae & Sabuk Hitam",
        deskripsi: "Penyempurnaan akurasi sudut, keseimbangan, ritme tenaga (Kihap & Ki-hap), serta persiapan sertifikasi DAN I–III Kukkiwon.",
        sabuk: "Taegeuk & Koryo",
        jadwal: "Selasa & Kamis 16.00–18.00 WITA · Minggu 07.30 WITA",
        pelatih: "Sabeum Nim M. Ridwan, S.Pd.",
        target: "Taegeuk 1–8, Koryo & Sertifikasi DAN Kukkiwon",
        materi: [
          "Kalibrasi sudut kuda-kuda, tinggi pukulan/tendangan, dan sinkronisasi napas",
          "Latihan kekuatan inti (core stability) untuk kontrol tendangan samping (Yeop Chagi)",
          "Poomsae individu, berpasangan (pair), dan beregu proyeksi Kejurda NTB",
          "Pembekalan khusus peserta ujian DAN I–III Kukkiwon"
        ]
      }
    ],
    jadwal: [
      {
        id: "JDW-1",
        hari: "Senin · Rabu · Jumat",
        waktu: "16.00 – 18.00 WITA",
        deskripsi: "Sesi Reguler (Pra-Kadet, Kadet & Junior) — Teknik dasar, Taegeuk, dan kebugaran.",
        program: "Pra-Kadet & Dasar"
      },
      {
        id: "JDW-2",
        hari: "Selasa · Kamis",
        waktu: "16.00 – 18.30 WITA",
        deskripsi: "Sesi Khusus Tim Prestasi Kyorugi & Poomsae — Taktik kompetisi dan drill target.",
        program: "Prestasi Kyorugi"
      },
      {
        id: "JDW-3",
        hari: "Minggu Pagi",
        waktu: "07.00 – 09.30 WITA",
        deskripsi: "Latihan Fisik Gabungan, Sparring Evaluasi, dan Pembinaan Mental Dojang SAMPARAJA.",
        program: ""
      }
    ],
    profil: {
      namaResmi: "Dojang Taekwondo SAMPARAJA",
      kabupaten: "Kabupaten Bima, Nusa Tenggara Barat",
      berdiri: "2016",
      noRegistrasi: "PBTI-NTB / BIMA-042",
      indukOrganisasi: "Pengkab PBTI Kab. Bima · Pengprov PBTI NTB · Kukkiwon",
      ringkasan:
        "Didirikan pada tahun 2016 di Kecamatan Woha, Kabupaten Bima, Dojang Taekwondo SAMPARAJA berfokus pada pembinaan karakter generasi muda Bima melalui seni bela diri Taekwondo yang disiplin, aman, dan berorientasi prestasi.",
      visi: "Mencetak taekwondoin berakhlak mulia, bermental juara, dan berprestasi di tingkat provinsi hingga nasional.",
      misi: [
        "Menyelenggarakan latihan terstandar kurikulum Kukkiwon & PBTI untuk semua usia.",
        "Membina atlet Kyorugi dan Poomsae potensial dari seluruh kecamatan di Kabupaten Bima.",
        "Menanamkan 5 Prinsip Taekwondo dalam kehidupan sehari-hari di sekolah dan masyarakat."
      ]
    },
    prestasi: [
      {
        id: "PR-2026-BIMA",
        ajang: "Bima Open Championship",
        tahun: "2026",
        lokasi: "Kabupaten Bima, NTB",
        catatan: "Juara Umum II Kategori Kadet",
        peraih: [
          { atlet: "Ahmad Fauzan Ramadhan", kelas: "Senior Putra U-68 kg Kyorugi", medali: "Emas" },
          { atlet: "Nadia Khairunnisa", kelas: "Junior Putri U-52 kg Kyorugi", medali: "Emas" },
          { atlet: "Fajar Maulana Saputra", kelas: "Kadet Putra U-49 kg Kyorugi", medali: "Emas" },
          { atlet: "Siti Aisyah Putri", kelas: "Junior Putri Poomsae Individu", medali: "Emas" },
          { atlet: "Alya Nabila Salsabila", kelas: "Pra-Kadet Putri Poomsae", medali: "Emas" },
          { atlet: "Muhammad Rizky Pratama", kelas: "Junior Putra U-59 kg Kyorugi", medali: "Perak" },
          { atlet: "Rara Dwi Lestari", kelas: "Kadet Putri U-44 kg Kyorugi", medali: "Perak" },
          { atlet: "Dimas Aditya Nugroho", kelas: "Kadet Putra U-45 kg Kyorugi", medali: "Perak" },
          { atlet: "Keysha Maharani", kelas: "Pra-Kadet Putri Kyorugi", medali: "Perak" },
          { atlet: "Muhammad Alif Firmansyah", kelas: "Kadet Putra U-53 kg", medali: "Perunggu" },
          { atlet: "Bayu Kusuma Wardana", kelas: "Kadet Putra Poomsae", medali: "Perunggu" },
          { atlet: "Zahra Aulia Azis", kelas: "Junior Putri U-55 kg", medali: "Perunggu" }
        ]
      },
      {
        id: "PR-2025-KEJURDA",
        ajang: "Kejurda Taekwondo NTB",
        tahun: "2025",
        lokasi: "GOR Turide, Mataram",
        catatan: "Kontingen Pengkab PBTI Bima",
        peraih: [
          { atlet: "Ahmad Fauzan Ramadhan", kelas: "Senior Putra U-68 kg Kyorugi", medali: "Emas" },
          { atlet: "Siti Aisyah Putri", kelas: "Junior Putri Poomsae", medali: "Emas" },
          { atlet: "Fajar Maulana Saputra", kelas: "Kadet Putra U-49 kg Kyorugi", medali: "Emas" },
          { atlet: "Muhammad Rizky Pratama", kelas: "Junior Putra U-59 kg Kyorugi", medali: "Emas" },
          { atlet: "Nadia Khairunnisa", kelas: "Junior Putri U-52 kg Kyorugi", medali: "Perak" },
          { atlet: "Rara Dwi Lestari", kelas: "Kadet Putri U-44 kg Kyorugi", medali: "Perak" },
          { atlet: "Zahra Aulia Azis", kelas: "Junior Putri Poomsae Pair", medali: "Perak" },
          { atlet: "Dimas Aditya Nugroho", kelas: "Kadet Putra U-45 kg Kyorugi", medali: "Perunggu" },
          { atlet: "Muhammad Alif Firmansyah", kelas: "Kadet Putra U-53 kg Kyorugi", medali: "Perunggu" }
        ]
      },
      {
        id: "PR-2025-O2SN",
        ajang: "O2SN Tingkat Provinsi NTB",
        tahun: "2025",
        lokasi: "Mataram, NTB",
        catatan: "Utusan Pelajar Kab. Bima",
        peraih: [
          { atlet: "Fajar Maulana Saputra", kelas: "Kadet Putra SMP", medali: "Emas" },
          { atlet: "Rara Dwi Lestari", kelas: "Kadet Putri SMP", medali: "Emas" },
          { atlet: "Alya Nabila Salsabila", kelas: "Pra-Kadet Putri SD", medali: "Perak" },
          { atlet: "Rafi Alfarizi", kelas: "Pra-Kadet Putra SD", medali: "Perunggu" }
        ]
      },
      {
        id: "PR-2024-POPDA",
        ajang: "Popda Provinsi NTB",
        tahun: "2024",
        lokasi: "Mataram, NTB",
        catatan: "Pekan Olahraga Pelajar Daerah",
        peraih: [
          { atlet: "Muhammad Rizky Pratama", kelas: "Junior Putra U-59 kg", medali: "Emas" },
          { atlet: "Nadia Khairunnisa", kelas: "Junior Putri U-52 kg", medali: "Emas" },
          { atlet: "Siti Aisyah Putri", kelas: "Junior Putri Poomsae", medali: "Emas" },
          { atlet: "Fajar Maulana Saputra", kelas: "Kadet Putra U-45 kg", medali: "Perak" },
          { atlet: "Zahra Aulia Azis", kelas: "Junior Putri U-55 kg", medali: "Perak" },
          { atlet: "Dimas Aditya Nugroho", kelas: "Kadet Putra U-41 kg", medali: "Perunggu" },
          { atlet: "Bayu Kusuma Wardana", kelas: "Kadet Putra Poomsae", medali: "Perunggu" }
        ]
      },
      {
        id: "PR-2024-KEJURDA",
        ajang: "Kejurda Taekwondo NTB",
        tahun: "2024",
        lokasi: "Mataram, NTB",
        catatan: "Kategori Poomsae & Kyorugi",
        peraih: [
          { atlet: "Siti Aisyah Putri", kelas: "Junior Putri Poomsae", medali: "Emas" },
          { atlet: "Ahmad Fauzan Ramadhan", kelas: "Senior Putra U-68 kg", medali: "Emas" },
          { atlet: "Nadia Khairunnisa", kelas: "Kadet Putri U-47 kg", medali: "Emas" },
          { atlet: "Muhammad Rizky Pratama", kelas: "Junior Putra U-55 kg", medali: "Perak" },
          { atlet: "Rara Dwi Lestari", kelas: "Kadet Putri U-41 kg", medali: "Perak" },
          { atlet: "Muhammad Alif Firmansyah", kelas: "Kadet Putra U-49 kg", medali: "Perunggu" },
          { atlet: "Keysha Maharani", kelas: "Pra-Kadet Putri", medali: "Perunggu" },
          { atlet: "Syifa Nur Aziza", kelas: "Pra-Kadet Putri Poomsae", medali: "Perunggu" }
        ]
      },
      {
        id: "PR-2023-PORPROV",
        ajang: "Porprov NTB XI",
        tahun: "2023",
        lokasi: "Mataram, NTB",
        catatan: "Kontingen Kabupaten Bima",
        peraih: [
          { atlet: "Ahmad Fauzan Ramadhan", kelas: "Senior Putra U-68 kg Kyorugi", medali: "Emas" },
          { atlet: "Siti Aisyah Putri", kelas: "Poomsae Beregu Putri", medali: "Emas" },
          { atlet: "Muhammad Rizky Pratama", kelas: "Putra U-55 kg Kyorugi", medali: "Perak" },
          { atlet: "Nadia Khairunnisa", kelas: "Putri U-49 kg Kyorugi", medali: "Perak" },
          { atlet: "Zahra Aulia Azis", kelas: "Putri U-52 kg Kyorugi", medali: "Perunggu" }
        ]
      }
    ],
    prinsip: [
      { korea: "Ye-Ui (예의)", arti: "Sopan Santun & Hormat", ket: "Menghormati Sabeum, orang tua, sesama murid, serta menjunjung adab membungkuk (Kyongnye) di dalam dan luar dojang." },
      { korea: "Yom-Chi (염치)", arti: "Integritas & Kejujuran", ket: "Berani mengakui kesalahan, menjunjung sportivitas saat bertanding, dan tidak menyalahgunakan kemampuan bela diri." },
      { korea: "In-Nae (인내)", arti: "Ketekunan & Kesabaran", ket: "Konsisten berlatih melewati rasa lelah untuk mencapai penguasaan teknik dan kenaikan tingkat sabuk." },
      { korea: "Guk-Gi (극기)", arti: "Pengendalian Diri", ket: "Mampu menahan emosi, menjaga fokus di bawah tekanan pertandingan, dan bersikap tenang." },
      { korea: "Baekjul Boolgool (백절불굴)", arti: "Semangat Pantang Menyerah", ket: "Tetap bangkit menghadapi tantangan seberat apa pun, baik saat latihan fisik maupun kejuaraan." }
    ],
    lokasi: {
      tempat: "GOR / Lapangan Tente — Sekretariat Dojang SAMPARAJA",
      alamat: "Jl. Lintas Tente–Woha, Kec. Woha, Kabupaten Bima, NTB 84171",
      patokan: "Sebelah timur Lapangan Tente, akses parkir luas untuk antar-jemput orang tua.",
      jamOperasional: "Senin–Jumat (15.30–18.45 WITA) & Minggu (06.45–10.00 WITA)",
      mapsQuery: "Kecamatan+Woha+Kabupaten+Bima+NTB"
    },
    ukt: {
      jadwalBerikutnya: "Triwulan II — Juni 2026 (Pengkab PBTI Kab. Bima)",
      tingkatan: [
        { sabuk: "Putih – Kuning (Geup 10–8)", materi: "Kuda-kuda dasar (Juchum/Ap Seogi), pukulan, tangkisan dasar, Ap Chagi & Gibon 1" },
        { sabuk: "Kuning – Hijau (Geup 7–5)", materi: "Taegeuk 1–3, Dollyo Chagi, Yeop Chagi, langkah sambung & dasar one-step sparring" },
        { sabuk: "Hijau – Biru (Geup 4–3)", materi: "Taegeuk 4–5, Dwit Chagi, kombinasi serangan Kyorugi & penguasaan Hosinsul" },
        { sabuk: "Biru – Merah (Geup 2–1)", materi: "Taegeuk 6–8, tendangan putar (Momdollyo), simulasi Kyorugi & kepemimpinan matras" },
        { sabuk: "Sabuk Hitam (Dan I–IV)", materi: "Poomsae Koryo–Keumgang, Kyokpa (pemecahan papan), teori perwasitan & sertifikasi Kukkiwon" }
      ]
    },
    syarat: {
      berkas: [
        "Mengisi formulir pendaftaran (online di website ini atau langsung di sekretariat dojang).",
        "Fotokopi Akta Kelahiran / Kartu Keluarga (1 lembar) & pas foto 3×4 (2 lembar).",
        "Surat izin orang tua/wali untuk peserta usia Pra-Kadet, Kadet, dan Junior.",
        "Membawa pakaian olahraga nyaman untuk sesi coba (trial) pertama."
      ],
      biayaPlaceholder: [
        { item: "Sesi Coba Pertama (Trial)", nominal: "Gratis (1× pertemuan)" },
        { item: "Registrasi Anggota Baru & Kartu ID", nominal: "Rp 100.000" },
        { item: "Seragam Dobok + Sabuk Putih", nominal: "Rp 225.000 (opsional / koperasi dojang)" },
        { item: "Iuran Pembinaan Bulanan", nominal: "Rp 75.000 / bulan" }
      ]
    },
    kontak: {
      adminWa: "0852-3890-1122",
      sabeumWa: "0813-3910-4455",
      email: "halo@samparajabima.or.id",
      instagram: "@taekwondo.samparaja.bima"
    },
    programs: {
      prakadet: {
        judul: "Kelas Pra-Kadet & Dasar (Usia 6–11 Tahun)",
        jadwal: "Senin, Rabu, Jumat · 16.00 – 17.30 WITA",
        pelatih: "Sabeum Putri Rahmawati & Sabeum Ilham Akbar",
        target: "Sabuk Putih – Hijau & Pembentukan Motorik",
        materi: [
          "Pengenalan adab dojang, salam hormat, dan baris-berbaris disiplin",
          "Latihan kelenturan (stretching), keseimbangan, dan koordinasi tubuh anak",
          "Teknik dasar Seogi, Makgi (tangkisan), Jireugi (pukulan), dan Ap/Dollyo Chagi",
          "Persiapan Ujian Kenaikan Tingkat (UKT) Geup 10 hingga Geup 5"
        ]
      },
      kadet: {
        judul: "Kelas Kadet & Junior (Usia 12–17 Tahun)",
        jadwal: "Senin, Rabu, Jumat · 16.00 – 18.00 WITA",
        pelatih: "Sabeum Arifin Syah & Sabeum Nurul Hidayah",
        target: "Sabuk Biru – Merah & Kejuaraan Pelajar",
        materi: [
          "Penguasaan jurus wajib Taegeuk 4 sampai Taegeuk 8 dengan presisi ritme",
          "Kombinasi tendangan beruntun (double/triple kick) & kontrol jarak",
          "Dasar strategi pertandingan Kyorugi dan simulasi Protector Scoring",
          "Pemantapan fisik kardio & pembinaan menuju kelas prestasi"
        ]
      },
      kyorugi: {
        judul: "Prestasi Kyorugi / Tarung (Tim Pelatkab)",
        jadwal: "Selasa & Kamis 16.00–18.30 WITA · Minggu 07.00 WITA",
        pelatih: "Sabeum Fathurrahman & Sabeum Nim M. Ridwan",
        target: "Kejurda NTB, Popda & Porprov NTB",
        materi: [
          "Program interval kecepatan reaksi, footwork eksplosif, dan agility ladder",
          "Analisis taktik lawan, counter-attack, clinch, dan manajemen poin 3 ronde",
          "Sparring terstruktur dengan body protector & headguard standar WT/PBTI",
          "Pemantauan berat badan kelas tanding dan pemulihan cedera ringan"
        ]
      },
      poomsae: {
        judul: "Kelas Poomsae & Persiapan Sabuk Hitam",
        jadwal: "Selasa & Kamis 16.00–18.00 WITA · Minggu 07.30 WITA",
        pelatih: "Sabeum Nurul Hidayah, S.Or.",
        target: "Taegeuk 1–8, Koryo & Sertifikasi DAN Kukkiwon",
        materi: [
          "Kalibrasi sudut kuda-kuda, tinggi pukulan/tendangan, dan sinkronisasi napas",
          "Latihan kekuatan inti (core stability) untuk kontrol tendangan samping (Yeop Chagi)",
          "Poomsae individu, berpasangan (pair), dan beregu proyeksi Kejurda NTB",
          "Pembekalan khusus peserta ujian DAN I–III Kukkiwon"
        ]
      }
    }
  };

  /* =========================================================
     PROFIL TUNGGAL SABEUM SAMPARAJA (MUDAH DIEDIT)
     Ganti nama, jabatan, DAN, bio, prestasi, dan path foto
     di bagian ini atau langsung melalui Mode Edit Sabeum.
     ========================================================= */
  const DEFAULT_SABEUM_PROFILE = {
    nama: "Sabeum Nim M. Ridwan, S.Pd.",
    jabatan: "Pelatih Utama & Pendiri Dojang SAMPARAJA",
    dan: "DAN IV Kukkiwon",
    lisensi: "Pelatih Utama PBTI NTB",
    afiliasi: "Pengkab PBTI Kab. Bima",
    spesialisasi: "Kyorugi, Poomsae & Pembinaan Karakter",
    pengalaman: "14 Tahun Melatih",
    domisili: "Kec. Woha, Kabupaten Bima, NTB",
    whatsapp: "0813-3910-4455",
    foto: "assets/sabeum-portrait.png",
    bio: "Memimpin langsung seluruh kurikulum teknis dan pembinaan mental Dojang Taekwondo SAMPARAJA di Kabupaten Bima sejak tahun 2016. Fokus menggabungkan disiplin seni bela diri tradisional Korea dengan ilmu kepelatihan olahraga modern bagi generasi muda Bima.",
    kutipan: "Sabuk hitam bukan akhir dari latihan, melainkan awal tanggung jawab untuk memberi teladan hormat, disiplin, dan kerja keras.",
    prestasi: [
      "Pemegang Sertifikat Resmi Kukkiwon Korea DAN IV & Penatar UKT Pengkab PBTI Kab. Bima",
      "Pembina kontingen peraih medali emas Kejurda NTB, Popda NTB, dan Porprov NTB",
      "Meluluskan lebih dari 140+ taekwondoin aktif dari berbagai kecamatan di Kabupaten Bima"
    ]
  };

  const DEFAULT_ANGGOTA = [
    { id: "SMP-2026-001", nama: "Ahmad Fauzan Ramadhan", sabuk: "Hitam", detailSabuk: "Hitam Dan II", kategori: "Senior", kecamatan: "Woha", tahun: 2018, status: "Pelatkab" },
    { id: "SMP-2026-002", nama: "Siti Aisyah Putri", sabuk: "Hitam", detailSabuk: "Hitam Dan I", kategori: "Junior", kecamatan: "Bolo", tahun: 2019, status: "Pelatkab" },
    { id: "SMP-2026-003", nama: "Muhammad Rizky Pratama", sabuk: "Hitam", detailSabuk: "Hitam Dan I", kategori: "Junior", kecamatan: "Palibelo", tahun: 2020, status: "Pelatkab" },
    { id: "SMP-2026-004", nama: "Nadia Khairunnisa", sabuk: "Merah", detailSabuk: "Merah Strip Hitam", kategori: "Junior", kecamatan: "Woha", tahun: 2021, status: "Pelatkab" },
    { id: "SMP-2026-005", nama: "Fajar Maulana Saputra", sabuk: "Merah", detailSabuk: "Merah Polos", kategori: "Kadet", kecamatan: "Belo", tahun: 2021, status: "Pelatkab" },
    { id: "SMP-2026-006", nama: "Rara Dwi Lestari", sabuk: "Biru", detailSabuk: "Biru Strip Merah", kategori: "Kadet", kecamatan: "Monta", tahun: 2022, status: "Pelatkab" },
    { id: "SMP-2026-007", nama: "Dimas Aditya Nugroho", sabuk: "Biru", detailSabuk: "Biru Polos", kategori: "Kadet", kecamatan: "Woha", tahun: 2022, status: "Aktif" },
    { id: "SMP-2026-008", nama: "Zahra Aulia Azis", sabuk: "Biru", detailSabuk: "Biru Polos", kategori: "Junior", kecamatan: "Sape", tahun: 2022, status: "Aktif" },
    { id: "SMP-2026-009", nama: "Muhammad Alif Firmansyah", sabuk: "Hijau", detailSabuk: "Hijau Strip Biru", kategori: "Kadet", kecamatan: "Madapangga", tahun: 2023, status: "Aktif" },
    { id: "SMP-2026-010", nama: "Alya Nabila Salsabila", sabuk: "Hijau", detailSabuk: "Hijau Polos", kategori: "Pra-Kadet", kecamatan: "Woha", tahun: 2023, status: "Aktif" },
    { id: "SMP-2026-011", nama: "Bayu Kusuma Wardana", sabuk: "Hijau", detailSabuk: "Hijau Polos", kategori: "Kadet", kecamatan: "Bolo", tahun: 2024, status: "Aktif" },
    { id: "SMP-2026-012", nama: "Keysha Maharani", sabuk: "Kuning", detailSabuk: "Kuning Strip Hijau", kategori: "Pra-Kadet", kecamatan: "Palibelo", tahun: 2024, status: "Aktif" },
    { id: "SMP-2026-013", nama: "Rafi Alfarizi", sabuk: "Kuning", detailSabuk: "Kuning Polos", kategori: "Pra-Kadet", kecamatan: "Woha", tahun: 2025, status: "Aktif" },
    { id: "SMP-2026-014", nama: "Syifa Nur Aziza", sabuk: "Kuning", detailSabuk: "Kuning Polos", kategori: "Pra-Kadet", kecamatan: "Belo", tahun: 2025, status: "Aktif" },
    { id: "SMP-2026-015", nama: "Gilang Ramadhan", sabuk: "Putih", detailSabuk: "Putih Dasar", kategori: "Pra-Kadet", kecamatan: "Woha", tahun: 2026, status: "Aktif" },
    { id: "SMP-2026-016", nama: "Nayla Putri Azzahra", sabuk: "Putih", detailSabuk: "Putih Dasar", kategori: "Kadet", kecamatan: "Monta", tahun: 2026, status: "Aktif" }
  ];

  const DEFAULT_GALERI = [
    {
      id: "GAL-01",
      judul: "Latihan Teknik Dasar & Tendangan",
      kategori: "Latihan Reguler",
      tanggal: "Kec. Woha · Kab. Bima",
      deskripsi: "Pembentukan kuda-kuda, keseimbangan, dan akurasi tendangan bagi seluruh tingkatan sabuk.",
      foto: "assets/galeri-1.png"
    },
    {
      id: "GAL-02",
      judul: "Sparring Kyorugi Tim Pelatkab",
      kategori: "Prestasi Kyorugi",
      tanggal: "Lapangan Tente · Bima",
      deskripsi: "Simulasi pertandingan menggunakan body protector & headguard menjelang Kejurda NTB.",
      foto: "assets/galeri-2.png"
    },
    {
      id: "GAL-03",
      judul: "Ujian Kenaikan Tingkat (UKT) Geup",
      kategori: "Kurikulum UKT",
      tanggal: "Pengkab PBTI Bima",
      deskripsi: "Evaluasi jurus Taegeuk, teknik dasar, serta sikap hormat bersama tim penatar daerah.",
      foto: "assets/galeri-3.png"
    },
    {
      id: "GAL-04",
      judul: "Podium Juara Kejuaraan NTB",
      kategori: "Momen Prestasi",
      tanggal: "Mataram · NTB",
      deskripsi: "Atlet SAMPARAJA membawa pulang medali emas dan perak pada kejuaraan tingkat provinsi.",
      foto: "assets/galeri-4.png"
    },
    {
      id: "GAL-05",
      judul: "Keluarga Besar Dojang SAMPARAJA",
      kategori: "Kebersamaan",
      tanggal: "Kabupaten Bima, NTB",
      deskripsi: "Sesi foto bersama Sabeum dan anggota aktif usai latihan gabungan Minggu pagi.",
      foto: "assets/galeri-5.png"
    }
  ];

  const KECAMATAN_BIMA = [
    "Woha",
    "Bolo",
    "Palibelo",
    "Belo",
    "Monta",
    "Sape",
    "Madapangga",
    "Lambu",
    "Wawo",
    "Sanggar",
    "Tambora",
    "Donggo",
    "Soromandi",
    "Ambalawi",
    "Wera",
    "Lambitu",
    "Parado",
    "Langgudu"
  ];

  const BELT_ORDER = ["Putih", "Kuning", "Hijau", "Biru", "Merah", "Hitam"];
  const BELT_SORT_RANK = {
    Hitam: 0,
    Merah: 1,
    Biru: 2,
    Hijau: 3,
    Kuning: 4,
    Putih: 5
  };

  const sortAnggotaList = (list) => {
    if (!Array.isArray(list)) return [];
    return [...list].sort((a, b) => {
      const rankA = BELT_SORT_RANK[a?.sabuk] ?? 99;
      const rankB = BELT_SORT_RANK[b?.sabuk] ?? 99;
      if (rankA !== rankB) return rankA - rankB;
      return String(a?.nama || "").localeCompare(String(b?.nama || ""), "id", { sensitivity: "base" });
    });
  };
  const BELT_DETAIL_MAP = {
    Putih: "Putih Dasar",
    Kuning: "Kuning Polos",
    Hijau: "Hijau Polos",
    Biru: "Biru Polos",
    Merah: "Merah Polos",
    Hitam: "Hitam Dan I"
  };

  function compressImageFile(file, { maxW = 1280, maxH = 1280, quality = 0.8 } = {}) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
      reader.onload = () => {
        const dataUrl = typeof reader.result === "string" ? reader.result : "";
        if (!dataUrl) {
          reject(new Error("File gambar kosong."));
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(dataUrl);
        img.onload = () => {
          const ratio = Math.min(1, maxW / img.width, maxH / img.height);
          const targetW = Math.max(1, Math.round(img.width * ratio));
          const targetH = Math.max(1, Math.round(img.height * ratio));
          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const mime = file.type === "image/png" && ratio === 1 && file.size < 250000 ? "image/png" : "image/jpeg";
          try {
            const compressed = canvas.toDataURL(mime, quality);
            resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
          } catch {
            resolve(dataUrl);
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  const IDB_NAME = "samparaja_cms_db";
  const IDB_STORE = "kv";
  const IDB_KEY = "cms_state_v1";

  function openCmsDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveStateToIDB(snapshot) {
    try {
      const db = await openCmsDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(snapshot, IDB_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
      return true;
    } catch {
      return false;
    }
  }

  async function loadStateFromIDB() {
    try {
      const db = await openCmsDb();
      const result = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      db.close();
      return result;
    } catch {
      return null;
    }
  }

  async function clearStateInIDB() {
    try {
      const dbIdb = await openCmsDb();
      await new Promise((resolve, reject) => {
        const tx = dbIdb.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(IDB_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      dbIdb.close();
    } catch {}
  }

  /* =========================================================
     INTEGRASI FIREBASE CLOUD FIRESTORE (MODULAR SDK v10+)
     Fallback otomatis ke IndexedDB & localStorage jika offline
     atau konfigurasi Firebase belum diisi.
     ========================================================= */
  let hasFirestoreData = false;
  let firestoreSyncQueue = Promise.resolve();

  function sanitizeDocId(rawId, fallbackPrefix, idx) {
    const cleaned = String(rawId || "")
      .trim()
      .replace(/[\/#?[\]]+/g, "_");
    return cleaned || `${fallbackPrefix}-${idx + 1}`;
  }

  function stripFirestoreMeta(data) {
    if (!data || typeof data !== "object") return data;
    const { _order, _updatedAt, ...rest } = data;
    return rest;
  }

  async function commitChunkedOperations(ops) {
    const CHUNK_SIZE = 400;
    for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
      const batch = writeBatch(db);
      const slice = ops.slice(i, i + CHUNK_SIZE);
      slice.forEach((op) => {
        if (op.type === "set") {
          batch.set(op.ref, op.data);
        } else if (op.type === "delete") {
          batch.delete(op.ref);
        }
      });
      await batch.commit();
    }
  }

  async function syncCollectionItems(colName, items, idPrefix) {
    const colRef = collection(db, colName);
    const existingSnap = await getDocs(colRef);
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    const nextIds = new Set();
    const ops = [];
    const nowIso = new Date().toISOString();

    (Array.isArray(items) ? items : []).forEach((item, idx) => {
      const docId = sanitizeDocId(item?.id, idPrefix, idx);
      nextIds.add(docId);
      ops.push({
        type: "set",
        ref: doc(db, colName, docId),
        data: {
          ...item,
          _order: idx,
          _updatedAt: nowIso
        }
      });
    });

    existingIds.forEach((oldId) => {
      if (!nextIds.has(oldId)) {
        ops.push({
          type: "delete",
          ref: doc(db, colName, oldId)
        });
      }
    });

    if (ops.length) {
      await commitChunkedOperations(ops);
    }
  }

  async function saveStateToFirestore(snapshot) {
    if (!isFirebaseConfigured) return false;
    try {
      const nowIso = snapshot.updatedAt || new Date().toISOString();
      await Promise.all([
        setDoc(doc(db, FS_SETTINGS_COLLECTION, "content"), {
          data: snapshot.content,
          updatedAt: nowIso
        }),
        setDoc(doc(db, FS_SETTINGS_COLLECTION, "sabeum"), {
          data: snapshot.sabeum,
          updatedAt: nowIso
        }),
        setDoc(doc(db, FS_SETTINGS_COLLECTION, "accounts"), {
          items: snapshot.accounts,
          updatedAt: nowIso
        }),
        setDoc(doc(db, FS_SETTINGS_COLLECTION, "meta"), {
          version: snapshot.version || 2,
          updatedAt: nowIso,
          anggotaSynced: true,
          galeriSynced: true
        })
      ]);

      await Promise.all([
        syncCollectionItems(FS_ANGGOTA_COLLECTION, snapshot.anggota, "ANG"),
        syncCollectionItems(FS_GALERI_COLLECTION, snapshot.galeri, "GAL")
      ]);

      hasFirestoreData = true;
      return true;
    } catch (err) {
      console.warn("[Firestore] Gagal menyimpan data ke Cloud Firestore, menggunakan penyimpanan lokal:", err);
      return false;
    }
  }

  async function loadStateFromFirestore() {
    if (!isFirebaseConfigured) return null;
    try {
      const [metaSnap, contentSnap, sabeumSnap, accountsSnap, anggotaSnap, galeriSnap] = await Promise.all([
        getDoc(doc(db, FS_SETTINGS_COLLECTION, "meta")),
        getDoc(doc(db, FS_SETTINGS_COLLECTION, "content")),
        getDoc(doc(db, FS_SETTINGS_COLLECTION, "sabeum")),
        getDoc(doc(db, FS_SETTINGS_COLLECTION, "accounts")),
        getDocs(collection(db, FS_ANGGOTA_COLLECTION)),
        getDocs(collection(db, FS_GALERI_COLLECTION))
      ]);

      const hasAnyCloudData =
        metaSnap.exists() ||
        contentSnap.exists() ||
        sabeumSnap.exists() ||
        accountsSnap.exists() ||
        !anggotaSnap.empty ||
        !galeriSnap.empty;

      if (!hasAnyCloudData) return null;

      const meta = metaSnap.exists() ? metaSnap.data() : {};
      const sortByOrder = (a, b) => (Number(a._order ?? 0) - Number(b._order ?? 0));

      const anggotaDocs = anggotaSnap.docs.map((d) => d.data()).sort(sortByOrder).map(stripFirestoreMeta);
      const galeriDocs = galeriSnap.docs.map((d) => d.data()).sort(sortByOrder).map(stripFirestoreMeta);

      return {
        version: meta.version || 2,
        updatedAt: meta.updatedAt || new Date().toISOString(),
        content: contentSnap.exists() ? contentSnap.data()?.data || null : null,
        sabeum: sabeumSnap.exists() ? sabeumSnap.data()?.data || null : null,
        accounts: accountsSnap.exists() && Array.isArray(accountsSnap.data()?.items) ? accountsSnap.data().items : null,
        anggota: !anggotaSnap.empty || meta.anggotaSynced ? anggotaDocs : null,
        galeri: !galeriSnap.empty || meta.galeriSynced ? galeriDocs : null
      };
    } catch (err) {
      console.warn("[Firestore] Gagal membaca data dari Cloud Firestore, menggunakan fallback lokal:", err);
      return null;
    }
  }

  async function clearStateInFirestore() {
    if (!isFirebaseConfigured) return false;
    try {
      const [anggotaSnap, galeriSnap] = await Promise.all([
        getDocs(collection(db, FS_ANGGOTA_COLLECTION)),
        getDocs(collection(db, FS_GALERI_COLLECTION))
      ]);

      const ops = [
        { type: "delete", ref: doc(db, FS_SETTINGS_COLLECTION, "meta") },
        { type: "delete", ref: doc(db, FS_SETTINGS_COLLECTION, "content") },
        { type: "delete", ref: doc(db, FS_SETTINGS_COLLECTION, "sabeum") },
        { type: "delete", ref: doc(db, FS_SETTINGS_COLLECTION, "accounts") }
      ];

      anggotaSnap.docs.forEach((d) => ops.push({ type: "delete", ref: d.ref }));
      galeriSnap.docs.forEach((d) => ops.push({ type: "delete", ref: d.ref }));

      await commitChunkedOperations(ops);
      hasFirestoreData = false;
      return true;
    } catch (err) {
      console.warn("[Firestore] Gagal menghapus data di Cloud Firestore:", err);
      return false;
    }
  }

  async function savePendaftaranToFirestore(entry) {
    try {
      const existing = loadList(STORAGE_PENDAFTARAN_KEY, [], true);
      existing.unshift(entry);
      localStorage.setItem(STORAGE_PENDAFTARAN_KEY, JSON.stringify(existing));
    } catch {}

    if (!isFirebaseConfigured) return false;
    try {
      await addDoc(collection(db, FS_PENDAFTARAN_COLLECTION), entry);
      return true;
    } catch (err) {
      console.warn("[Firestore] Gagal menyimpan pendaftaran ke Cloud Firestore, tersimpan lokal:", err);
      return false;
    }
  }

  async function saveNewsletterToFirestore(entry) {
    try {
      const existing = loadList(STORAGE_NEWSLETTER_KEY, [], true);
      existing.unshift(entry);
      localStorage.setItem(STORAGE_NEWSLETTER_KEY, JSON.stringify(existing));
    } catch {}

    if (!isFirebaseConfigured) return false;
    try {
      await addDoc(collection(db, FS_NEWSLETTER_COLLECTION), entry);
      return true;
    } catch (err) {
      console.warn("[Firestore] Gagal menyimpan kontak newsletter ke Cloud Firestore, tersimpan lokal:", err);
      return false;
    }
  }

  const loadList = (key, fallback, allowEmpty = false) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return JSON.parse(JSON.stringify(fallback));
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && (allowEmpty || parsed.length)) return parsed;
      return JSON.parse(JSON.stringify(fallback));
    } catch {
      return JSON.parse(JSON.stringify(fallback));
    }
  };

  const mergeDojangContent = (saved) => {
    const clone = JSON.parse(JSON.stringify(DEFAULT_DOJANG_CONTENT));
    if (!saved || typeof saved !== "object") return clone;
    if (saved.hero) Object.assign(clone.hero, saved.hero);
    if (Array.isArray(saved.stats) && saved.stats.length === 4) {
      clone.stats = saved.stats.map((st) => ({
        ...st,
        label: String(st?.label || "").replace(/\s*(?:·\s*(?:Detail|Lihat|Daftar))?\s*→\s*$/u, "").trim()
      }));
    }
    if (saved.cta) Object.assign(clone.cta, saved.cta);
    if (Array.isArray(saved.programsList) && saved.programsList.length) clone.programsList = saved.programsList;
    if (Array.isArray(saved.jadwal) && saved.jadwal.length) clone.jadwal = saved.jadwal;
    if (saved.profil) Object.assign(clone.profil, saved.profil);
    if (saved.lokasi) Object.assign(clone.lokasi, saved.lokasi);
    if (saved.kontak) Object.assign(clone.kontak, saved.kontak);
    if (saved.ukt) Object.assign(clone.ukt, saved.ukt);
    if (saved.syarat) Object.assign(clone.syarat, saved.syarat);
    if (Array.isArray(saved.prinsip) && saved.prinsip.length) clone.prinsip = saved.prinsip;
    if (Array.isArray(saved.prestasi) && saved.prestasi.every((e) => e && Array.isArray(e.peraih))) {
      clone.prestasi = saved.prestasi;
    }
    return clone;
  };

  const loadDojangContent = () => {
    try {
      const raw = localStorage.getItem(STORAGE_CONTENT_KEY);
      return raw ? mergeDojangContent(JSON.parse(raw)) : mergeDojangContent(null);
    } catch {
      return mergeDojangContent(null);
    }
  };

  let DOJANG_CONTENT = loadDojangContent();

  const normalizeSabeumAccounts = (list) => {
    const valid = Array.isArray(list) && list.length ? list : JSON.parse(JSON.stringify(DEFAULT_SABEUM_ACCOUNTS));
    return valid.map((acc) => {
      if (acc && acc.username === "sabeum" && acc.password === "samparaja2026") {
        return { ...acc, username: "sabeum1", password: "sabeum1" };
      }
      return acc;
    });
  };

  const loadSabeumAccounts = () => {
    const list = loadList(STORAGE_ACCOUNTS_KEY, DEFAULT_SABEUM_ACCOUNTS);
    return normalizeSabeumAccounts(list);
  };

  let sabeumAccounts = loadSabeumAccounts();

  const loadSabeumProfile = (savedOverride = null) => {
    const clone = JSON.parse(JSON.stringify(DEFAULT_SABEUM_PROFILE));
    try {
      const saved = savedOverride || JSON.parse(localStorage.getItem(STORAGE_SABEUM_KEY) || "null");
      if (!saved) return clone;
      return {
        ...clone,
        ...saved,
        prestasi: Array.isArray(saved.prestasi) && saved.prestasi.length ? saved.prestasi : clone.prestasi
      };
    } catch {
      return clone;
    }
  };

  let sabeumProfile = loadSabeumProfile();
  let anggotaList = sortAnggotaList(loadList(STORAGE_ANGGOTA_KEY, DEFAULT_ANGGOTA, true));
  let galeriList = loadList(STORAGE_GALERI_KEY, DEFAULT_GALERI, true);
  let hasIdbData = false;

  const persistLocalOnly = (snapshot) => {
    saveStateToIDB(snapshot).then((ok) => {
      if (ok) hasIdbData = true;
    });
    try { localStorage.setItem(STORAGE_CONTENT_KEY, JSON.stringify(snapshot.content)); } catch {}
    try { localStorage.setItem(STORAGE_SABEUM_KEY, JSON.stringify(snapshot.sabeum)); } catch {}
    try { localStorage.setItem(STORAGE_ANGGOTA_KEY, JSON.stringify(snapshot.anggota)); } catch {}
    try { localStorage.setItem(STORAGE_GALERI_KEY, JSON.stringify(snapshot.galeri)); } catch {}
    try { localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(snapshot.accounts)); } catch {}
  };

  const persistAll = () => {
    const snapshot = {
      version: 2,
      updatedAt: new Date().toISOString(),
      content: DOJANG_CONTENT,
      sabeum: sabeumProfile,
      anggota: anggotaList,
      galeri: galeriList,
      accounts: sabeumAccounts
    };
    persistLocalOnly(snapshot);
    firestoreSyncQueue = firestoreSyncQueue
      .then(() => saveStateToFirestore(snapshot))
      .then((ok) => {
        if (ok) updateResetButtonVisibility();
      });
  };

  const saveDojangContent = () => persistAll();
  const saveSabeumProfile = () => persistAll();
  const saveAnggota = () => persistAll();
  const saveGaleri = () => persistAll();

  const nlToBr = (str) => escapeHtml(str).replace(/\n/g, "<br />");

  const getInitials = (nama) => {
    const parts = String(nama || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return "TA";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const renderMemberAvatarHtml = (m, sizeClass = "") => {
    const initials = getInitials(m.nama);
    if (m.foto) {
      return `<div class="member-avatar ${sizeClass}"><img src="${escapeHtml(m.foto)}" alt="Foto ${escapeHtml(m.nama)}" onerror="this.parentElement.textContent='${escapeHtml(initials)}'" /></div>`;
    }
    return `<div class="member-avatar ${sizeClass}">${escapeHtml(initials)}</div>`;
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionAnimate = window.Motion && typeof window.Motion.animate === "function"
    ? window.Motion.animate
    : null;

  function attachMotionCardHover(nodeList) {
    if (!motionAnimate || prefersReducedMotion) return;
    nodeList.forEach((card) => {
      if (card.dataset.motionBound) return;
      card.dataset.motionBound = "1";
      card.addEventListener("mouseenter", () => {
        motionAnimate(card, { y: -4 }, { type: "spring", stiffness: 420, damping: 24 });
      });
      card.addEventListener("mouseleave", () => {
        motionAnimate(card, { y: 0 }, { type: "spring", stiffness: 360, damping: 26 });
      });
    });
  }

  const renderPrograms = () => {
    const grid = document.getElementById("programsGrid");
    if (!grid) return;
    const list = DOJANG_CONTENT.programsList || [];
    grid.innerHTML = list
      .map((p, idx) => `
          <article class="program-card prog-pastel-${(idx % 4) + 1} is-clickable ${p.isHighlight ? "is-highlighted" : ""}" role="button" tabindex="0" data-program-detail="${escapeHtml(p.key)}" data-program-cat="${escapeHtml(p.key)}">
            <div class="card-top">
              <div class="app-badge ${escapeHtml(p.badgeClass || "badge-coral")}" aria-hidden="true">${escapeHtml(p.badge || "TK")}</div>
              <span class="tag-pill ${p.isHighlight ? "is-purple" : ""}">${escapeHtml(p.tag)}</span>
              <button type="button" class="program-card-edit-btn sabeum-only" data-edit-program-idx="${idx}">Edit</button>
            </div>
            <h3>${escapeHtml(p.judul)}</h3>
            <p>${escapeHtml(p.deskripsi)}</p>
            <div class="card-meta">
              <span class="program-belt-pill">${escapeHtml(p.sabuk)}</span>
              <div class="program-actions">
                <button type="button" class="btn-mini" data-program-detail="${escapeHtml(p.key)}">Kurikulum</button>
                <button type="button" class="link-action" data-open-modal="daftar" data-program="${escapeHtml(p.judul)}">Pilih Program</button>
              </div>
            </div>
          </article>`)
      .join("");
    attachMotionCardHover(grid.querySelectorAll(".program-card"));
  };

  const renderJadwal = () => {
    const grid = document.getElementById("scheduleGrid");
    if (!grid) return;
    const list = DOJANG_CONTENT.jadwal || [];
    grid.innerHTML = list
      .map(
        (j, idx) => `
          <div class="schedule-card sched-pastel-${(idx % 3) + 1} is-clickable" role="button" tabindex="0" data-open-modal="daftar" data-program="${escapeHtml(j.program || "")}" data-session="${escapeHtml(j.hari)} (${escapeHtml(j.waktu)})">
            <div class="schedule-card-head">
              <div class="schedule-day">${escapeHtml(j.hari)}</div>
              <div class="schedule-time">${escapeHtml(j.waktu)}</div>
            </div>
            <p>${escapeHtml(j.deskripsi)}</p>
            <div class="schedule-foot-row sabeum-only">
              <button type="button" class="program-card-edit-btn sabeum-only" data-edit-jadwal-idx="${idx}">Edit</button>
            </div>
          </div>`
      )
      .join("");
    attachMotionCardHover(grid.querySelectorAll(".schedule-card"));
  };

  const applyLiveContentToDom = () => {
    const h = DOJANG_CONTENT.hero || DEFAULT_DOJANG_CONTENT.hero;
    const heroImg = document.getElementById("heroArtworkImg");
    if (heroImg && h.image) heroImg.src = h.image;

    const kickerEl = document.getElementById("heroKickerText");
    if (kickerEl) {
      delete kickerEl.dataset.wordsSplit;
      kickerEl.innerHTML = nlToBr(h.kicker);
    }

    const titleEl = document.getElementById("heroTitleText");
    if (titleEl) {
      delete titleEl.dataset.wordsSplit;
      titleEl.innerHTML = nlToBr(h.title);
    }

    const subEl = document.getElementById("heroSubtitleText");
    if (subEl) subEl.innerHTML = nlToBr(h.subtitle);

    (DOJANG_CONTENT.stats || []).forEach((st, idx) => {
      const valEl = document.getElementById(`statVal${idx}`);
      const sufEl = document.getElementById(`statSuf${idx}`);
      const lblEl = document.getElementById(`statLbl${idx}`);
      if (valEl) {
        valEl.dataset.target = st.value;
        valEl.textContent = st.value;
      }
      if (sufEl) sufEl.textContent = st.suffix || "";
      if (lblEl) lblEl.textContent = st.label || "";
    });

    const c = DOJANG_CONTENT.cta || DEFAULT_DOJANG_CONTENT.cta;
    const ctaTitle = document.getElementById("liveCtaTitle");
    if (ctaTitle) {
      delete ctaTitle.dataset.wordsSplit;
      ctaTitle.textContent = c.title;
    }
    const ctaDesc = document.getElementById("liveCtaDesc");
    if (ctaDesc) ctaDesc.textContent = c.subtitle;

    const totalGold = (DOJANG_CONTENT.prestasi || []).reduce(
      (sum, ev) => sum + (ev.peraih || []).filter((p) => p.medali === "Emas").length,
      0
    );
    const goldEl = document.getElementById("liveBentoGoldCount");
    if (goldEl) goldEl.textContent = `${totalGold} Emas`;

    const chip = document.getElementById("liveLokasiChip");
    if (chip) {
      chip.textContent = `📍 ${DOJANG_CONTENT.lokasi.tempat} · ${DOJANG_CONTENT.lokasi.alamat}`;
    }
    const footerAddr = document.getElementById("liveFooterAddress");
    if (footerAddr) {
      footerAddr.textContent = `${DOJANG_CONTENT.profil.namaResmi} — ${DOJANG_CONTENT.lokasi.alamat}`;
    }

    renderPrograms();
    renderJadwal();
  };

  const getSabeumSession = () => {
    try {
      const raw = sessionStorage.getItem(STORAGE_AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const isSabeumLoggedIn = () => Boolean(getSabeumSession());

  applyLiveContentToDom();

  // Toast helper
  const toastContainer = document.getElementById("toastContainer");
  const showToast = (message) => {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span class="toast-dot"></span><span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);
    if (motionAnimate && !prefersReducedMotion) {
      motionAnimate(toast, { opacity: [0, 1], y: [14, 0] }, { type: "spring", stiffness: 380, damping: 26 });
    }
    setTimeout(() => {
      if (motionAnimate && !prefersReducedMotion) {
        motionAnimate(toast, { opacity: [1, 0], y: [0, 10] }, { duration: 0.2 }).finished.then(() => toast.remove());
      } else {
        toast.remove();
      }
    }, 3000);
  };

  const copyText = (text, label = "Teks") => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(`${label} disalin: ${text}`),
        () => showToast(`${label}: ${text}`)
      );
    } else {
      showToast(`${label}: ${text}`);
    }
  };

  // ============================================
  // 1. Lenis Smooth Scroll + GSAP ScrollTrigger
  // ============================================
  let lenis = null;
  if (typeof window.Lenis === "function" && !prefersReducedMotion) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node) => Boolean(node && node.closest && node.closest("#modalBackdrop, .modal-dialog, [data-lenis-prevent]"))
    });

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", () => {
        window.ScrollTrigger.update();
        if (typeof updateHeader === "function") updateHeader();
        if (typeof scheduleArcUpdate === "function") scheduleArcUpdate();
      });
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } else if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  const scrollToSection = (selector) => {
    const targetEl = document.querySelector(selector);
    if (!targetEl) return;
    closeAllDropdowns();
    closeMobileDrawer();
    if (lenis) {
      lenis.scrollTo(targetEl, { offset: -72 });
    } else {
      targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      if (document.querySelector(targetId)) {
        e.preventDefault();
        scrollToSection(targetId);
      }
    });
  });

  // ============================================
  // 2. Dynamic Floating Pill Header, Dropdowns & Mobile Drawer
  // ============================================
  const header = document.getElementById("siteHeader");
  const navInner = header ? header.querySelector(".nav-inner") : null;
  const dropdowns = Array.from(document.querySelectorAll("[data-dropdown]"));
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  let isHeaderHovered = false;
  let isHeaderManualExpanded = false;
  let manualExpandScrollY = 0;
  let hoverLeaveTimer = null;

  const canHoverFine = () =>
    typeof window.matchMedia === "function" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const updateHeader = () => {
    if (!header) return;
    const currentY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    const isDrawerOpen = Boolean(mobileDrawer && !mobileDrawer.hidden);
    const hasOpenDropdown = dropdowns.some((d) => d.classList.contains("is-open"));

    if (isHeaderManualExpanded && !isDrawerOpen && !hasOpenDropdown && !isHeaderHovered) {
      if (Math.abs(currentY - manualExpandScrollY) > 28) {
        isHeaderManualExpanded = false;
      }
    }

    const isScrolledPast = currentY > 50;
    const shouldCollapse =
      isScrolledPast &&
      !isDrawerOpen &&
      !hasOpenDropdown &&
      !isHeaderHovered &&
      !isHeaderManualExpanded;

    header.classList.toggle("is-drawer-open", isDrawerOpen);
    header.classList.toggle("is-scrolled", isScrolledPast);
    header.classList.toggle("is-collapsed", shouldCollapse);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  if (header) {
    header.addEventListener("mouseenter", () => {
      if (!canHoverFine()) return;
      if (hoverLeaveTimer) {
        clearTimeout(hoverLeaveTimer);
        hoverLeaveTimer = null;
      }
      isHeaderHovered = true;
      updateHeader();
    });
    header.addEventListener("mouseleave", () => {
      if (!canHoverFine()) return;
      if (hoverLeaveTimer) clearTimeout(hoverLeaveTimer);
      hoverLeaveTimer = setTimeout(() => {
        hoverLeaveTimer = null;
        isHeaderHovered = false;
        isHeaderManualExpanded = false;
        updateHeader();
      }, 400);
    });
  }

  if (navInner && header) {
    navInner.addEventListener(
      "click",
      (e) => {
        if (header.classList.contains("is-collapsed")) {
          e.preventDefault();
          e.stopPropagation();
          if (hoverLeaveTimer) {
            clearTimeout(hoverLeaveTimer);
            hoverLeaveTimer = null;
          }
          isHeaderManualExpanded = true;
          manualExpandScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
          updateHeader();
        }
      },
      true
    );
  }

  function closeAllDropdowns() {
    dropdowns.forEach((drop) => {
      drop.classList.remove("is-open");
      const btn = drop.querySelector(".nav-dropdown-trigger");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
    updateHeader();
  }

  function closeMobileDrawer() {
    if (mobileDrawer && mobileMenuBtn) {
      mobileDrawer.hidden = true;
      mobileMenuBtn.setAttribute("aria-expanded", "false");
      updateHeader();
    }
  }

  dropdowns.forEach((drop) => {
    const trigger = drop.querySelector(".nav-dropdown-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !drop.classList.contains("is-open");
      closeAllDropdowns();
      if (willOpen) {
        drop.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        updateHeader();
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-dropdown]")) closeAllDropdowns();
    if (!e.target.closest("#siteHeader")) {
      if (hoverLeaveTimer) {
        clearTimeout(hoverLeaveTimer);
        hoverLeaveTimer = null;
      }
      isHeaderManualExpanded = false;
      if (mobileDrawer && !mobileDrawer.hidden) {
        closeMobileDrawer();
      } else {
        updateHeader();
      }
    }
  });

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
      mobileDrawer.hidden = isOpen;
      if (!isOpen) {
        isHeaderManualExpanded = true;
        manualExpandScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      } else {
        setTimeout(() => {
          if (!isHeaderHovered && (!mobileDrawer || mobileDrawer.hidden)) {
            isHeaderManualExpanded = false;
            updateHeader();
          }
        }, 350);
      }
      updateHeader();
    });
  }

  // ============================================
  // 3. Render Profil Sabeum Tunggal & Data Anggota
  // ============================================
  const sabeumSpotlight = document.getElementById("sabeumSpotlight");
  let sabeumViewportCleanup = null;

  const renderSabeumSpotlight = () => {
    if (!sabeumSpotlight) return;
    if (sabeumViewportCleanup) {
      sabeumViewportCleanup();
      sabeumViewportCleanup = null;
    }

    const s = sabeumProfile;
    const prestasiItems = (s.prestasi || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    sabeumSpotlight.innerHTML = `
      <div class="sabeum-info-col">
        <div class="sabeum-info-inner">
          <div class="sabeum-desktop-head">
            <div class="sabeum-eyebrow-pill">
              <span class="counter-dot"></span>
              <span>Pelatih Utama Aktif · Kab. Bima</span>
            </div>
            <h3 class="sabeum-spotlight-name" style="margin-top:14px;">${escapeHtml(s.nama)}</h3>
            <div class="sabeum-spotlight-role">${escapeHtml(s.jabatan)}</div>
          </div>

          <div class="sabeum-badges">
            <span class="dan-badge">${escapeHtml(s.dan)}</span>
            <span class="license-badge">${escapeHtml(s.lisensi)}</span>
            <span class="license-badge">${escapeHtml(s.afiliasi)}</span>
          </div>

          <p class="sabeum-spotlight-bio">${escapeHtml(s.bio)}</p>

          <blockquote class="sabeum-quote">“${escapeHtml(s.kutipan)}”</blockquote>

          <div class="sabeum-details-grid">
            <div class="sabeum-detail-box">
              <span>Spesialisasi</span>
              <strong>${escapeHtml(s.spesialisasi)}</strong>
            </div>
            <div class="sabeum-detail-box">
              <span>Pengalaman</span>
              <strong>${escapeHtml(s.pengalaman)}</strong>
            </div>
            <div class="sabeum-detail-box">
              <span>Domisili &amp; Dojang</span>
              <strong>${escapeHtml(s.domisili)}</strong>
            </div>
            <div class="sabeum-detail-box">
              <span>Kontak WhatsApp</span>
              <strong>${escapeHtml(s.whatsapp)}</strong>
            </div>
          </div>

          <ul class="sabeum-achievements">${prestasiItems}</ul>

          <div class="sabeum-cta-row">
            <button type="button" class="btn-primary" data-open-modal="daftar">Daftar Latihan Bersama Sabeum</button>
            <button type="button" class="btn-outline" id="copySabeumWaBtn">Salin WA (${escapeHtml(s.whatsapp)})</button>
            <button type="button" class="btn-outline sabeum-only" data-open-modal="edit-sabeum">Edit Profil &amp; Foto</button>
          </div>
        </div>
      </div>

      <div class="sabeum-photo-col">
        <div class="sabeum-photo-frame">
          <img
            src="${escapeHtml(s.foto)}"
            alt="Foto ${escapeHtml(s.nama)} — Dojang Taekwondo SAMPARAJA Kabupaten Bima"
            class="sabeum-photo-img"
            onerror="this.src='assets/sabeum-portrait.png'"
          />
          <div class="sabeum-mobile-scrim" aria-hidden="true"></div>
          <div class="sabeum-mobile-overlay">
            <span class="sabeum-mobile-badge">
              <span class="counter-dot"></span>
              <span>Pelatih Utama Aktif · Kab. Bima</span>
            </span>
            <h3 class="sabeum-mobile-name">${escapeHtml(s.nama)}</h3>
            <p class="sabeum-mobile-sub">${escapeHtml(s.jabatan)} · ${escapeHtml(s.dan)}</p>
            <button type="button" class="sabeum-mobile-toggle-btn" id="toggleSabeumProfileBtn" aria-expanded="false">
              Profil Lengkap
            </button>
          </div>
          <div class="sabeum-photo-caption">
            <div>
              <strong>${escapeHtml(s.nama)}</strong>
              <span>Dojang SAMPARAJA · Kab. Bima, NTB</span>
            </div>
            <span class="sabeum-photo-badge">${escapeHtml(s.dan)}</span>
          </div>
        </div>
      </div>
    `;

    document.getElementById("copySabeumWaBtn")?.addEventListener("click", () => {
      copyText(s.whatsapp, "WhatsApp Sabeum");
    });

    const infoCol = sabeumSpotlight.querySelector(".sabeum-info-col");
    const infoItems = Array.from(sabeumSpotlight.querySelectorAll(".sabeum-info-inner > *"));
    const toggleBtn = document.getElementById("toggleSabeumProfileBtn");
    const mobileMq = window.matchMedia("(max-width: 768px)");
    let isExpanded = false;

    const syncSabeumViewport = () => {
      if (!infoCol) return;
      if (window.gsap) {
        window.gsap.killTweensOf(infoCol);
        window.gsap.killTweensOf(infoItems);
      }
      if (!mobileMq.matches) {
        isExpanded = false;
        if (window.gsap) {
          window.gsap.set(infoCol, { clearProps: "height,opacity,marginTop,overflow" });
          window.gsap.set(infoItems, { clearProps: "transform,opacity" });
        } else {
          infoCol.style.height = "";
          infoCol.style.opacity = "";
          infoCol.style.marginTop = "";
          infoCol.style.overflow = "";
        }
        if (toggleBtn) {
          toggleBtn.textContent = "Profil Lengkap";
          toggleBtn.setAttribute("aria-expanded", "false");
        }
      } else if (!isExpanded) {
        infoCol.style.height = "0px";
        infoCol.style.opacity = "0";
        infoCol.style.marginTop = "0px";
        infoCol.style.overflow = "hidden";
        if (toggleBtn) {
          toggleBtn.textContent = "Profil Lengkap";
          toggleBtn.setAttribute("aria-expanded", "false");
        }
      }
    };

    toggleBtn?.addEventListener("click", () => {
      if (!infoCol) return;
      isExpanded = !isExpanded;
      toggleBtn.textContent = isExpanded ? "Tutup Profil" : "Profil Lengkap";
      toggleBtn.setAttribute("aria-expanded", String(isExpanded));

      if (window.gsap && !prefersReducedMotion) {
        window.gsap.killTweensOf(infoCol);
        window.gsap.killTweensOf(infoItems);
        if (isExpanded) {
          window.gsap.set(infoCol, { overflow: "hidden" });
          window.gsap.to(infoCol, {
            height: "auto",
            opacity: 1,
            marginTop: 16,
            duration: 0.6,
            ease: "power3.out",
            onComplete: () => {
              if (window.ScrollTrigger) window.ScrollTrigger.refresh();
            }
          });
          window.gsap.fromTo(
            infoItems,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.48,
              stagger: 0.055,
              ease: "power3.out",
              delay: 0.06,
              clearProps: "transform"
            }
          );
        } else {
          window.gsap.to(infoCol, {
            height: 0,
            opacity: 0,
            marginTop: 0,
            duration: 0.45,
            ease: "power2.inOut",
            onComplete: () => {
              if (window.ScrollTrigger) window.ScrollTrigger.refresh();
            }
          });
        }
      } else {
        infoCol.style.overflow = "hidden";
        infoCol.style.height = isExpanded ? "auto" : "0px";
        infoCol.style.opacity = isExpanded ? "1" : "0";
        infoCol.style.marginTop = isExpanded ? "16px" : "0px";
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      }
    });

    if (mobileMq.addEventListener) {
      mobileMq.addEventListener("change", syncSabeumViewport);
      sabeumViewportCleanup = () => mobileMq.removeEventListener("change", syncSabeumViewport);
    }
    syncSabeumViewport();
  };

  // Anggota State & Render
  const anggotaSearch = document.getElementById("anggotaSearch");
  const filterSabuk = document.getElementById("filterSabuk");
  const filterKategori = document.getElementById("filterKategori");
  const filterStatus = document.getElementById("filterStatus");
  const anggotaTableWrap = document.getElementById("anggotaTableWrap");
  const anggotaTableBody = document.getElementById("anggotaTableBody");
  const anggotaCardsGrid = document.getElementById("anggotaCardsGrid");
  const anggotaWheelWrap = document.getElementById("anggotaWheelWrap");
  const anggotaWheelList = document.getElementById("anggotaWheelList");
  const anggotaEmpty = document.getElementById("anggotaEmpty");
  const kpiTotal = document.getElementById("kpiTotal");
  const kpiDan = document.getElementById("kpiDan");
  const kpiPelatkab = document.getElementById("kpiPelatkab");
  const beltDistributionBar = document.getElementById("beltDistributionBar");
  const resetDataBtn = document.getElementById("resetDataBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");

  let viewMode = "table";

  const BELT_COLORS = {
    Putih: "#CBD5E1",
    Kuning: "#EAB308",
    Hijau: "#22C55E",
    Biru: "#2563EB",
    Merah: "#DC2626",
    Hitam: "#0A0A0D"
  };

  const updateResetButtonVisibility = () => {
    if (!resetDataBtn) return;
    const hasCustom =
      hasFirestoreData ||
      hasIdbData ||
      localStorage.getItem(STORAGE_SABEUM_KEY) !== null ||
      localStorage.getItem(STORAGE_ANGGOTA_KEY) !== null ||
      localStorage.getItem(STORAGE_CONTENT_KEY) !== null ||
      localStorage.getItem(STORAGE_GALERI_KEY) !== null ||
      localStorage.getItem(STORAGE_ACCOUNTS_KEY) !== null;
    resetDataBtn.hidden = !hasCustom;
  };

  const getFilteredAnggota = () => {
    const q = (anggotaSearch?.value || "").trim().toLowerCase();
    const sabuk = filterSabuk?.value || "all";
    const kat = filterKategori?.value || "all";
    const status = filterStatus?.value || "all";

    return sortAnggotaList(
      anggotaList.filter((m) => {
        const matchesQ =
          !q ||
          m.nama.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q) ||
          m.kecamatan.toLowerCase().includes(q);
        const matchesSabuk = sabuk === "all" || m.sabuk === sabuk;
        const matchesKat = kat === "all" || m.kategori === kat;
        const matchesStatus = status === "all" || m.status === status;
        return matchesQ && matchesSabuk && matchesKat && matchesStatus;
      })
    );
  };

  const renderBeltDistribution = (list) => {
    if (!beltDistributionBar) return;
    const total = Math.max(list.length, 1);
    const counts = BELT_ORDER.map((b) => ({
      belt: b,
      count: list.filter((m) => m.sabuk === b).length
    }));

    beltDistributionBar.innerHTML = counts
      .filter((c) => c.count > 0)
      .map(
        (c) =>
          `<div class="belt-seg" role="button" tabindex="0" data-belt-seg="${c.belt}" title="Filter Sabuk ${c.belt}: ${c.count} anggota" style="width:${(
            (c.count / total) *
            100
          ).toFixed(2)}%;background:${BELT_COLORS[c.belt]};"></div>`
      )
      .join("");

    if (motionAnimate && !prefersReducedMotion) {
      Array.from(beltDistributionBar.children).forEach((seg, i) => {
        motionAnimate(
          seg,
          { scaleX: [0, 1] },
          { type: "spring", stiffness: 260, damping: 24, delay: i * 0.05 }
        );
      });
    }
  };

  const TAEKWONDO_BELT_SVG = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9.5C7 11.2 17 11.2 20 9.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />
      <rect x="9.5" y="8" width="5" height="4.2" rx="1.2" fill="currentColor" />
      <path d="M10.8 12.2L7.5 19.5M13.2 12.2L16.5 19.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" />
    </svg>
  `;

  const getBeltStripeColor = (detailSabuk = "") => {
    const low = String(detailSabuk).toLowerCase();
    if (!low.includes("strip")) return "";
    if (low.includes("hitam")) return "#0A0A0D";
    if (low.includes("merah")) return "#DC2626";
    if (low.includes("biru")) return "#2563EB";
    if (low.includes("hijau")) return "#10B981";
    return "";
  };

  let wheelRafId = null;
  const updateWheelFocus = () => {
    wheelRafId = null;
    if (!anggotaWheelWrap || !anggotaWheelList || anggotaWheelWrap.hidden) return;
    if (window.innerWidth > 768) return;
    const items = Array.from(anggotaWheelList.querySelectorAll(".wheel-member-card"));
    if (!items.length) return;

    const wrapRect = anggotaWheelWrap.getBoundingClientRect();
    const centerY = wrapRect.top + wrapRect.height / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    items.forEach((item, i) => {
      const r = item.getBoundingClientRect();
      const dist = Math.abs(r.top + r.height / 2 - centerY);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    });

    items.forEach((item, i) => {
      const d = Math.abs(i - closestIdx);
      item.classList.toggle("is-wheel-center", d === 0);
      item.classList.toggle("is-wheel-near", d === 1);
      item.classList.toggle("is-wheel-far", d >= 2);
    });
  };

  const scheduleWheelFocus = () => {
    if (!wheelRafId) wheelRafId = requestAnimationFrame(updateWheelFocus);
  };

  if (anggotaWheelWrap) {
    anggotaWheelWrap.addEventListener("scroll", scheduleWheelFocus, { passive: true });
    window.addEventListener("resize", scheduleWheelFocus);
  }

  const renderAnggota = (animateEntrance = false) => {
    const filtered = getFilteredAnggota();

    if (kpiTotal) kpiTotal.textContent = `${filtered.length} / ${anggotaList.length}`;
    if (kpiDan) kpiDan.textContent = String(anggotaList.filter((m) => m.sabuk === "Hitam").length);
    if (kpiPelatkab) kpiPelatkab.textContent = String(anggotaList.filter((m) => m.status === "Pelatkab").length);

    renderBeltDistribution(filtered.length ? filtered : anggotaList);
    updateResetButtonVisibility();

    const isEmpty = filtered.length === 0;
    if (anggotaEmpty) anggotaEmpty.hidden = !isEmpty;

    if (viewMode === "table") {
      if (anggotaTableWrap) anggotaTableWrap.hidden = isEmpty;
      if (anggotaCardsGrid) anggotaCardsGrid.hidden = true;
    } else {
      if (anggotaTableWrap) anggotaTableWrap.hidden = true;
      if (anggotaCardsGrid) anggotaCardsGrid.hidden = isEmpty;
    }
    if (anggotaWheelWrap) anggotaWheelWrap.hidden = isEmpty;

    if (anggotaWheelList) {
      anggotaWheelList.innerHTML = filtered
        .map((m) => {
          const stripeColor = getBeltStripeColor(m.detailSabuk);
          return `
            <button type="button" class="wheel-member-card" data-anggota-card="${escapeHtml(m.id)}">
              <div class="wheel-belt-badge wb-${escapeHtml(m.sabuk)}" aria-hidden="true">
                ${TAEKWONDO_BELT_SVG}
                ${stripeColor ? `<span class="wheel-belt-stripe" style="background:${stripeColor};"></span>` : ""}
              </div>
              <div class="wheel-member-info">
                <span class="wheel-member-name">${escapeHtml(m.nama)}</span>
                <span class="wheel-member-belt">${escapeHtml(m.detailSabuk)}</span>
              </div>
            </button>`;
        })
        .join("");
      if (anggotaWheelWrap && (animateEntrance || anggotaWheelWrap.scrollTop > anggotaWheelWrap.scrollHeight - anggotaWheelWrap.clientHeight)) {
        anggotaWheelWrap.scrollTop = 0;
      }
      scheduleWheelFocus();
    }

    if (anggotaTableBody) {
      anggotaTableBody.innerHTML = filtered
        .map(
          (m) => `
          <tr>
            <td><span class="member-id">${escapeHtml(m.id)}</span></td>
            <td>
              <div class="member-cell-wrap">
                ${renderMemberAvatarHtml(m)}
                <span class="member-name-cell">${escapeHtml(m.nama)}</span>
              </div>
            </td>
            <td>
              <span class="belt-pill belt-${escapeHtml(m.sabuk)}">
                <span class="belt-dot"></span>${escapeHtml(m.detailSabuk)}
              </span>
            </td>
            <td>${escapeHtml(m.kategori)}</td>
            <td>Kec. ${escapeHtml(m.kecamatan)}</td>
            <td>${escapeHtml(String(m.tahun))}</td>
            <td><span class="status-chip ${m.status === "Pelatkab" ? "is-pelatkab" : ""}">${escapeHtml(m.status)}</span></td>
            <td><button type="button" class="btn-mini" data-anggota-card="${escapeHtml(m.id)}">${isSabeumLoggedIn() ? "Kartu &amp; Edit" : "Kartu ID"}</button></td>
          </tr>`
        )
        .join("");
    }

    if (anggotaCardsGrid) {
      anggotaCardsGrid.innerHTML = filtered
        .map(
          (m) => `
          <article class="anggota-card is-clickable" role="button" tabindex="0" data-anggota-card="${escapeHtml(m.id)}">
            <div class="anggota-card-top">
              <span class="member-id">${escapeHtml(m.id)}</span>
              <span class="status-chip ${m.status === "Pelatkab" ? "is-pelatkab" : ""}">${escapeHtml(m.status)}</span>
            </div>
            <div class="anggota-card-identity">
              ${renderMemberAvatarHtml(m, "is-lg")}
              <h4>${escapeHtml(m.nama)}</h4>
            </div>
            <div>
              <span class="belt-pill belt-${escapeHtml(m.sabuk)}">
                <span class="belt-dot"></span>${escapeHtml(m.detailSabuk)}
              </span>
            </div>
            <div class="anggota-card-meta">
              Kategori: ${escapeHtml(m.kategori)}<br />
              Kecamatan: ${escapeHtml(m.kecamatan)}, Kab. Bima<br />
              Bergabung: ${escapeHtml(String(m.tahun))}
            </div>
            <button type="button" class="btn-mini" data-anggota-card="${escapeHtml(m.id)}">${isSabeumLoggedIn() ? "Lihat Kartu &amp; Edit" : "Lihat Kartu ID"}</button>
          </article>`
        )
        .join("");
    }

    if (animateEntrance && motionAnimate && !prefersReducedMotion) {
      const items =
        viewMode === "table"
          ? Array.from(anggotaTableBody?.children || []).slice(0, 10)
          : Array.from(anggotaCardsGrid?.children || []).slice(0, 12);
      items.forEach((el, idx) => {
        motionAnimate(
          el,
          { opacity: [0, 1], y: [12, 0] },
          { type: "spring", stiffness: 320, damping: 28, delay: idx * 0.025 }
        );
      });
    }
  };

  // ============================================
  // 4. Filter, Export CSV & Shortcut Handlers
  // ============================================
  if (anggotaSearch) anggotaSearch.addEventListener("input", () => renderAnggota(false));
  if (filterSabuk) filterSabuk.addEventListener("change", () => renderAnggota(true));
  if (filterKategori) filterKategori.addEventListener("change", () => renderAnggota(true));
  if (filterStatus) filterStatus.addEventListener("change", () => renderAnggota(true));

  document.querySelectorAll("[data-view-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      viewMode = btn.dataset.viewMode;
      document.querySelectorAll("[data-view-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderAnggota(true);
    });
  });

  const resetAllFilters = () => {
    if (anggotaSearch) anggotaSearch.value = "";
    if (filterSabuk) filterSabuk.value = "all";
    if (filterKategori) filterKategori.value = "all";
    if (filterStatus) filterStatus.value = "all";
    renderAnggota(true);
  };

  document.getElementById("clearFiltersBtn")?.addEventListener("click", resetAllFilters);

  const resetAllSiteData = async () => {
    await Promise.all([clearStateInIDB(), clearStateInFirestore()]);
    hasIdbData = false;
    hasFirestoreData = false;
    localStorage.removeItem(STORAGE_SABEUM_KEY);
    localStorage.removeItem(STORAGE_ANGGOTA_KEY);
    localStorage.removeItem(STORAGE_CONTENT_KEY);
    localStorage.removeItem(STORAGE_GALERI_KEY);
    localStorage.removeItem(STORAGE_ACCOUNTS_KEY);
    DOJANG_CONTENT = mergeDojangContent(null);
    sabeumAccounts = JSON.parse(JSON.stringify(DEFAULT_SABEUM_ACCOUNTS));
    sabeumProfile = loadSabeumProfile(DEFAULT_SABEUM_PROFILE);
    anggotaList = sortAnggotaList(JSON.parse(JSON.stringify(DEFAULT_ANGGOTA)));
    galeriList = JSON.parse(JSON.stringify(DEFAULT_GALERI));
    applyLiveContentToDom();
    renderSabeumSpotlight();
    renderGaleri();
    setupGalleryHorizontalScroll();
    resetAllFilters();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  };

  if (resetDataBtn) {
    resetDataBtn.addEventListener("click", () => {
      if (!requireSabeum()) return;
      resetAllSiteData().then(() => {
        showToast("Seluruh data website dikembalikan ke pengaturan bawaan.");
      });
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", () => {
      if (!requireSabeum()) return;
      const rows = getFilteredAnggota();
      if (!rows.length) {
        showToast("Tidak ada data anggota untuk diekspor.");
        return;
      }
      const headerRow = ["No_Anggota", "Nama_Lengkap", "Sabuk", "Detail_Sabuk", "Kategori", "Kecamatan", "Tahun_Gabung", "Status"];
      const csvLines = [
        headerRow.join(","),
        ...rows.map((r) =>
          [r.id, r.nama, r.sabuk, r.detailSabuk, r.kategori, r.kecamatan, r.tahun, r.status]
            .map((v) => `"${String(v).replace(/"/g, '""')}"`)
            .join(",")
        )
      ];
      const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "data-anggota-samparaja-bima.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`${rows.length} data anggota berhasil diunduh (CSV).`);
    });
  }

  // Render Galeri Dokumentasi (didefinisikan sebelum syncAuthUI agar bebas TDZ)
  const galleryTrack = document.getElementById("galleryTrack");
  const galleryCounter = document.getElementById("galleryCounter");
  const galleryProgressFill = document.getElementById("galleryProgressFill");
  let galleryCtx = null;

  function renderGaleri() {
    if (!galleryTrack) return;
    const total = galeriList.length;
    if (galleryCounter) {
      galleryCounter.textContent = total ? `01 / ${String(total).padStart(2, "0")}` : "00 / 00";
    }
    if (galleryProgressFill) {
      galleryProgressFill.style.transform = `scaleX(${total ? (1 / total).toFixed(3) : 1})`;
    }

    if (!total) {
      galleryTrack.innerHTML = `
        <article class="gallery-card gal-grad-1">
          <div class="gallery-card-shell" style="justify-content:center;align-items:center;padding:36px;text-align:center;min-height:320px;">
            <h3 class="gallery-card-title">Belum Ada Foto Dokumentasi</h3>
            <p class="gallery-card-desc">Gunakan tombol + Upload Foto (Mode Sabeum) untuk menambahkan dokumentasi dojang.</p>
          </div>
        </article>`;
      return;
    }

    galleryTrack.innerHTML = galeriList
      .map(
        (g, idx) => `
        <article class="gallery-card gal-grad-${(idx % 5) + 1}" role="button" tabindex="0" data-gallery-idx="${idx}">
          <div class="gallery-card-shell">
            <div class="gallery-card-media">
              <img
                src="${escapeHtml(g.foto)}"
                alt="${escapeHtml(g.judul)} — Dojang SAMPARAJA"
                class="gallery-card-img"
                onerror="this.src='assets/hero-samparaja-3d.png'"
              />
              <div class="gallery-card-topmeta">
                <span class="gallery-card-num">${String(idx + 1).padStart(2, "0")}</span>
                <span class="gallery-card-tag">${escapeHtml(g.kategori)}</span>
              </div>
              <div class="gallery-card-admin sabeum-only">
                <button type="button" class="gallery-admin-btn" data-edit-galeri="${idx}">Edit</button>
                <button type="button" class="gallery-admin-btn is-danger" data-del-galeri="${idx}">Hapus</button>
              </div>
            </div>
            <div class="gallery-card-body">
              <span class="gallery-card-meta">${escapeHtml(g.tanggal)}</span>
              <h3 class="gallery-card-title">${escapeHtml(g.judul)}</h3>
              <p class="gallery-card-desc">${escapeHtml(g.deskripsi)}</p>
            </div>
          </div>
        </article>`
      )
      .join("");
  }

  function setupGalleryHorizontalScroll() {
    if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion) return;
    const pinWrap = document.getElementById("galleryPinWrap");
    if (!pinWrap || !galleryTrack) return;

    if (galleryCtx) {
      galleryCtx.revert();
      galleryCtx = null;
    }

    const cards = Array.from(galleryTrack.querySelectorAll(".gallery-card[data-gallery-idx]"));
    if (!cards.length) return;

    galleryCtx = window.gsap.context(() => {
      const getMetrics = () => {
        const vw = window.innerWidth;
        const centers = cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
        const startX = vw / 2 - centers[0];
        const endX = vw / 2 - centers[cards.length - 1];
        const travel = Math.max(0, startX - endX);
        const step = cards.length > 1 ? Math.max(220, centers[1] - centers[0]) : 360;
        return { vw, centers, startX, endX, travel, step };
      };

      const applyGalleryArc = (currentX, progressVal = 0) => {
        const { vw, centers, step } = getMetrics();
        const centerX = vw / 2;
        const total = cards.length;
        let closestIdx = 0;
        let closestDist = Infinity;

        cards.forEach((card, i) => {
          const cardScreenCenter = currentX + centers[i];
          const dist = cardScreenCenter - centerX;
          const absDist = Math.abs(dist);
          if (absDist < closestDist) {
            closestDist = absDist;
            closestIdx = i;
          }

          const norm = Math.max(-1.6, Math.min(1.6, dist / step));
          const rotateDeg = Math.max(-12, Math.min(12, norm * 10));
          const arcY = Math.min(36, norm * norm * 24);
          const scale = 1 - Math.min(0.09, Math.abs(norm) * 0.055);
          const opacity = 1 - Math.min(0.22, Math.abs(norm) * 0.12);

          card.style.transform = `translate3d(0, ${arcY.toFixed(2)}px, 0) rotate(${rotateDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          card.style.opacity = opacity.toFixed(3);
          card.style.zIndex = String(Math.round(30 - Math.abs(norm) * 10));

          const img = card.querySelector(".gallery-card-img");
          if (img) {
            const imgShift = Math.max(-6, Math.min(6, -norm * 4.5));
            img.style.transform = `translate3d(${imgShift.toFixed(2)}%, 0, 0)`;
          }
        });

        cards.forEach((c, i) => c.classList.toggle("is-center", i === closestIdx));

        if (galleryCounter) {
          galleryCounter.textContent = `${String(closestIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
        }
        if (galleryProgressFill) {
          const scale = 1 / total + progressVal * (1 - 1 / total);
          galleryProgressFill.style.transform = `scaleX(${Math.min(1, Math.max(1 / total, scale)).toFixed(3)})`;
        }
      };

      const initM = getMetrics();
      window.gsap.set(galleryTrack, { x: initM.startX });
      applyGalleryArc(initM.startX, 0);

      if (cards.length < 2 || initM.travel <= 10) return;

      const tween = window.gsap.fromTo(
        galleryTrack,
        { x: () => getMetrics().startX },
        {
          x: () => getMetrics().endX,
          ease: "none",
          scrollTrigger: {
            trigger: pinWrap,
            start: "top top",
            end: () => "+=" + Math.max(460, getMetrics().travel * 1.05),
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const curX = Number(window.gsap.getProperty(galleryTrack, "x")) || 0;
              applyGalleryArc(curX, self.progress);
            },
            onRefresh: (self) => {
              const m = getMetrics();
              const curX = m.startX + (m.endX - m.startX) * self.progress;
              window.gsap.set(galleryTrack, { x: curX });
              applyGalleryArc(curX, self.progress);
            }
          }
        }
      );

      return () => tween.kill();
    }, pinWrap);
  }

  // Initial render before GSAP scans DOM
  const syncAuthUI = (animateBar = false) => {
    const session = getSabeumSession();
    const loggedIn = Boolean(session);
    document.body.classList.toggle("is-sabeum-auth", loggedIn);

    const authBtn = document.getElementById("sabeumAuthBtn");
    const mobileAuthBtn = document.getElementById("mobileSabeumAuthBtn");
    const adminLabel = document.getElementById("activeSabeumLabel");
    const adminBar = document.getElementById("sabeumAdminBar");

    if (authBtn) {
      authBtn.textContent = loggedIn ? "Panel Sabeum ✓" : "Login Sabeum";
      authBtn.classList.toggle("is-logged-in", loggedIn);
      authBtn.dataset.openModal = loggedIn ? "cms-hero" : "login-sabeum";
    }
    if (mobileAuthBtn) {
      mobileAuthBtn.textContent = loggedIn ? "Mode Sabeum (Keluar)" : "Login Sabeum";
      mobileAuthBtn.dataset.openModal = loggedIn ? "logout-sabeum" : "login-sabeum";
    }
    if (adminLabel && session) {
      adminLabel.textContent = `${session.nama} (${session.peran})`;
    }
    if (loggedIn && animateBar && adminBar && motionAnimate && !prefersReducedMotion) {
      motionAnimate(
        adminBar,
        { opacity: [0, 1], y: [24, 0] },
        { type: "spring", stiffness: 360, damping: 26 }
      );
    }

    renderSabeumSpotlight();
    renderAnggota(false);
    renderGaleri();
    setupGalleryHorizontalScroll();
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  };

  document.getElementById("sabeumLogoutBtn")?.addEventListener("click", () => {
    logoutSabeum();
  });

  function logoutSabeum() {
    sessionStorage.removeItem(STORAGE_AUTH_KEY);
    syncAuthUI(false);
    showToast("Keluar dari Mode Sabeum. Tampilan publik kembali hanya-baca.");
  }

  function requireSabeum() {
    if (isSabeumLoggedIn()) return true;
    showToast("Khusus Sabeum. Silakan login terlebih dahulu.");
    openSabeumLoginModal();
    return false;
  }

  syncAuthUI(false);

  const applyHydratedSnapshot = (snapshot, { fromCloud = false } = {}) => {
    if (!snapshot || typeof snapshot !== "object") return;
    if (fromCloud) hasFirestoreData = true;
    else hasIdbData = true;
    if (snapshot.content) DOJANG_CONTENT = mergeDojangContent(snapshot.content);
    if (snapshot.sabeum) sabeumProfile = loadSabeumProfile(snapshot.sabeum);
    if (Array.isArray(snapshot.anggota)) anggotaList = sortAnggotaList(snapshot.anggota);
    if (Array.isArray(snapshot.galeri)) galeriList = snapshot.galeri;
    if (Array.isArray(snapshot.accounts) && snapshot.accounts.length) {
      sabeumAccounts = normalizeSabeumAccounts(snapshot.accounts);
    }
    if (fromCloud) {
      persistLocalOnly({
        version: snapshot.version || 2,
        updatedAt: snapshot.updatedAt || new Date().toISOString(),
        content: DOJANG_CONTENT,
        sabeum: sabeumProfile,
        anggota: anggotaList,
        galeri: galeriList,
        accounts: sabeumAccounts
      });
    }
    applyLiveContentToDom();
    renderSabeumSpotlight();
    renderAnggota(false);
    renderGaleri();
    setupGalleryHorizontalScroll();
    updateResetButtonVisibility();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  };

  loadStateFromIDB()
    .then((localSnapshot) => {
      if (localSnapshot && typeof localSnapshot === "object") {
        applyHydratedSnapshot(localSnapshot, { fromCloud: false });
      }
      return loadStateFromFirestore();
    })
    .then((cloudSnapshot) => {
      if (cloudSnapshot && typeof cloudSnapshot === "object") {
        applyHydratedSnapshot(cloudSnapshot, { fromCloud: true });
      }
    });

  // ============================================
  // 4B. Scroll-Driven Arc Carousel (Identitas & Standar)
  // ============================================
  let scheduleArcUpdate = null;

  function setupIdentityArcCarousel() {
    const section = document.getElementById("tentang");
    const track = document.getElementById("arcTrack");
    const dotsWrap = document.getElementById("arcDots");
    if (!section || !track) return;

    const cards = Array.from(track.querySelectorAll(".arc-card"));
    if (!cards.length) return;

    if (dotsWrap) {
      dotsWrap.innerHTML = cards
        .map(
          (_, i) =>
            `<button type="button" class="arc-dot ${i === 0 ? "is-active" : ""}" data-arc-dot="${i}" aria-label="Kartu ${i + 1}"></button>`
        )
        .join("");
    }
    const dotBtns = dotsWrap ? Array.from(dotsWrap.querySelectorAll(".arc-dot")) : [];

    let vw = window.innerWidth;
    let cardCenters = [];
    let startX = 0;
    let endX = 0;
    let step = 388;
    let scrollable = 1;
    let currentProgress = 0;
    let targetProgress = 0;
    let rafId = null;

    const measure = () => {
      vw = window.innerWidth;
      cardCenters = cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
      if (!cardCenters.length) return;
      startX = vw / 2 - cardCenters[0];
      endX = vw / 2 - cardCenters[cardCenters.length - 1];
      step = cards.length > 1 ? Math.max(220, cardCenters[1] - cardCenters[0]) : 360;
      scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    };

    const computeTargetProgress = () => {
      const rect = section.getBoundingClientRect();
      return Math.min(1, Math.max(0, -rect.top / scrollable));
    };

    const applyArcTransforms = (progress) => {
      if (!cardCenters.length) return;
      const trackX = startX + (endX - startX) * progress;
      track.style.transform = `translate3d(${trackX.toFixed(2)}px, 0, 0)`;

      const centerX = vw / 2;
      let closestIdx = 0;
      let closestDist = Infinity;

      cards.forEach((card, i) => {
        const cardScreenCenter = trackX + cardCenters[i];
        const dist = cardScreenCenter - centerX;
        const absDist = Math.abs(dist);
        if (absDist < closestDist) {
          closestDist = absDist;
          closestIdx = i;
        }

        const norm = Math.max(-1.6, Math.min(1.6, dist / step));
        const rotateDeg = Math.max(-12, Math.min(12, norm * 10));
        const arcY = Math.min(36, norm * norm * 24);
        const scale = 1 - Math.min(0.09, Math.abs(norm) * 0.055);
        const opacity = 1 - Math.min(0.26, Math.abs(norm) * 0.14);

        card.style.transform = `translate3d(0, ${arcY.toFixed(2)}px, 0) rotate(${rotateDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(30 - Math.abs(norm) * 10));
      });

      cards.forEach((c, i) => c.classList.toggle("is-center", i === closestIdx));
      dotBtns.forEach((d, i) => d.classList.toggle("is-active", i === closestIdx));
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (prefersReducedMotion || Math.abs(diff) < 0.0005) {
        currentProgress = targetProgress;
        applyArcTransforms(currentProgress);
        rafId = null;
        return;
      }
      currentProgress += diff * 0.16;
      applyArcTransforms(currentProgress);
      rafId = requestAnimationFrame(tick);
    };

    scheduleArcUpdate = () => {
      targetProgress = computeTargetProgress();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    dotBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        measure();
        const span = Math.max(1, cardCenters[cards.length - 1] - cardCenters[0]);
        const pTarget = cards.length > 1 ? (cardCenters[idx] - cardCenters[0]) / span : 0;
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        const destY = sectionTop + pTarget * scrollable;
        if (lenis) lenis.scrollTo(destY);
        else window.scrollTo({ top: destY, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    });

    measure();
    targetProgress = computeTargetProgress();
    currentProgress = targetProgress;
    applyArcTransforms(currentProgress);

    window.addEventListener("scroll", scheduleArcUpdate, { passive: true });
    window.addEventListener("resize", () => {
      measure();
      targetProgress = computeTargetProgress();
      currentProgress = targetProgress;
      applyArcTransforms(currentProgress);
    });
    window.addEventListener("load", () => {
      measure();
      targetProgress = computeTargetProgress();
      currentProgress = targetProgress;
      applyArcTransforms(currentProgress);
    });
  }

  setupIdentityArcCarousel();

  // ============================================
  // 5. Motion Spring Hover Micro-interactions
  // ============================================
  attachMotionCardHover(document.querySelectorAll(".program-card, .schedule-card"));

  // ============================================
  // 6. GSAP + ScrollTrigger (Word Reveal & Stagger)
  // ============================================
  function splitWords(el) {
    if (el.dataset.wordsSplit) return Array.from(el.querySelectorAll(".word-inner"));
    el.dataset.wordsSplit = "1";

    const nodes = Array.from(el.childNodes);
    const frag = document.createDocumentFragment();

    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const tokens = node.textContent.split(/(\s+)/);
        tokens.forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) {
            frag.appendChild(document.createTextNode(" "));
          } else {
            const mask = document.createElement("span");
            mask.className = "word-mask";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.textContent = tok;
            mask.appendChild(inner);
            frag.appendChild(mask);
          }
        });
      } else if (node.nodeName === "BR") {
        frag.appendChild(document.createElement("br"));
      } else {
        frag.appendChild(node.cloneNode(true));
      }
    });

    el.innerHTML = "";
    el.appendChild(frag);
    return Array.from(el.querySelectorAll(".word-inner"));
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (gsap && !prefersReducedMotion) {
    const heroWordTargets = Array.from(document.querySelectorAll('[data-split-words="hero"]'));
    const allHeroWords = heroWordTargets.flatMap((el) => splitWords(el));
    if (allHeroWords.length) {
      gsap.fromTo(
        allHeroWords,
        { yPercent: 115, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.055, ease: "power4.out", delay: 0.1 }
      );
    }

    const heroCtaBlock = document.getElementById("heroCtaBlock");
    if (heroCtaBlock) {
      gsap.fromTo(
        heroCtaBlock,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", delay: 0.38 }
      );
    }

    if (ScrollTrigger) {
      document.querySelectorAll('[data-split-words]:not([data-split-words="hero"])').forEach((titleEl) => {
        const words = splitWords(titleEl);
        if (!words.length) return;
        gsap.fromTo(
          words,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.045,
            ease: "power4.out",
            scrollTrigger: { trigger: titleEl, start: "top 88%", once: true }
          }
        );
      });

      document.querySelectorAll("[data-stagger-group]").forEach((group) => {
        const items = Array.from(group.children);
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.085,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: group, start: "top 86%", once: true }
          }
        );
      });

      if (anggotaTableBody) {
        const rows = Array.from(anggotaTableBody.children);
        if (rows.length) {
          gsap.fromTo(
            rows,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.035,
              ease: "power2.out",
              scrollTrigger: { trigger: anggotaTableBody, start: "top 88%", once: true }
            }
          );
        }
      }

      // Multi-Layer Hero Scroll Parallax (Desktop only agar Hero mobile tetap kokoh di bawah)
      gsap.matchMedia().add("(min-width: 769px)", () => {
        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 0.6
          }
        });

        const heroArtwork = document.querySelector(".hero-artwork");
        if (heroArtwork) {
          heroTl.to(heroArtwork, { yPercent: 16, scale: 1.09, ease: "none" }, 0);
        }
        const heroKickerEl = document.querySelector(".hero-kicker");
        if (heroKickerEl) {
          heroTl.to(heroKickerEl, { y: -85, opacity: 0.15, ease: "none" }, 0);
        }
        const heroTitleEl = document.querySelector(".hero-title");
        if (heroTitleEl) {
          heroTl.to(heroTitleEl, { y: -52, opacity: 0.25, ease: "none" }, 0);
        }
        if (heroCtaBlock) {
          heroTl.to(heroCtaBlock, { y: -34, opacity: 0.3, ease: "none" }, 0);
        }
      });

      // Section Ambient Orbs Parallax
      document.querySelectorAll("[data-parallax-orb]").forEach((orb) => {
        const speed = Number(orb.dataset.parallaxOrb || 24);
        gsap.fromTo(
          orb,
          { yPercent: -speed },
          {
            yPercent: speed,
            ease: "none",
            scrollTrigger: {
              trigger: orb.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2
            }
          }
        );
      });

      // Desktop Element Depth Parallax (Schedule Wrap, Stats & CTA Strip)
      const mm = gsap.matchMedia();
      mm.add("(min-width: 769px)", () => {
        const scheduleWrap = document.querySelector(".schedule-wrap");
        if (scheduleWrap) {
          gsap.fromTo(
            scheduleWrap,
            { y: 24 },
            {
              y: -18,
              ease: "none",
              scrollTrigger: {
                trigger: scheduleWrap,
                start: "top bottom",
                end: "bottom top",
                scrub: 1
              }
            }
          );
        }

        const ctaStripInner = document.querySelector(".cta-strip-inner");
        if (ctaStripInner) {
          gsap.fromTo(
            ctaStripInner,
            { y: 22 },
            {
              y: -16,
              ease: "none",
              scrollTrigger: {
                trigger: ".cta-strip",
                start: "top bottom",
                end: "bottom top",
                scrub: 1
              }
            }
          );
        }

        const sabeumPhotoImg = document.querySelector(".sabeum-photo-img");
        if (sabeumPhotoImg) {
          gsap.fromTo(
            sabeumPhotoImg,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: "none",
              scrollTrigger: {
                trigger: ".sabeum-spotlight",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.9
              }
            }
          );
        }

        const sabeumPhotoCaption = document.querySelector(".sabeum-photo-caption");
        if (sabeumPhotoCaption) {
          gsap.fromTo(
            sabeumPhotoCaption,
            { y: 14 },
            {
              y: -14,
              ease: "none",
              scrollTrigger: {
                trigger: ".sabeum-spotlight",
                start: "top bottom",
                end: "bottom top",
                scrub: 1.1
              }
            }
          );
        }
      });

      window.addEventListener("load", () => {
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });

      document.querySelectorAll(".count-num").forEach((el) => {
        const targetVal = Number(el.dataset.target || 0);
        const startVal = targetVal > 1000 ? targetVal - 25 : 0;
        const counter = { val: startVal };
        gsap.to(counter, {
          val: targetVal,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(counter.val));
          }
        });
      });
    }
  }

  // Subtle Hero Mouse Parallax (desktop)
  const heroParallax = document.getElementById("heroParallax");
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
  if (heroParallax && !prefersReducedMotion && !isTouchDevice) {
    let rafId = null;
    let tx = 0;
    let ty = 0;
    window.addEventListener("mousemove", (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * -14;
      ty = (e.clientY / window.innerHeight - 0.5) * -10;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          heroParallax.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(1.015)`;
          rafId = null;
        });
      }
    });
  }

  // ============================================
  // 7. Unified Modal System (CRUD + Info Modals)
  // ============================================
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalDialog = document.getElementById("modalDialog");
  const modalBody = document.getElementById("modalBody");
  const modalCloseBtn = document.getElementById("modalCloseBtn");

  let modalCloseTimer = null;

  const openModalWithHtml = (html, { wide = false, xl = false } = {}) => {
    closeAllDropdowns();
    closeMobileDrawer();
    if (modalCloseTimer) {
      clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }
    const alreadyOpen = !modalBackdrop.hidden && modalBackdrop.classList.contains("is-visible");
    modalDialog.classList.toggle("is-wide", wide && !xl);
    modalDialog.classList.toggle("is-xl", xl);
    modalDialog.style.opacity = "";
    modalDialog.style.transform = "";
    modalBody.innerHTML = html;
    modalDialog.scrollTop = 0;

    if (!alreadyOpen) {
      modalBackdrop.classList.remove("is-visible");
      modalBackdrop.hidden = false;
      document.documentElement.classList.add("is-modal-open");
      document.body.classList.add("is-modal-open");
      if (lenis) lenis.stop();
      if (prefersReducedMotion) {
        modalBackdrop.classList.add("is-visible");
      } else {
        void modalBackdrop.offsetWidth;
        requestAnimationFrame(() => {
          modalBackdrop.classList.add("is-visible");
        });
      }
    }
  };

  const closeModal = () => {
    if (modalBackdrop.hidden || modalCloseTimer) return;
    modalBackdrop.classList.remove("is-visible");
    const finishClose = () => {
      modalBackdrop.hidden = true;
      modalDialog.classList.remove("is-wide", "is-xl");
      document.documentElement.classList.remove("is-modal-open");
      document.body.classList.remove("is-modal-open");
      if (lenis) lenis.start();
      modalCloseTimer = null;
    };
    if (prefersReducedMotion) {
      finishClose();
    } else {
      modalCloseTimer = setTimeout(finishClose, 300);
    }
  };

  modalCloseBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllDropdowns();
      if (!modalBackdrop.hidden) closeModal();
    }
  });

  // ---- Info Modals ----
  const openInfoModal = (type) => {
    if (type === "info-profil" || type === "info-pbti") {
      const p = DOJANG_CONTENT.profil;
      const canEdit = isSabeumLoggedIn();
      openModalWithHtml(`
        <h3 class="modal-title" id="modalTitle">${escapeHtml(p.namaResmi)}</h3>
        <p class="modal-subtitle">${escapeHtml(p.kabupaten)} · Berdiri sejak ${escapeHtml(p.berdiri)}</p>
        <div class="info-grid-2">
          <div class="info-box"><span>No. Registrasi</span><strong>${escapeHtml(p.noRegistrasi)}</strong></div>
          <div class="info-box"><span>Afiliasi Resmi</span><strong>${escapeHtml(p.indukOrganisasi || "Pengkab PBTI Kab. Bima")}</strong></div>
        </div>
        <p class="modal-subtitle" style="color:var(--ink-secondary);">${escapeHtml(p.ringkasan)}</p>
        <ul class="info-list">
          <li><strong>Visi Pembinaan</strong>${escapeHtml(p.visi)}</li>
          <li><strong>Misi Utama</strong>${(p.misi || []).map((m) => `• ${escapeHtml(m)}`).join("<br />")}</li>
        </ul>
        <div class="modal-actions-row">
          <button type="button" class="btn-outline" data-open-modal="info-lokasi">Lihat Lokasi</button>
          <button type="button" class="btn-primary" data-open-modal="daftar">Daftar Latihan</button>
          ${canEdit ? `<button type="button" class="btn-outline" data-open-modal="cms-identitas">Edit Profil</button>` : ""}
        </div>
      `);
      return;
    }

    if (type === "info-prestasi") {
      const countMedals = (peraih = []) => ({
        emas: peraih.filter((p) => p.medali === "Emas").length,
        perak: peraih.filter((p) => p.medali === "Perak").length,
        perunggu: peraih.filter((p) => p.medali === "Perunggu").length
      });

      const renderPrestasiOverview = () => {
        const events = DOJANG_CONTENT.prestasi || [];
        const grandTotals = events.reduce(
          (acc, ev) => {
            const c = countMedals(ev.peraih);
            acc.emas += c.emas;
            acc.perak += c.perak;
            acc.perunggu += c.perunggu;
            return acc;
          },
          { emas: 0, perak: 0, perunggu: 0 }
        );

        const eventCardsHtml = events
          .map((ev) => {
            const c = countMedals(ev.peraih);
            return `
              <button type="button" class="prestasi-event-card" data-prestasi-event="${escapeHtml(ev.id)}">
                <div class="prestasi-event-info">
                  <h4 class="prestasi-event-title">${escapeHtml(ev.ajang)} (${escapeHtml(ev.tahun)})</h4>
                  <div class="prestasi-event-meta">${escapeHtml(ev.lokasi)} · ${escapeHtml(ev.catatan)}</div>
                </div>
                <div class="prestasi-medal-row">
                  <span class="medal-pill medal-Emas"><span class="medal-dot"></span>${c.emas} Emas</span>
                  <span class="medal-pill medal-Perak"><span class="medal-dot"></span>${c.perak} Perak</span>
                  <span class="medal-pill medal-Perunggu"><span class="medal-dot"></span>${c.perunggu} Perunggu</span>
                </div>
              </button>`;
          })
          .join("");

        openModalWithHtml(
          `
          <h3 class="modal-title" id="modalTitle">Prestasi Dojang SAMPARAJA</h3>
          <p class="modal-subtitle">Pilih salah satu kejuaraan untuk melihat daftar atlet peraih medali.</p>
          <div class="medal-summary-bar">
            <div class="medal-summary-box" style="border-color:#FCD34D;background:#FFFBEB;">
              <strong style="color:#92400E;">${grandTotals.emas}</strong>
              <span>Medali Emas</span>
            </div>
            <div class="medal-summary-box" style="border-color:#CBD5E1;background:#F8FAFC;">
              <strong style="color:#334155;">${grandTotals.perak}</strong>
              <span>Medali Perak</span>
            </div>
            <div class="medal-summary-box" style="border-color:#FDBA74;background:#FFF7ED;">
              <strong style="color:#9A3412;">${grandTotals.perunggu}</strong>
              <span>Medali Perunggu</span>
            </div>
          </div>
          <div class="prestasi-event-list">${eventCardsHtml}</div>
          ${
            isSabeumLoggedIn()
              ? `<div class="modal-actions-row" style="margin-top:16px;">
                   <button type="button" class="btn-primary" id="addKejuaraanBtn">+ Tambah Kejuaraan</button>
                 </div>`
              : ""
          }
        `,
          { wide: true }
        );

        modalBody.querySelectorAll("[data-prestasi-event]").forEach((card) => {
          card.addEventListener("click", () => renderPrestasiDetail(card.dataset.prestasiEvent, "all"));
        });

        document.getElementById("addKejuaraanBtn")?.addEventListener("click", () => openEventFormModal(null));
      };

      const openEventFormModal = (existingEv = null) => {
        if (!requireSabeum()) return;
        const isEditEv = Boolean(existingEv);
        openModalWithHtml(
          `
          <button type="button" class="prestasi-back-btn" id="backFromEvForm">← Kembali</button>
          <h3 class="modal-title" id="modalTitle">${isEditEv ? "Edit Info Kejuaraan" : "Tambah Kejuaraan Baru"}</h3>
          <p class="modal-subtitle">${isEditEv ? "Perbarui nama kejuaraan, tahun, atau lokasi." : "Tambahkan event kejuaraan baru ke daftar prestasi SAMPARAJA."}</p>
          <form id="formKejuaraanCrud" class="modal-form">
            <div class="form-field">
              <label for="evAjang">Nama Kejuaraan</label>
              <input id="evAjang" type="text" required value="${escapeHtml(existingEv?.ajang || "")}" placeholder="Contoh: Kejurprov NTB Open" />
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="evTahun">Tahun</label>
                <input id="evTahun" type="text" required value="${escapeHtml(existingEv?.tahun || "2026")}" />
              </div>
              <div class="form-field">
                <label for="evLokasi">Lokasi</label>
                <input id="evLokasi" type="text" required value="${escapeHtml(existingEv?.lokasi || "")}" placeholder="Mataram, NTB" />
              </div>
            </div>
            <div class="form-field">
              <label for="evCatatan">Catatan / Predikat</label>
              <input id="evCatatan" type="text" value="${escapeHtml(existingEv?.catatan || "")}" placeholder="Kontingen Dojang SAMPARAJA" />
            </div>
            <button type="submit" class="btn-primary full-width">Simpan Kejuaraan</button>
          </form>
        `,
          { wide: true }
        );

        document.getElementById("backFromEvForm")?.addEventListener("click", () => {
          if (isEditEv) renderPrestasiDetail(existingEv.id, "all");
          else renderPrestasiOverview();
        });

        document.getElementById("formKejuaraanCrud")?.addEventListener("submit", (e) => {
          e.preventDefault();
          if (isEditEv) {
            existingEv.ajang = document.getElementById("evAjang").value.trim();
            existingEv.tahun = document.getElementById("evTahun").value.trim();
            existingEv.lokasi = document.getElementById("evLokasi").value.trim();
            existingEv.catatan = document.getElementById("evCatatan").value.trim() || "Kontingen Dojang SAMPARAJA";
            saveDojangContent();
            applyLiveContentToDom();
            updateResetButtonVisibility();
            showToast(`Info kejuaraan ${existingEv.ajang} diperbarui.`);
            renderPrestasiDetail(existingEv.id, "all");
          } else {
            const newEv = {
              id: "PR-" + Date.now(),
              ajang: document.getElementById("evAjang").value.trim(),
              tahun: document.getElementById("evTahun").value.trim(),
              lokasi: document.getElementById("evLokasi").value.trim(),
              catatan: document.getElementById("evCatatan").value.trim() || "Kontingen Dojang SAMPARAJA",
              peraih: []
            };
            DOJANG_CONTENT.prestasi.unshift(newEv);
            saveDojangContent();
            applyLiveContentToDom();
            updateResetButtonVisibility();
            showToast(`Kejuaraan ${newEv.ajang} ditambahkan.`);
            renderPrestasiDetail(newEv.id, "all");
          }
        });
      };

      const openMedalistFormModal = (ev, origIdx = null) => {
        if (!requireSabeum()) return;
        const isEditMd = origIdx !== null && ev.peraih[origIdx];
        const existingMd = isEditMd ? ev.peraih[origIdx] : null;
        openModalWithHtml(
          `
          <button type="button" class="prestasi-back-btn" id="backToEvDetail">← Kembali ke ${escapeHtml(ev.ajang)}</button>
          <h3 class="modal-title" id="modalTitle">${isEditMd ? "Edit Atlet Peraih Medali" : "Tambah Atlet Peraih Medali"}</h3>
          <p class="modal-subtitle">${escapeHtml(ev.ajang)} (${escapeHtml(ev.tahun)})</p>
          <form id="formMedalistCrud" class="modal-form">
            <div class="form-field">
              <label for="mdAtlet">Nama Atlet</label>
              <input id="mdAtlet" type="text" required value="${escapeHtml(existingMd?.atlet || "")}" placeholder="Contoh: Fajar Maulana Saputra" />
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="mdKelas">Kelas / Nomor</label>
                <input id="mdKelas" type="text" required value="${escapeHtml(existingMd?.kelas || "")}" placeholder="Kadet Putra U-49 kg" />
              </div>
              <div class="form-field">
                <label for="mdMedali">Medali</label>
                <select id="mdMedali">
                  ${["Emas", "Perak", "Perunggu"]
                    .map((mOpt) => `<option value="${mOpt}" ${existingMd?.medali === mOpt ? "selected" : ""}>${mOpt}</option>`)
                    .join("")}
                </select>
              </div>
            </div>
            <button type="submit" class="btn-primary full-width">Simpan Peraih Medali</button>
          </form>
        `,
          { wide: true }
        );
        document.getElementById("backToEvDetail")?.addEventListener("click", () => renderPrestasiDetail(ev.id, "all"));
        document.getElementById("formMedalistCrud")?.addEventListener("submit", (e) => {
          e.preventDefault();
          const payload = {
            atlet: document.getElementById("mdAtlet").value.trim(),
            kelas: document.getElementById("mdKelas").value.trim(),
            medali: document.getElementById("mdMedali").value
          };
          if (isEditMd) {
            ev.peraih[origIdx] = payload;
            showToast(`Data medali ${payload.atlet} diperbarui.`);
          } else {
            ev.peraih.push(payload);
            showToast("Peraih medali ditambahkan.");
          }
          saveDojangContent();
          applyLiveContentToDom();
          updateResetButtonVisibility();
          renderPrestasiDetail(ev.id, "all");
        });
      };

      const renderPrestasiDetail = (eventId, medalFilter = "all") => {
        const ev = (DOJANG_CONTENT.prestasi || []).find((x) => x.id === eventId);
        if (!ev) {
          renderPrestasiOverview();
          return;
        }
        const canEdit = isSabeumLoggedIn();
        const c = countMedals(ev.peraih);
        const list = (ev.peraih || []).filter((p) => medalFilter === "all" || p.medali === medalFilter);

        const rowsHtml = list.length
          ? list
              .map((p) => {
                const origIdx = ev.peraih.indexOf(p);
                return `
                  <tr>
                    <td><strong>${escapeHtml(p.atlet)}</strong></td>
                    <td>${escapeHtml(p.kelas)}</td>
                    <td><span class="medal-pill medal-${escapeHtml(p.medali)}"><span class="medal-dot"></span>${escapeHtml(p.medali)}</span></td>
                    ${
                      canEdit
                        ? `<td style="white-space:nowrap;">
                             <button type="button" class="btn-mini" data-edit-medalist="${origIdx}">Edit</button>
                             <button type="button" class="btn-mini" data-del-medalist="${origIdx}" style="color:#B91C1C;border-color:#FCA5A5;margin-left:4px;">Hapus</button>
                           </td>`
                        : ""
                    }
                  </tr>`;
              })
              .join("")
          : `<tr><td colspan="${canEdit ? 4 : 3}" style="text-align:center;color:var(--muted);padding:18px;">Belum ada atlet tercatat untuk kategori medali ini.</td></tr>`;

        openModalWithHtml(
          `
          <button type="button" class="prestasi-back-btn" id="backToEventsBtn">← Kembali ke Daftar Kejuaraan</button>
          <h3 class="modal-title" id="modalTitle">${escapeHtml(ev.ajang)} (${escapeHtml(ev.tahun)})</h3>
          <p class="modal-subtitle" style="margin-bottom:12px;">${escapeHtml(ev.lokasi)} · ${escapeHtml(ev.catatan)}</p>
          <div class="prestasi-medal-row" style="justify-content:flex-start;">
            <span class="medal-pill medal-Emas"><span class="medal-dot"></span>${c.emas} Emas</span>
            <span class="medal-pill medal-Perak"><span class="medal-dot"></span>${c.perak} Perak</span>
            <span class="medal-pill medal-Perunggu"><span class="medal-dot"></span>${c.perunggu} Perunggu</span>
          </div>
          <div class="prestasi-medal-filters">
            ${["all", "Emas", "Perak", "Perunggu"]
              .map(
                (f) =>
                  `<button type="button" class="filter-pill ${medalFilter === f ? "is-active" : ""}" data-medal-tab="${f}" style="padding:6px 14px;font-size:12.5px;">${
                    f === "all" ? `Semua (${ev.peraih.length})` : f
                  }</button>`
              )
              .join("")}
          </div>
          <table class="info-table" style="margin-bottom:${canEdit ? "16px" : "0"};">
            <thead>
              <tr>
                <th>Nama Atlet</th>
                <th>Kelas / Nomor</th>
                <th>Medali</th>
                ${canEdit ? "<th>Aksi</th>" : ""}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          ${
            canEdit
              ? `<div class="modal-actions-row">
                   <button type="button" class="btn-outline" id="editEvInfoBtn">Edit Info Kejuaraan</button>
                   <button type="button" class="btn-primary" id="addMedalistBtn">+ Tambah Atlet Peraih</button>
                 </div>
                 <div class="modal-actions-row" style="margin-top:10px;">
                   <button type="button" class="btn-outline" id="backToEventsBtn2">← Semua Kejuaraan</button>
                   <button type="button" class="btn-danger-outline" id="delEvBtn">Hapus Kejuaraan Ini</button>
                 </div>`
              : ""
          }
        `,
          { wide: true }
        );

        document.getElementById("backToEventsBtn")?.addEventListener("click", renderPrestasiOverview);
        document.getElementById("backToEventsBtn2")?.addEventListener("click", renderPrestasiOverview);

        modalBody.querySelectorAll("[data-medal-tab]").forEach((tab) => {
          tab.addEventListener("click", () => renderPrestasiDetail(ev.id, tab.dataset.medalTab));
        });

        if (canEdit) {
          document.getElementById("editEvInfoBtn")?.addEventListener("click", () => openEventFormModal(ev));
          document.getElementById("delEvBtn")?.addEventListener("click", () => {
            DOJANG_CONTENT.prestasi = DOJANG_CONTENT.prestasi.filter((x) => x.id !== ev.id);
            saveDojangContent();
            applyLiveContentToDom();
            updateResetButtonVisibility();
            showToast(`Kejuaraan ${ev.ajang} dihapus.`);
            renderPrestasiOverview();
          });

          modalBody.querySelectorAll("[data-edit-medalist]").forEach((edBtn) => {
            edBtn.addEventListener("click", () => openMedalistFormModal(ev, Number(edBtn.dataset.editMedalist)));
          });

          modalBody.querySelectorAll("[data-del-medalist]").forEach((delBtn) => {
            delBtn.addEventListener("click", () => {
              const idx = Number(delBtn.dataset.delMedalist);
              const removed = ev.peraih.splice(idx, 1)[0];
              saveDojangContent();
              applyLiveContentToDom();
              updateResetButtonVisibility();
              showToast(`Atlet ${removed?.atlet || ""} dihapus dari daftar medali.`);
              renderPrestasiDetail(ev.id, medalFilter);
            });
          });

          document.getElementById("addMedalistBtn")?.addEventListener("click", () => openMedalistFormModal(ev, null));
        }
      };

      renderPrestasiOverview();
      return;
    }

    if (type === "info-prinsip") {
      const canEdit = isSabeumLoggedIn();
      openModalWithHtml(`
        <h3 class="modal-title" id="modalTitle">Lima Prinsip Taekwondo</h3>
        <p class="modal-subtitle">Nilai dasar (Taekwondo Jeongsin) yang wajib dihayati setiap murid SAMPARAJA Kab. Bima.</p>
        <ul class="info-list">
          ${(DOJANG_CONTENT.prinsip || [])
            .map((p) => `<li><strong>${escapeHtml(p.korea)} — ${escapeHtml(p.arti)}</strong>${escapeHtml(p.ket)}</li>`)
            .join("")}
        </ul>
        <div class="modal-actions-row">
          <button type="button" class="btn-primary" data-open-modal="daftar">Daftar Latihan Sekarang</button>
          ${canEdit ? `<button type="button" class="btn-outline" data-open-modal="cms-identitas">Edit Prinsip</button>` : ""}
        </div>
      `);
      return;
    }

    if (type === "info-lokasi" || type === "info-jadwal") {
      const lok = DOJANG_CONTENT.lokasi;
      const canEdit = isSabeumLoggedIn();
      const jadwalRows = (DOJANG_CONTENT.jadwal || [])
        .map((j) => `<li><strong>${escapeHtml(j.hari)} (${escapeHtml(j.waktu)})</strong>${escapeHtml(j.deskripsi)}</li>`)
        .join("");
      openModalWithHtml(`
        <h3 class="modal-title" id="modalTitle">Lokasi &amp; Jadwal Latihan</h3>
        <p class="modal-subtitle">${escapeHtml(lok.tempat)}</p>
        <div class="info-grid-2">
          <div class="info-box"><span>Alamat Sekretariat</span><strong>${escapeHtml(lok.alamat)}</strong></div>
          <div class="info-box"><span>Jam Operasional</span><strong>${escapeHtml(lok.jamOperasional)}</strong></div>
        </div>
        <ul class="info-list">
          <li><strong>Patokan Lokasi</strong>${escapeHtml(lok.patokan)}</li>
          ${jadwalRows}
        </ul>
        <div class="modal-actions-row">
          <button type="button" class="btn-outline" id="copyAlamatBtn">Salin Alamat</button>
          <button type="button" class="btn-primary" data-open-modal="daftar">Daftar Sesi Coba</button>
          ${canEdit ? `<button type="button" class="btn-outline" data-open-modal="cms-identitas">Edit Lokasi</button>` : ""}
        </div>
      `);
      document.getElementById("copyAlamatBtn")?.addEventListener("click", () => {
        copyText(lok.alamat, "Alamat Dojang");
      });
      return;
    }

    if (type === "info-ukt") {
      const u = DOJANG_CONTENT.ukt;
      const canEdit = isSabeumLoggedIn();
      openModalWithHtml(`
        <h3 class="modal-title" id="modalTitle">Kurikulum Sabuk &amp; UKT</h3>
        <p class="modal-subtitle">Jadwal UKT terdekat: <strong>${escapeHtml(u.jadwalBerikutnya)}</strong></p>
        <ul class="info-list">
          ${(u.tingkatan || []).map((t) => `<li><strong>${escapeHtml(t.sabuk)}</strong>${escapeHtml(t.materi)}</li>`).join("")}
        </ul>
        <div class="modal-actions-row">
          <button type="button" class="btn-primary" data-open-modal="portal">Cek Tingkat Sabuk Anggota</button>
          ${canEdit ? `<button type="button" class="btn-outline" data-open-modal="cms-ukt">Edit Kurikulum</button>` : ""}
        </div>
      `);
      return;
    }

    if (type === "info-syarat") {
      const s = DOJANG_CONTENT.syarat;
      const canEdit = isSabeumLoggedIn();
      openModalWithHtml(`
        <h3 class="modal-title" id="modalTitle">Persyaratan &amp; Rincian Biaya</h3>
        <p class="modal-subtitle">Informasi pendaftaran murid baru Dojang Taekwondo SAMPARAJA Kabupaten Bima.</p>
        <ul class="info-list">
          <li><strong>Berkas Pendaftaran</strong>${(s.berkas || []).map((b) => `• ${escapeHtml(b)}`).join("<br />")}</li>
          ${(s.biayaPlaceholder || []).map((b) => `<li><strong>${escapeHtml(b.item)}</strong>${escapeHtml(b.nominal)}</li>`).join("")}
        </ul>
        <div class="modal-actions-row">
          <button type="button" class="btn-primary" data-open-modal="daftar">Isi Formulir Pendaftaran</button>
          ${canEdit ? `<button type="button" class="btn-outline" data-open-modal="cms-ukt">Edit Syarat &amp; Biaya</button>` : ""}
        </div>
      `);
      return;
    }

    if (type === "info-kontak") {
      const k = DOJANG_CONTENT.kontak;
      const lok = DOJANG_CONTENT.lokasi;
      const canEdit = isSabeumLoggedIn();
      openModalWithHtml(`
        <h3 class="modal-title" id="modalTitle">Kontak Dojang SAMPARAJA</h3>
        <p class="modal-subtitle">Hubungi admin sekretariat atau Sabeum untuk konsultasi kelas dan jadwal latihan di Kab. Bima.</p>
        <div class="info-grid-2">
          <div class="info-box"><span>WhatsApp Admin</span><strong>${escapeHtml(k.adminWa)}</strong></div>
          <div class="info-box"><span>WhatsApp Kepala Pelatih</span><strong>${escapeHtml(k.sabeumWa)}</strong></div>
          <div class="info-box"><span>Instagram</span><strong>${escapeHtml(k.instagram)}</strong></div>
          <div class="info-box"><span>Email</span><strong>${escapeHtml(k.email)}</strong></div>
        </div>
        <div class="info-box" style="margin-bottom:16px;"><span>Sekretariat</span><strong>${escapeHtml(lok.alamat)}</strong></div>
        <div class="modal-actions-row">
          <button type="button" class="btn-outline" id="copyWaBtn">Salin No. Admin</button>
          <button type="button" class="btn-primary" data-open-modal="daftar">Kirim Pesan / Daftar</button>
          ${canEdit ? `<button type="button" class="btn-outline" data-open-modal="cms-identitas">Edit Kontak</button>` : ""}
        </div>
      `);
      document.getElementById("copyWaBtn")?.addEventListener("click", () => {
        copyText(k.adminWa, "WhatsApp Admin");
      });
    }
  };

  // ---- Program Detail Modal ----
  const openProgramDetailModal = (key) => {
    const programs = DOJANG_CONTENT.programsList || [];
    const idx = programs.findIndex((x) => x.key === key);
    const p = idx >= 0 ? programs[idx] : null;
    if (!p) return;
    const canEdit = isSabeumLoggedIn();
    openModalWithHtml(`
      <h3 class="modal-title" id="modalTitle">${escapeHtml(p.judul)}</h3>
      <p class="modal-subtitle">${escapeHtml(p.jadwal)} · Pembina: ${escapeHtml(p.pelatih)}</p>
      <div class="info-box" style="margin-bottom:14px;"><span>Target Pembinaan</span><strong>${escapeHtml(p.target)}</strong></div>
      <ul class="info-list">
        ${(p.materi || []).map((m, i) => `<li><strong>Materi Fokus #${i + 1}</strong>${escapeHtml(m)}</li>`).join("")}
      </ul>
      <div class="modal-actions-row">
        <button type="button" class="btn-primary" data-open-modal="daftar" data-program="${escapeHtml(p.judul)}">Daftar ke Kelas Ini</button>
        ${canEdit ? `<button type="button" class="btn-outline" data-edit-program-idx="${idx}">Edit Program Ini</button>` : ""}
      </div>
    `);
  };

  // ---- Daftar Latihan Modal ----
  const openDaftarModal = (programName = "", sessionName = "") => {
    const programs = DOJANG_CONTENT.programsList || [];
    openModalWithHtml(`
      <h3 class="modal-title" id="modalTitle">Daftar Latihan SAMPARAJA</h3>
      <p class="modal-subtitle">${
        sessionName
          ? `Sesi dipilih: <strong>${escapeHtml(sessionName)}</strong>. Lengkapi data di bawah ini.`
          : "Isi formulir pendaftaran murid baru atau jadwal sesi coba gratis di Kab. Bima, NTB."
      }</p>
      <form id="formDaftar" class="modal-form">
        <div class="form-field">
          <label for="daftarNama">Nama Lengkap Calon Murid</label>
          <input id="daftarNama" type="text" required placeholder="Contoh: Muhammad Rayyan" />
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="daftarWa">No. WhatsApp Aktif</label>
            <input id="daftarWa" type="tel" required placeholder="0812-3456-7890" />
          </div>
          <div class="form-field">
            <label for="daftarKec">Kecamatan (Kab. Bima)</label>
            <select id="daftarKec">
              ${KECAMATAN_BIMA.map((c) => `<option value="${escapeHtml(c)}">Kec. ${escapeHtml(c)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-field">
          <label for="daftarProgram">Pilihan Program</label>
          <select id="daftarProgram">
            ${programs
              .map(
                (p) =>
                  `<option value="${escapeHtml(p.judul)}" ${
                    programName && (p.judul === programName || p.judul.includes(programName)) ? "selected" : ""
                  }>${escapeHtml(p.judul)} (${escapeHtml(p.tag)})</option>`
              )
              .join("")}
          </select>
        </div>
        <button type="submit" class="btn-primary full-width">Kirim Pendaftaran</button>
      </form>
    `);

    document.getElementById("formDaftar")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = document.getElementById("daftarNama").value.trim();
      const wa = document.getElementById("daftarWa").value.trim();
      const prog = document.getElementById("daftarProgram").value;
      const kec = document.getElementById("daftarKec").value;
      savePendaftaranToFirestore({
        nama,
        whatsapp: wa,
        kecamatan: kec,
        program: prog,
        sesi: sessionName || "",
        createdAt: new Date().toISOString()
      });
      showToast(`Pendaftaran ${nama} terkirim.`);
      modalBody.innerHTML = `
        <div class="modal-success">
          <div class="success-badge">✓</div>
          <h4>Pendaftaran Diterima!</h4>
          <p class="modal-subtitle">Terima kasih <strong>${escapeHtml(nama)}</strong> (Kec. ${escapeHtml(kec)}). Tim Sabeum Dojang SAMPARAJA akan menghubungi WhatsApp Anda untuk jadwal sesi perdana kelas <strong>${escapeHtml(prog)}</strong>.</p>
          <button type="button" class="btn-outline" id="doneModalBtn">Tutup</button>
        </div>
      `;
      document.getElementById("doneModalBtn")?.addEventListener("click", closeModal);
    });
  };

  // ---- Portal Anggota / Kartu Lookup ----
  const openPortalModal = () => {
    const sampleIds = anggotaList.slice(0, 3).map((m) => m.id);
    openModalWithHtml(`
      <h3 class="modal-title" id="modalTitle">Portal Kartu Anggota</h3>
      <p class="modal-subtitle">Masukkan atau klik contoh ID Anggota untuk melihat Kartu Digital SAMPARAJA.</p>
      <div class="quick-id-chips">
        ${sampleIds.map((id) => `<button type="button" class="quick-chip" data-quick-id="${escapeHtml(id)}">${escapeHtml(id)}</button>`).join("")}
      </div>
      <form id="formPortal" class="modal-form">
        <div class="form-field">
          <label for="portalIdInput">Nomor Induk Anggota</label>
          <input id="portalIdInput" type="text" required placeholder="SMP-2026-001" value="${escapeHtml(sampleIds[0] || "SMP-2026-001")}" />
        </div>
        <button type="submit" class="btn-primary full-width">Cari Kartu Anggota</button>
      </form>
      <div id="portalResult" style="margin-top:16px;"></div>
    `);

    const renderFound = (idVal) => {
      const m = anggotaList.find((x) => x.id.toLowerCase() === idVal.toLowerCase());
      const res = document.getElementById("portalResult");
      if (!res) return;
      if (!m) {
        res.innerHTML = `<p style="color:#DC2626;font-size:13.5px;margin:0;">Nomor anggota <strong>${escapeHtml(idVal)}</strong> tidak ditemukan.</p>`;
        return;
      }
      res.innerHTML = buildDigitalCardHtml(m);
    };

    renderFound(sampleIds[0] || "SMP-2026-001");

    modalBody.querySelectorAll("[data-quick-id]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const input = document.getElementById("portalIdInput");
        if (input) input.value = chip.dataset.quickId;
        renderFound(chip.dataset.quickId);
      });
    });

    document.getElementById("formPortal")?.addEventListener("submit", (e) => {
      e.preventDefault();
      renderFound(document.getElementById("portalIdInput").value.trim());
    });
  };

  // ---- Sabeum Login Modal ----
  function openSabeumLoginModal() {
    openModalWithHtml(`
      <h3 class="modal-title" id="modalTitle">Login Akun Sabeum</h3>
      <p class="modal-subtitle">Masuk sebagai Sabeum untuk mengelola foto, anggota, profil, program, jadwal, dan seluruh isi website.</p>
      <form id="formLoginSabeum" class="modal-form">
        <div class="form-field">
          <label for="loginUsername">Username Sabeum</label>
          <input id="loginUsername" type="text" required placeholder="Masukkan username" autocomplete="username" />
        </div>
        <div class="form-field">
          <label for="loginPassword">Kata Sandi</label>
          <input id="loginPassword" type="password" required placeholder="••••••••" autocomplete="current-password" />
        </div>
        <p class="login-error" id="loginErrorMsg" hidden></p>
        <button type="submit" class="btn-primary full-width">Masuk sebagai Sabeum</button>
      </form>
    `);

    document.getElementById("formLoginSabeum")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const uname = document.getElementById("loginUsername").value.trim().toLowerCase();
      const pass = document.getElementById("loginPassword").value;
      const errEl = document.getElementById("loginErrorMsg");

      const account = sabeumAccounts.find((a) => a.username.toLowerCase() === uname && a.password === pass);
      if (!account) {
        if (errEl) {
          errEl.textContent = "Username atau kata sandi Sabeum tidak sesuai.";
          errEl.hidden = false;
        }
        return;
      }

      sessionStorage.setItem(
        STORAGE_AUTH_KEY,
        JSON.stringify({ username: account.username, nama: account.nama, peran: account.peran })
      );
      closeModal();
      syncAuthUI(true);
      showToast(`Selamat datang, ${account.nama}. Mode Kelola Website aktif!`);
    });
  }

  // ---- Panel Kelola Website Lengkap (CMS Sabeum Only) ----
  function openCmsModal(initialTab = "hero", focusProgramIdx = null, focusJadwalIdx = null) {
    if (!requireSabeum()) return;
    let activeTab = initialTab;

    const tabs = [
      { id: "hero", label: "Beranda & Statistik" },
      { id: "identitas", label: "Profil, Lokasi & Kontak" },
      { id: "program", label: "Program & Jadwal" },
      { id: "ukt", label: "UKT, Syarat & Biaya" },
      { id: "prestasi", label: "Prestasi & Medali" },
      { id: "akun", label: "Akun & Backup" }
    ];

    const renderCms = () => {
      const tabBarHtml = `
        <div class="cms-tabs" role="tablist">
          ${tabs
            .map(
              (t) =>
                `<button type="button" class="cms-tab-btn ${activeTab === t.id ? "is-active" : ""}" data-cms-tab="${t.id}">${t.label}</button>`
            )
            .join("")}
        </div>
      `;

      let bodyHtml = "";
      if (activeTab === "hero") {
        const h = DOJANG_CONTENT.hero || DEFAULT_DOJANG_CONTENT.hero;
        const stats = DOJANG_CONTENT.stats || DEFAULT_DOJANG_CONTENT.stats;
        const c = DOJANG_CONTENT.cta || DEFAULT_DOJANG_CONTENT.cta;
        bodyHtml = `
          <form id="formCmsHero" class="modal-form">
            <div class="upload-preview-box">
              <img id="cmsHeroPreview" src="${escapeHtml(h.image)}" alt="Preview Hero" class="upload-preview-thumb" onerror="this.src='assets/hero-samparaja-3d.png'" />
              <div class="upload-preview-meta">
                <strong>Gambar Utama Beranda (Hero)</strong>
                <span>Upload gambar baru atau gunakan gambar 3D bawaan studio.</span>
                <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                  <input id="cmsHeroFile" type="file" accept="image/*" style="font-size:12px;" />
                  <button type="button" class="btn-mini" id="cmsHeroResetImg">Reset Gambar Bawaan</button>
                </div>
              </div>
            </div>
            <div class="form-field">
              <label for="cmsHeroImageUrl">Atau Path / URL Gambar Hero</label>
              <input id="cmsHeroImageUrl" type="text" value="${escapeHtml(h.image.startsWith("data:") ? "" : h.image)}" placeholder="assets/hero-samparaja-3d.png" />
            </div>
            <div class="form-field">
              <label for="cmsHeroKicker">Teks Kicker (kanan atas, Enter untuk baris baru)</label>
              <textarea id="cmsHeroKicker" rows="2" required>${escapeHtml(h.kicker)}</textarea>
            </div>
            <div class="form-field">
              <label for="cmsHeroTitle">Judul Utama Hero (kiri bawah, Enter untuk baris baru)</label>
              <textarea id="cmsHeroTitle" rows="3" required>${escapeHtml(h.title)}</textarea>
            </div>
            <div class="form-field">
              <label for="cmsHeroSubtitle">Subjudul Hero (kanan bawah)</label>
              <textarea id="cmsHeroSubtitle" rows="2" required>${escapeHtml(h.subtitle)}</textarea>
            </div>
            <div class="cms-section-divider">4 Statistik Utama</div>
            ${stats
              .map(
                (st, i) => `
                <div class="cms-item-card">
                  <div class="form-row-2">
                    <div class="form-field">
                      <label for="cmsStatVal${i}">Angka Statistik #${i + 1}</label>
                      <input id="cmsStatVal${i}" type="text" required value="${escapeHtml(st.value)}" />
                    </div>
                    <div class="form-field">
                      <label for="cmsStatSuf${i}">Akhiran (+, %, dll)</label>
                      <input id="cmsStatSuf${i}" type="text" value="${escapeHtml(st.suffix || "")}" />
                    </div>
                  </div>
                  <div class="form-field">
                    <label for="cmsStatLbl${i}">Keterangan Statistik #${i + 1}</label>
                    <input id="cmsStatLbl${i}" type="text" required value="${escapeHtml(st.label)}" />
                  </div>
                </div>`
              )
              .join("")}
            <div class="cms-section-divider">Ajakan Bergabung (CTA Bawah)</div>
            <div class="form-field">
              <label for="cmsCtaTitle">Judul CTA</label>
              <input id="cmsCtaTitle" type="text" required value="${escapeHtml(c.title)}" />
            </div>
            <div class="form-field">
              <label for="cmsCtaDesc">Subjudul CTA</label>
              <textarea id="cmsCtaDesc" rows="2" required>${escapeHtml(c.subtitle)}</textarea>
            </div>
            <button type="submit" class="btn-primary full-width">Simpan Beranda &amp; Statistik</button>
          </form>
        `;
      } else if (activeTab === "identitas") {
        const p = DOJANG_CONTENT.profil;
        const l = DOJANG_CONTENT.lokasi;
        const k = DOJANG_CONTENT.kontak;
        const prinsipList = DOJANG_CONTENT.prinsip || [];
        bodyHtml = `
          <form id="formCmsIdentitas" class="modal-form">
            <div class="cms-section-divider" style="margin-top:0;padding-top:0;border-top:0;">Profil &amp; Visi Dojang</div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="idNamaResmi">Nama Resmi Dojang</label>
                <input id="idNamaResmi" type="text" required value="${escapeHtml(p.namaResmi)}" />
              </div>
              <div class="form-field">
                <label for="idKabupaten">Kabupaten / Wilayah</label>
                <input id="idKabupaten" type="text" required value="${escapeHtml(p.kabupaten)}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="idBerdiri">Tahun Berdiri</label>
                <input id="idBerdiri" type="text" required value="${escapeHtml(p.berdiri)}" />
              </div>
              <div class="form-field">
                <label for="idNoReg">No. Registrasi PBTI</label>
                <input id="idNoReg" type="text" required value="${escapeHtml(p.noRegistrasi)}" />
              </div>
            </div>
            <div class="form-field">
              <label for="idRingkasan">Ringkasan Profil Dojang</label>
              <textarea id="idRingkasan" rows="3" required>${escapeHtml(p.ringkasan)}</textarea>
            </div>
            <div class="form-field">
              <label for="idVisi">Visi Pembinaan</label>
              <input id="idVisi" type="text" required value="${escapeHtml(p.visi)}" />
            </div>
            <div class="form-field">
              <label for="idMisi">Misi Utama (1 poin per baris)</label>
              <textarea id="idMisi" rows="3" required>${escapeHtml((p.misi || []).join("\n"))}</textarea>
            </div>

            <div class="cms-section-divider">Lokasi &amp; Kontak</div>
            <div class="form-field">
              <label for="idTempat">Nama Tempat Latihan</label>
              <input id="idTempat" type="text" required value="${escapeHtml(l.tempat)}" />
            </div>
            <div class="form-field">
              <label for="idAlamat">Alamat Lengkap</label>
              <input id="idAlamat" type="text" required value="${escapeHtml(l.alamat)}" />
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="idPatokan">Patokan Lokasi</label>
                <input id="idPatokan" type="text" required value="${escapeHtml(l.patokan)}" />
              </div>
              <div class="form-field">
                <label for="idJam">Jam Operasional</label>
                <input id="idJam" type="text" required value="${escapeHtml(l.jamOperasional)}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="idWaAdmin">WhatsApp Admin</label>
                <input id="idWaAdmin" type="text" required value="${escapeHtml(k.adminWa)}" />
              </div>
              <div class="form-field">
                <label for="idWaSabeum">WhatsApp Kepala Pelatih</label>
                <input id="idWaSabeum" type="text" required value="${escapeHtml(k.sabeumWa)}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="idIg">Instagram</label>
                <input id="idIg" type="text" required value="${escapeHtml(k.instagram)}" />
              </div>
              <div class="form-field">
                <label for="idEmail">Email</label>
                <input id="idEmail" type="email" required value="${escapeHtml(k.email)}" />
              </div>
            </div>

            <div class="cms-section-divider">Lima Prinsip Taekwondo</div>
            ${prinsipList
              .map(
                (pr, idx) => `
                <div class="cms-item-card">
                  <div class="form-row-2">
                    <div class="form-field">
                      <label>Istilah Korea #${idx + 1}</label>
                      <input class="cms-pr-korea" type="text" required value="${escapeHtml(pr.korea)}" />
                    </div>
                    <div class="form-field">
                      <label>Arti #${idx + 1}</label>
                      <input class="cms-pr-arti" type="text" required value="${escapeHtml(pr.arti)}" />
                    </div>
                  </div>
                  <div class="form-field">
                    <label>Penjelasan</label>
                    <input class="cms-pr-ket" type="text" required value="${escapeHtml(pr.ket)}" />
                  </div>
                </div>`
              )
              .join("")}
            <button type="submit" class="btn-primary full-width">Simpan Profil, Lokasi &amp; Kontak</button>
          </form>
        `;
      } else if (activeTab === "program") {
        const programs = DOJANG_CONTENT.programsList || [];
        const jadwal = DOJANG_CONTENT.jadwal || [];
        bodyHtml = `
          <form id="formCmsProgram" class="modal-form">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <strong style="font-size:14px;">Daftar Program Latihan</strong>
              <button type="button" class="btn-mini" id="cmsAddProgramBtn">+ Tambah Program</button>
            </div>
            ${programs
              .map(
                (pr, idx) => `
                <div class="cms-item-card ${focusProgramIdx === idx ? "is-focused" : ""}" id="cmsProgCard${idx}" style="${
                  focusProgramIdx === idx ? "border-color:var(--accent);background:#FFFFFF;" : ""
                }">
                  <div class="cms-item-head">
                    <strong>Program #${idx + 1}: ${escapeHtml(pr.judul)}</strong>
                    ${
                      programs.length > 1
                        ? `<button type="button" class="btn-mini" data-cms-del-prog="${idx}" style="color:#B91C1C;border-color:#FCA5A5;">Hapus</button>`
                        : ""
                    }
                  </div>
                  <div class="form-row-2">
                    <div class="form-field">
                      <label>Judul Kelas</label>
                      <input class="cms-pg-judul" type="text" required value="${escapeHtml(pr.judul)}" />
                    </div>
                    <div class="form-field">
                      <label>Badge / Label Usia</label>
                      <input class="cms-pg-tag" type="text" required value="${escapeHtml(pr.tag)}" />
                    </div>
                  </div>
                  <div class="form-row-2">
                    <div class="form-field">
                      <label>Tingkat Sabuk</label>
                      <input class="cms-pg-sabuk" type="text" required value="${escapeHtml(pr.sabuk)}" />
                    </div>
                    <div class="form-field">
                      <label>Kategori Filter</label>
                      <select class="cms-pg-key">
                        <option value="prakadet" ${pr.key === "prakadet" ? "selected" : ""}>Pra-Kadet</option>
                        <option value="kadet" ${pr.key === "kadet" ? "selected" : ""}>Kadet &amp; Junior</option>
                        <option value="kyorugi" ${pr.key === "kyorugi" ? "selected" : ""}>Prestasi Kyorugi</option>
                        <option value="poomsae" ${pr.key === "poomsae" ? "selected" : ""}>Poomsae</option>
                      </select>
                    </div>
                  </div>
                  <div class="form-row-2">
                    <div class="form-field">
                      <label>Jadwal Singkat</label>
                      <input class="cms-pg-jadwal" type="text" required value="${escapeHtml(pr.jadwal)}" />
                    </div>
                    <div class="form-field">
                      <label>Pembina</label>
                      <input class="cms-pg-pelatih" type="text" required value="${escapeHtml(pr.pelatih)}" />
                    </div>
                  </div>
                  <div class="form-field">
                    <label>Target Pembinaan</label>
                    <input class="cms-pg-target" type="text" required value="${escapeHtml(pr.target)}" />
                  </div>
                  <div class="form-field">
                    <label>Deskripsi Kartu</label>
                    <textarea class="cms-pg-desc" rows="2" required>${escapeHtml(pr.deskripsi)}</textarea>
                  </div>
                  <div class="form-field">
                    <label>Materi Fokus (1 poin per baris)</label>
                    <textarea class="cms-pg-materi" rows="3" required>${escapeHtml((pr.materi || []).join("\n"))}</textarea>
                  </div>
                </div>`
              )
              .join("")}

            <div class="cms-section-divider" style="display:flex;align-items:center;justify-content:space-between;">
              <span>Jadwal Sesi Latihan</span>
              <button type="button" class="btn-mini" id="cmsAddJadwalBtn" style="text-transform:none;letter-spacing:0;">+ Tambah Sesi</button>
            </div>
            ${jadwal
              .map(
                (jd, idx) => `
                <div class="cms-item-card" id="cmsJadwalCard${idx}" style="${
                  focusJadwalIdx === idx ? "border-color:var(--accent);background:#FFFFFF;" : ""
                }">
                  <div class="cms-item-head">
                    <strong>Sesi #${idx + 1}: ${escapeHtml(jd.hari)}</strong>
                    ${
                      jadwal.length > 1
                        ? `<button type="button" class="btn-mini" data-cms-del-jadwal="${idx}" style="color:#B91C1C;border-color:#FCA5A5;">Hapus</button>`
                        : ""
                    }
                  </div>
                  <div class="form-row-2">
                    <div class="form-field">
                      <label>Hari Latihan</label>
                      <input class="cms-jd-hari" type="text" required value="${escapeHtml(jd.hari)}" />
                    </div>
                    <div class="form-field">
                      <label>Jam Latihan</label>
                      <input class="cms-jd-waktu" type="text" required value="${escapeHtml(jd.waktu)}" />
                    </div>
                  </div>
                  <div class="form-field">
                    <label>Keterangan Sesi</label>
                    <input class="cms-jd-desc" type="text" required value="${escapeHtml(jd.deskripsi)}" />
                  </div>
                  <div class="form-field">
                    <label>Program Terkait (opsional)</label>
                    <input class="cms-jd-prog" type="text" value="${escapeHtml(jd.program || "")}" placeholder="Contoh: Prestasi Kyorugi" />
                  </div>
                </div>`
              )
              .join("")}
            <button type="submit" class="btn-primary full-width">Simpan Program &amp; Jadwal</button>
          </form>
        `;
      } else if (activeTab === "ukt") {
        const u = DOJANG_CONTENT.ukt;
        const s = DOJANG_CONTENT.syarat;
        bodyHtml = `
          <form id="formCmsUkt" class="modal-form">
            <div class="form-field">
              <label for="cmsUktJadwal">Jadwal UKT Terdekat</label>
              <input id="cmsUktJadwal" type="text" required value="${escapeHtml(u.jadwalBerikutnya)}" />
            </div>
            <div class="cms-section-divider" style="display:flex;align-items:center;justify-content:space-between;">
              <span>Kurikulum Tingkatan Sabuk</span>
              <button type="button" class="btn-mini" id="cmsAddUktBtn" style="text-transform:none;letter-spacing:0;">+ Tambah Sabuk</button>
            </div>
            ${(u.tingkatan || [])
              .map(
                (t, idx) => `
                <div class="cms-item-card">
                  <div class="cms-item-head">
                    <strong>Jenjang #${idx + 1}</strong>
                    ${
                      u.tingkatan.length > 1
                        ? `<button type="button" class="btn-mini" data-cms-del-ukt="${idx}" style="color:#B91C1C;border-color:#FCA5A5;">Hapus</button>`
                        : ""
                    }
                  </div>
                  <div class="form-field">
                    <label>Tingkat Sabuk</label>
                    <input class="cms-ukt-sabuk" type="text" required value="${escapeHtml(t.sabuk)}" />
                  </div>
                  <div class="form-field">
                    <label>Materi Ujian</label>
                    <input class="cms-ukt-materi" type="text" required value="${escapeHtml(t.materi)}" />
                  </div>
                </div>`
              )
              .join("")}
            <div class="cms-section-divider">Berkas &amp; Rincian Biaya Pendaftaran</div>
            <div class="form-field">
              <label for="cmsBerkasList">Berkas Pendaftaran (1 syarat per baris)</label>
              <textarea id="cmsBerkasList" rows="4" required>${escapeHtml((s.berkas || []).join("\n"))}</textarea>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <strong style="font-size:13.5px;">Daftar Rincian Biaya</strong>
              <button type="button" class="btn-mini" id="cmsAddBiayaBtn">+ Tambah Item Biaya</button>
            </div>
            ${(s.biayaPlaceholder || [])
              .map(
                (b, idx) => `
                <div class="cms-item-card">
                  <div class="cms-item-head">
                    <strong>Item Biaya #${idx + 1}</strong>
                    ${
                      s.biayaPlaceholder.length > 1
                        ? `<button type="button" class="btn-mini" data-cms-del-biaya="${idx}" style="color:#B91C1C;border-color:#FCA5A5;">Hapus</button>`
                        : ""
                    }
                  </div>
                  <div class="form-row-2">
                    <div class="form-field">
                      <label>Nama Item</label>
                      <input class="cms-biaya-item" type="text" required value="${escapeHtml(b.item)}" />
                    </div>
                    <div class="form-field">
                      <label>Nominal / Keterangan</label>
                      <input class="cms-biaya-nom" type="text" required value="${escapeHtml(b.nominal)}" />
                    </div>
                  </div>
                </div>`
              )
              .join("")}
            <button type="submit" class="btn-primary full-width">Simpan UKT, Syarat &amp; Biaya</button>
          </form>
        `;
      } else if (activeTab === "prestasi") {
        const events = DOJANG_CONTENT.prestasi || [];
        const totalGold = events.reduce((s, e) => s + (e.peraih || []).filter((p) => p.medali === "Emas").length, 0);
        const totalSilver = events.reduce((s, e) => s + (e.peraih || []).filter((p) => p.medali === "Perak").length, 0);
        const totalBronze = events.reduce((s, e) => s + (e.peraih || []).filter((p) => p.medali === "Perunggu").length, 0);
        bodyHtml = `
          <div class="medal-summary-bar">
            <div class="medal-summary-box" style="border-color:#FCD34D;background:#FFFBEB;">
              <strong style="color:#92400E;">${totalGold}</strong>
              <span>Medali Emas</span>
            </div>
            <div class="medal-summary-box" style="border-color:#CBD5E1;background:#F8FAFC;">
              <strong style="color:#334155;">${totalSilver}</strong>
              <span>Medali Perak</span>
            </div>
            <div class="medal-summary-box" style="border-color:#FDBA74;background:#FFF7ED;">
              <strong style="color:#9A3412;">${totalBronze}</strong>
              <span>Medali Perunggu</span>
            </div>
          </div>
          <p class="modal-subtitle">Tercatat <strong>${events.length}</strong> kejuaraan. Anda dapat menambah, mengedit, atau menghapus kejuaraan beserta daftar nama atlet peraih medali.</p>
          <button type="button" class="btn-primary full-width" id="cmsOpenPrestasiBtn">Buka Editor Prestasi &amp; Medali</button>
        `;
      } else if (activeTab === "akun") {
        const acc = sabeumAccounts[0] || DEFAULT_SABEUM_ACCOUNTS[0];
        bodyHtml = `
          <form id="formCmsAkun" class="modal-form">
            <div class="cms-section-divider" style="margin-top:0;padding-top:0;border-top:0;">Ubah Kredensial Login Sabeum</div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="cmsAccNama">Nama Sabeum (di Panel)</label>
                <input id="cmsAccNama" type="text" required value="${escapeHtml(acc.nama)}" />
              </div>
              <div class="form-field">
                <label for="cmsAccUser">Username Login Baru</label>
                <input id="cmsAccUser" type="text" required value="${escapeHtml(acc.username)}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-field">
                <label for="cmsAccOldPass">Kata Sandi Saat Ini (wajib)</label>
                <input id="cmsAccOldPass" type="password" required placeholder="Masukkan kata sandi lama" />
              </div>
              <div class="form-field">
                <label for="cmsAccNewPass">Kata Sandi Baru (kosongkan jika tetap)</label>
                <input id="cmsAccNewPass" type="password" placeholder="Minimal 6 karakter" />
              </div>
            </div>
            <button type="submit" class="btn-primary full-width">Simpan Perubahan Akun</button>
          </form>

          <div class="cms-section-divider" style="margin-top:20px;">Backup &amp; Pulihkan Seluruh Data Website</div>
          <p class="modal-subtitle" style="margin-bottom:12px;">Unduh file <code>.json</code> berisi seluruh foto galeri, foto Sabeum, data anggota, prestasi, dan konten website sebagai cadangan.</p>
          <div class="modal-actions-row">
            <button type="button" class="btn-outline" id="cmsDownloadBackupBtn">Download Backup (.json)</button>
            <label class="btn-outline" style="cursor:pointer;">
              <span>Pulihkan Backup (.json)</span>
              <input id="cmsRestoreInput" type="file" accept=".json,application/json" style="display:none;" />
            </label>
          </div>
          <div class="modal-actions-row" style="margin-top:12px;">
            <button type="button" class="btn-danger-outline" id="cmsResetAllBtn">Reset Semua ke Data Bawaan</button>
            <button type="button" class="btn-danger-outline" id="cmsLogoutBtn">Keluar Mode Sabeum</button>
          </div>
        `;
      }

      openModalWithHtml(
        `
        <h3 class="modal-title" id="modalTitle">Panel Kelola Website (Mode Sabeum)</h3>
        <p class="modal-subtitle">Edit konten, foto, program, jadwal, dan cadangan data langsung dari website tanpa menyentuh kode.</p>
        ${tabBarHtml}
        ${bodyHtml}
      `,
        { xl: true }
      );

      modalBody.querySelectorAll("[data-cms-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTab = btn.dataset.cmsTab;
          focusProgramIdx = null;
          focusJadwalIdx = null;
          renderCms();
        });
      });

      if (activeTab === "hero") {
        let heroImgData = DOJANG_CONTENT.hero.image;
        document.getElementById("cmsHeroFile")?.addEventListener("change", async (ev) => {
          const file = ev.target.files?.[0];
          if (!file) return;
          try {
            heroImgData = await compressImageFile(file, { maxW: 1440, maxH: 1000, quality: 0.82 });
            const prev = document.getElementById("cmsHeroPreview");
            if (prev) prev.src = heroImgData;
            showToast(`Gambar Hero "${file.name}" siap disimpan.`);
          } catch {
            showToast("Gagal memproses gambar.");
          }
        });
        document.getElementById("cmsHeroResetImg")?.addEventListener("click", () => {
          heroImgData = DEFAULT_DOJANG_CONTENT.hero.image;
          const prev = document.getElementById("cmsHeroPreview");
          const urlInput = document.getElementById("cmsHeroImageUrl");
          if (prev) prev.src = heroImgData;
          if (urlInput) urlInput.value = heroImgData;
          showToast("Gambar Hero dikembalikan ke ilustrasi bawaan.");
        });
        document.getElementById("formCmsHero")?.addEventListener("submit", (e) => {
          e.preventDefault();
          const urlVal = document.getElementById("cmsHeroImageUrl").value.trim();
          const finalImg = heroImgData !== DOJANG_CONTENT.hero.image ? heroImgData : (urlVal || DOJANG_CONTENT.hero.image);
          DOJANG_CONTENT.hero = {
            kicker: document.getElementById("cmsHeroKicker").value.trim(),
            title: document.getElementById("cmsHeroTitle").value.trim(),
            subtitle: document.getElementById("cmsHeroSubtitle").value.trim(),
            image: finalImg
          };
          DOJANG_CONTENT.stats = [0, 1, 2, 3].map((i) => ({
            value: document.getElementById(`cmsStatVal${i}`).value.trim(),
            suffix: document.getElementById(`cmsStatSuf${i}`).value.trim(),
            label: document.getElementById(`cmsStatLbl${i}`).value.trim()
          }));
          DOJANG_CONTENT.cta = {
            title: document.getElementById("cmsCtaTitle").value.trim(),
            subtitle: document.getElementById("cmsCtaDesc").value.trim()
          };
          persistAll();
          applyLiveContentToDom();
          updateResetButtonVisibility();
          closeModal();
          showToast("Tampilan Beranda, Statistik & CTA berhasil diperbarui.");
        });
      } else if (activeTab === "identitas") {
        document.getElementById("formCmsIdentitas")?.addEventListener("submit", (e) => {
          e.preventDefault();
          DOJANG_CONTENT.profil.namaResmi = document.getElementById("idNamaResmi").value.trim();
          DOJANG_CONTENT.profil.kabupaten = document.getElementById("idKabupaten").value.trim();
          DOJANG_CONTENT.profil.berdiri = document.getElementById("idBerdiri").value.trim();
          DOJANG_CONTENT.profil.noRegistrasi = document.getElementById("idNoReg").value.trim();
          DOJANG_CONTENT.profil.ringkasan = document.getElementById("idRingkasan").value.trim();
          DOJANG_CONTENT.profil.visi = document.getElementById("idVisi").value.trim();
          DOJANG_CONTENT.profil.misi = document
            .getElementById("idMisi")
            .value.split(/\r?\n/)
            .map((x) => x.trim())
            .filter(Boolean);

          DOJANG_CONTENT.lokasi.tempat = document.getElementById("idTempat").value.trim();
          DOJANG_CONTENT.lokasi.alamat = document.getElementById("idAlamat").value.trim();
          DOJANG_CONTENT.lokasi.patokan = document.getElementById("idPatokan").value.trim();
          DOJANG_CONTENT.lokasi.jamOperasional = document.getElementById("idJam").value.trim();

          DOJANG_CONTENT.kontak.adminWa = document.getElementById("idWaAdmin").value.trim();
          DOJANG_CONTENT.kontak.sabeumWa = document.getElementById("idWaSabeum").value.trim();
          DOJANG_CONTENT.kontak.instagram = document.getElementById("idIg").value.trim();
          DOJANG_CONTENT.kontak.email = document.getElementById("idEmail").value.trim();

          const koreas = Array.from(modalBody.querySelectorAll(".cms-pr-korea"));
          const artis = Array.from(modalBody.querySelectorAll(".cms-pr-arti"));
          const kets = Array.from(modalBody.querySelectorAll(".cms-pr-ket"));
          DOJANG_CONTENT.prinsip = koreas.map((el, i) => ({
            korea: el.value.trim(),
            arti: artis[i].value.trim(),
            ket: kets[i].value.trim()
          }));

          persistAll();
          applyLiveContentToDom();
          updateResetButtonVisibility();
          closeModal();
          showToast("Profil, Lokasi, Kontak & Prinsip Dojang berhasil disimpan.");
        });
      } else if (activeTab === "program") {
        if (focusProgramIdx !== null) {
          document.getElementById(`cmsProgCard${focusProgramIdx}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else if (focusJadwalIdx !== null) {
          document.getElementById(`cmsJadwalCard${focusJadwalIdx}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }

        document.getElementById("cmsAddProgramBtn")?.addEventListener("click", () => {
          DOJANG_CONTENT.programsList.push({
            key: "kadet",
            badge: "TK",
            badgeClass: "badge-indigo",
            tag: "Kelas Baru",
            isHighlight: false,
            judul: "Kelas Pembinaan Baru",
            deskripsi: "Deskripsi singkat program latihan baru Dojang SAMPARAJA.",
            sabuk: "Semua Sabuk",
            jadwal: "Senin & Rabu · 16.00 WITA",
            pelatih: sabeumProfile.nama,
            target: "Pengembangan Teknik & Fisik",
            materi: ["Materi Teknik Dasar", "Penguatan Fisik & Kelenturan"]
          });
          focusProgramIdx = DOJANG_CONTENT.programsList.length - 1;
          renderCms();
        });

        modalBody.querySelectorAll("[data-cms-del-prog]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.cmsDelProg);
            DOJANG_CONTENT.programsList.splice(idx, 1);
            focusProgramIdx = null;
            renderCms();
          });
        });

        document.getElementById("cmsAddJadwalBtn")?.addEventListener("click", () => {
          DOJANG_CONTENT.jadwal.push({
            id: "JDW-" + Date.now(),
            hari: "Sabtu Sore",
            waktu: "16.00 – 18.00 WITA",
            deskripsi: "Sesi latihan tambahan & evaluasi teknik.",
            program: ""
          });
          focusJadwalIdx = DOJANG_CONTENT.jadwal.length - 1;
          renderCms();
        });

        modalBody.querySelectorAll("[data-cms-del-jadwal]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.cmsDelJadwal);
            DOJANG_CONTENT.jadwal.splice(idx, 1);
            focusJadwalIdx = null;
            renderCms();
          });
        });

        document.getElementById("formCmsProgram")?.addEventListener("submit", (e) => {
          e.preventDefault();
          const jds = Array.from(modalBody.querySelectorAll(".cms-pg-judul"));
          const tags = Array.from(modalBody.querySelectorAll(".cms-pg-tag"));
          const sabuks = Array.from(modalBody.querySelectorAll(".cms-pg-sabuk"));
          const keys = Array.from(modalBody.querySelectorAll(".cms-pg-key"));
          const jadwals = Array.from(modalBody.querySelectorAll(".cms-pg-jadwal"));
          const pelatihs = Array.from(modalBody.querySelectorAll(".cms-pg-pelatih"));
          const targets = Array.from(modalBody.querySelectorAll(".cms-pg-target"));
          const descs = Array.from(modalBody.querySelectorAll(".cms-pg-desc"));
          const materis = Array.from(modalBody.querySelectorAll(".cms-pg-materi"));

          DOJANG_CONTENT.programsList = jds.map((el, i) => {
            const prev = DOJANG_CONTENT.programsList[i] || {};
            return {
              ...prev,
              key: keys[i].value,
              badge: prev.badge || el.value.trim().slice(0, 2).toUpperCase(),
              badgeClass: prev.badgeClass || "badge-indigo",
              tag: tags[i].value.trim(),
              judul: el.value.trim(),
              sabuk: sabuks[i].value.trim(),
              jadwal: jadwals[i].value.trim(),
              pelatih: pelatihs[i].value.trim(),
              target: targets[i].value.trim(),
              deskripsi: descs[i].value.trim(),
              materi: materis[i].value.split(/\r?\n/).map((m) => m.trim()).filter(Boolean)
            };
          });

          const jdHari = Array.from(modalBody.querySelectorAll(".cms-jd-hari"));
          const jdWaktu = Array.from(modalBody.querySelectorAll(".cms-jd-waktu"));
          const jdDesc = Array.from(modalBody.querySelectorAll(".cms-jd-desc"));
          const jdProg = Array.from(modalBody.querySelectorAll(".cms-jd-prog"));

          DOJANG_CONTENT.jadwal = jdHari.map((el, i) => ({
            id: DOJANG_CONTENT.jadwal[i]?.id || "JDW-" + i,
            hari: el.value.trim(),
            waktu: jdWaktu[i].value.trim(),
            deskripsi: jdDesc[i].value.trim(),
            program: jdProg[i].value.trim()
          }));

          persistAll();
          applyLiveContentToDom();
          updateResetButtonVisibility();
          closeModal();
          showToast("Program & Jadwal latihan berhasil diperbarui.");
        });
      } else if (activeTab === "ukt") {
        document.getElementById("cmsAddUktBtn")?.addEventListener("click", () => {
          DOJANG_CONTENT.ukt.tingkatan.push({ sabuk: "Jenjang Baru", materi: "Materi teknik & poomsae" });
          renderCms();
        });
        modalBody.querySelectorAll("[data-cms-del-ukt]").forEach((btn) => {
          btn.addEventListener("click", () => {
            DOJANG_CONTENT.ukt.tingkatan.splice(Number(btn.dataset.cmsDelUkt), 1);
            renderCms();
          });
        });
        document.getElementById("cmsAddBiayaBtn")?.addEventListener("click", () => {
          DOJANG_CONTENT.syarat.biayaPlaceholder.push({ item: "Item Baru", nominal: "Rp 0" });
          renderCms();
        });
        modalBody.querySelectorAll("[data-cms-del-biaya]").forEach((btn) => {
          btn.addEventListener("click", () => {
            DOJANG_CONTENT.syarat.biayaPlaceholder.splice(Number(btn.dataset.cmsDelBiaya), 1);
            renderCms();
          });
        });

        document.getElementById("formCmsUkt")?.addEventListener("submit", (e) => {
          e.preventDefault();
          DOJANG_CONTENT.ukt.jadwalBerikutnya = document.getElementById("cmsUktJadwal").value.trim();
          const uSabuks = Array.from(modalBody.querySelectorAll(".cms-ukt-sabuk"));
          const uMateris = Array.from(modalBody.querySelectorAll(".cms-ukt-materi"));
          DOJANG_CONTENT.ukt.tingkatan = uSabuks.map((el, i) => ({
            sabuk: el.value.trim(),
            materi: uMateris[i].value.trim()
          }));

          DOJANG_CONTENT.syarat.berkas = document
            .getElementById("cmsBerkasList")
            .value.split(/\r?\n/)
            .map((x) => x.trim())
            .filter(Boolean);

          const bItems = Array.from(modalBody.querySelectorAll(".cms-biaya-item"));
          const bNoms = Array.from(modalBody.querySelectorAll(".cms-biaya-nom"));
          DOJANG_CONTENT.syarat.biayaPlaceholder = bItems.map((el, i) => ({
            item: el.value.trim(),
            nominal: bNoms[i].value.trim()
          }));

          persistAll();
          updateResetButtonVisibility();
          closeModal();
          showToast("Kurikulum UKT, Persyaratan & Rincian Biaya diperbarui.");
        });
      } else if (activeTab === "prestasi") {
        document.getElementById("cmsOpenPrestasiBtn")?.addEventListener("click", () => {
          openInfoModal("info-prestasi");
        });
      } else if (activeTab === "akun") {
        document.getElementById("formCmsAkun")?.addEventListener("submit", (e) => {
          e.preventDefault();
          const oldPass = document.getElementById("cmsAccOldPass").value;
          const acc = sabeumAccounts[0];
          if (!acc || acc.password !== oldPass) {
            showToast("Kata sandi saat ini tidak cocok.");
            return;
          }
          const newUser = document.getElementById("cmsAccUser").value.trim().toLowerCase();
          const newNama = document.getElementById("cmsAccNama").value.trim();
          const newPass = document.getElementById("cmsAccNewPass").value;
          if (!newUser) return;
          if (newPass && newPass.length < 5) {
            showToast("Kata sandi baru minimal 5 karakter.");
            return;
          }
          acc.username = newUser;
          acc.nama = newNama || acc.nama;
          if (newPass) acc.password = newPass;

          sessionStorage.setItem(
            STORAGE_AUTH_KEY,
            JSON.stringify({ username: acc.username, nama: acc.nama, peran: acc.peran })
          );
          persistAll();
          syncAuthUI(false);
          closeModal();
          showToast(`Kredensial login Sabeum (${acc.username}) berhasil diperbarui.`);
        });

        document.getElementById("cmsDownloadBackupBtn")?.addEventListener("click", () => {
          const payload = {
            app: "SAMPARAJA_CMS_BACKUP",
            version: 2,
            exportedAt: new Date().toISOString(),
            content: DOJANG_CONTENT,
            sabeum: sabeumProfile,
            anggota: anggotaList,
            galeri: galeriList,
            accounts: sabeumAccounts
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `backup-samparaja-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          showToast("File backup website (.json) berhasil diunduh.");
        });

        document.getElementById("cmsRestoreInput")?.addEventListener("change", (ev) => {
          const file = ev.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const data = JSON.parse(String(reader.result || ""));
              if (!data || data.app !== "SAMPARAJA_CMS_BACKUP") {
                showToast("File backup tidak valid.");
                return;
              }
              if (data.content) DOJANG_CONTENT = mergeDojangContent(data.content);
              if (data.sabeum) sabeumProfile = loadSabeumProfile(data.sabeum);
              if (Array.isArray(data.anggota)) anggotaList = sortAnggotaList(data.anggota);
              if (Array.isArray(data.galeri)) galeriList = data.galeri;
              if (Array.isArray(data.accounts) && data.accounts.length) {
                sabeumAccounts = normalizeSabeumAccounts(data.accounts);
              }
              persistAll();
              applyLiveContentToDom();
              renderSabeumSpotlight();
              renderAnggota(true);
              renderGaleri();
              setupGalleryHorizontalScroll();
              updateResetButtonVisibility();
              if (window.ScrollTrigger) window.ScrollTrigger.refresh();
              closeModal();
              showToast("Seluruh data & foto website berhasil dipulihkan dari backup!");
            } catch {
              showToast("Gagal membaca file backup JSON.");
            }
          };
          reader.readAsText(file);
        });

        document.getElementById("cmsResetAllBtn")?.addEventListener("click", () => {
          resetAllSiteData().then(() => {
            closeModal();
            showToast("Seluruh website dikembalikan ke data bawaan.");
          });
        });

        document.getElementById("cmsLogoutBtn")?.addEventListener("click", () => {
          closeModal();
          logoutSabeum();
        });
      }
    };

    renderCms();
  }

  // ---- Edit Profil & Foto Sabeum Modal (Sabeum Only) ----
  function openEditSabeumModal() {
    if (!requireSabeum()) return;
    const s = sabeumProfile;
    let uploadedDataUrl = s.foto;

    openModalWithHtml(`
      <h3 class="modal-title" id="modalTitle">Edit Profil &amp; Foto Sabeum</h3>
      <p class="modal-subtitle">Semua keterangan dan foto akan langsung tampil di bagian Sabeum halaman utama.</p>
      <form id="formEditSabeum" class="modal-form">
        <div class="upload-preview-box">
          <img id="esFotoPreview" src="${escapeHtml(s.foto)}" alt="Preview Foto Sabeum" class="upload-preview-avatar" onerror="this.src='assets/sabeum-portrait.png'" />
          <div class="upload-preview-meta">
            <strong>Foto Resmi Sabeum</strong>
            <span>Otomatis terkompresi agar ringan &amp; tersimpan permanen.</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input id="esFotoFile" type="file" accept="image/*" style="font-size:12px;" />
              <button type="button" class="btn-mini" id="esResetFotoBtn">Foto Default</button>
            </div>
          </div>
        </div>
        <div class="form-field">
          <label for="esFotoUrl">Atau Path / URL Foto</label>
          <input id="esFotoUrl" type="text" value="${escapeHtml(s.foto.startsWith("data:") ? "" : s.foto)}" placeholder="assets/sabeum-portrait.png" />
        </div>
        <div class="form-field">
          <label for="esNama">Nama Lengkap &amp; Gelar</label>
          <input id="esNama" type="text" required value="${escapeHtml(s.nama)}" />
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="esJabatan">Jabatan</label>
            <input id="esJabatan" type="text" required value="${escapeHtml(s.jabatan)}" />
          </div>
          <div class="form-field">
            <label for="esDan">Tingkatan DAN</label>
            <input id="esDan" type="text" required value="${escapeHtml(s.dan)}" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="esLisensi">Lisensi Pelatih</label>
            <input id="esLisensi" type="text" required value="${escapeHtml(s.lisensi)}" />
          </div>
          <div class="form-field">
            <label for="esExp">Pengalaman</label>
            <input id="esExp" type="text" required value="${escapeHtml(s.pengalaman)}" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="esSpec">Spesialisasi</label>
            <input id="esSpec" type="text" required value="${escapeHtml(s.spesialisasi)}" />
          </div>
          <div class="form-field">
            <label for="esWa">No. WhatsApp Sabeum</label>
            <input id="esWa" type="text" required value="${escapeHtml(s.whatsapp)}" />
          </div>
        </div>
        <div class="form-field">
          <label for="esDomisili">Domisili &amp; Dojang</label>
          <input id="esDomisili" type="text" required value="${escapeHtml(s.domisili)}" />
        </div>
        <div class="form-field">
          <label for="esBio">Profil / Biografi Singkat</label>
          <textarea id="esBio" rows="3" required>${escapeHtml(s.bio)}</textarea>
        </div>
        <div class="form-field">
          <label for="esKutipan">Kutipan / Prinsip Melatih</label>
          <textarea id="esKutipan" rows="2" required>${escapeHtml(s.kutipan)}</textarea>
        </div>
        <div class="form-field">
          <label for="esPrestasi">Daftar Pencapaian (1 poin per baris)</label>
          <textarea id="esPrestasi" rows="3" required>${escapeHtml((s.prestasi || []).join("\n"))}</textarea>
        </div>
        <button type="submit" class="btn-primary full-width">Simpan Profil &amp; Foto Sabeum</button>
      </form>
    `);

    document.getElementById("esFotoFile")?.addEventListener("change", async (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      try {
        uploadedDataUrl = await compressImageFile(file, { maxW: 900, maxH: 1200, quality: 0.82 });
        const prev = document.getElementById("esFotoPreview");
        if (prev) prev.src = uploadedDataUrl;
        showToast(`Foto "${file.name}" siap disimpan.`);
      } catch {
        showToast("Gagal memproses foto Sabeum.");
      }
    });

    document.getElementById("esResetFotoBtn")?.addEventListener("click", () => {
      uploadedDataUrl = DEFAULT_SABEUM_PROFILE.foto;
      const prev = document.getElementById("esFotoPreview");
      const urlInput = document.getElementById("esFotoUrl");
      if (prev) prev.src = uploadedDataUrl;
      if (urlInput) urlInput.value = uploadedDataUrl;
      showToast("Foto Sabeum dikembalikan ke bawaan.");
    });

    document.getElementById("formEditSabeum")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const manualUrl = document.getElementById("esFotoUrl").value.trim();
      const finalFoto = uploadedDataUrl !== s.foto ? uploadedDataUrl : (manualUrl || s.foto);

      sabeumProfile = {
        ...sabeumProfile,
        nama: document.getElementById("esNama").value.trim(),
        jabatan: document.getElementById("esJabatan").value.trim(),
        dan: document.getElementById("esDan").value.trim(),
        lisensi: document.getElementById("esLisensi").value.trim(),
        pengalaman: document.getElementById("esExp").value.trim(),
        spesialisasi: document.getElementById("esSpec").value.trim(),
        whatsapp: document.getElementById("esWa").value.trim(),
        domisili: document.getElementById("esDomisili").value.trim(),
        bio: document.getElementById("esBio").value.trim(),
        kutipan: document.getElementById("esKutipan").value.trim(),
        foto: finalFoto,
        prestasi: document
          .getElementById("esPrestasi")
          .value.split(/\r?\n|;/)
          .map((x) => x.trim())
          .filter(Boolean)
      };

      saveSabeumProfile();
      renderSabeumSpotlight();
      updateResetButtonVisibility();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      closeModal();
      showToast("Profil & foto Sabeum berhasil diperbarui.");
    });
  }

  // ---- Add / Edit Anggota Modal ----
  const openAnggotaFormModal = (existing = null) => {
    if (!requireSabeum()) return;
    const isEdit = Boolean(existing);
    const nextId = existing?.id || "SMP-2026-" + String(anggotaList.length + 1).padStart(3, "0");
    let fotoAnggota = existing?.foto || "";

    openModalWithHtml(`
      <h3 class="modal-title" id="modalTitle">${isEdit ? "Edit Data Anggota" : "Tambah Data Anggota"}</h3>
      <p class="modal-subtitle">ID Anggota: <strong>${escapeHtml(nextId)}</strong>. Foto &amp; data langsung tampil di direktori dan Kartu Digital.</p>
      <form id="formAnggotaCrud" class="modal-form">
        <div class="upload-preview-box">
          ${
            fotoAnggota
              ? `<img id="angFotoPreview" src="${escapeHtml(fotoAnggota)}" alt="Preview Foto" class="upload-preview-avatar" />`
              : `<div id="angFotoPreviewWrap" class="member-avatar is-lg">${escapeHtml(getInitials(existing?.nama || "TA"))}</div>`
          }
          <div class="upload-preview-meta">
            <strong>Foto Profil Anggota (opsional)</strong>
            <span>Otomatis dikecilkan agar hemat penyimpanan.</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input id="angFotoFile" type="file" accept="image/*" style="font-size:12px;" />
              <button type="button" class="btn-mini" id="angClearFotoBtn">Hapus Foto</button>
            </div>
          </div>
        </div>
        <div class="form-field">
          <label for="angFotoUrl">Atau URL / Path Foto Anggota</label>
          <input id="angFotoUrl" type="text" value="${escapeHtml(fotoAnggota.startsWith("data:") ? "" : fotoAnggota)}" placeholder="https://... atau assets/..." />
        </div>
        <div class="form-field">
          <label for="angNama">Nama Lengkap Anggota</label>
          <input id="angNama" type="text" required value="${escapeHtml(existing?.nama || "")}" placeholder="Contoh: Farhan Ramadhan" />
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="angSabuk">Tingkat Sabuk</label>
            <select id="angSabuk">
              ${BELT_ORDER.map((b) => `<option value="${b}" ${existing?.sabuk === b ? "selected" : ""}>${b}</option>`).join("")}
            </select>
          </div>
          <div class="form-field">
            <label for="angDetail">Keterangan Sabuk</label>
            <input id="angDetail" type="text" value="${escapeHtml(existing?.detailSabuk || "")}" placeholder="Otomatis jika dikosongkan" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="angKategori">Kategori Usia</label>
            <select id="angKategori">
              ${["Pra-Kadet", "Kadet", "Junior", "Senior"]
                .map((k) => `<option value="${k}" ${existing?.kategori === k ? "selected" : ""}>${k}</option>`)
                .join("")}
            </select>
          </div>
          <div class="form-field">
            <label for="angKec">Kecamatan (Kab. Bima)</label>
            <input id="angKec" type="text" list="kecamatanList" required value="${escapeHtml(existing?.kecamatan || "Woha")}" placeholder="Pilih atau ketik kecamatan..." />
            <datalist id="kecamatanList">
              ${KECAMATAN_BIMA.map((c) => `<option value="${escapeHtml(c)}"></option>`).join("")}
            </datalist>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="angTahun">Tahun Bergabung</label>
            <input id="angTahun" type="number" min="2016" max="2035" required value="${escapeHtml(String(existing?.tahun || 2026))}" />
          </div>
          <div class="form-field">
            <label for="angStatus">Status Pembinaan</label>
            <select id="angStatus">
              <option value="Aktif" ${existing?.status === "Aktif" ? "selected" : ""}>Aktif</option>
              <option value="Pelatkab" ${existing?.status === "Pelatkab" ? "selected" : ""}>Pelatkab</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn-primary full-width">${isEdit ? "Simpan Perubahan" : `Simpan ke Direktori (${nextId})`}</button>
      </form>
    `);

    const updateAngPreview = (srcVal) => {
      const box = modalBody.querySelector(".upload-preview-box");
      if (!box) return;
      const currentEl = box.firstElementChild;
      if (!currentEl) return;
      if (srcVal) {
        const img = document.createElement("img");
        img.id = "angFotoPreview";
        img.src = srcVal;
        img.alt = "Preview Foto";
        img.className = "upload-preview-avatar";
        currentEl.replaceWith(img);
      } else {
        const div = document.createElement("div");
        div.id = "angFotoPreviewWrap";
        div.className = "member-avatar is-lg";
        div.textContent = getInitials(document.getElementById("angNama")?.value || existing?.nama || "TA");
        currentEl.replaceWith(div);
      }
    };

    document.getElementById("angFotoFile")?.addEventListener("change", async (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      try {
        fotoAnggota = await compressImageFile(file, { maxW: 360, maxH: 360, quality: 0.8 });
        updateAngPreview(fotoAnggota);
        showToast(`Foto "${file.name}" siap disimpan.`);
      } catch {
        showToast("Gagal memproses foto anggota.");
      }
    });

    document.getElementById("angClearFotoBtn")?.addEventListener("click", () => {
      fotoAnggota = "";
      const urlInput = document.getElementById("angFotoUrl");
      if (urlInput) urlInput.value = "";
      updateAngPreview("");
      showToast("Foto anggota dihapus (menggunakan inisial).");
    });

    document.getElementById("formAnggotaCrud")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const sabuk = document.getElementById("angSabuk").value;
      const customDetail = document.getElementById("angDetail").value.trim();
      const manualUrl = document.getElementById("angFotoUrl").value.trim();
      const finalFoto = fotoAnggota || manualUrl || "";
      const payload = {
        id: nextId,
        nama: document.getElementById("angNama").value.trim(),
        sabuk,
        detailSabuk: customDetail || BELT_DETAIL_MAP[sabuk] || sabuk,
        kategori: document.getElementById("angKategori").value,
        kecamatan: document.getElementById("angKec").value.trim() || "Woha",
        tahun: Number(document.getElementById("angTahun").value) || 2026,
        status: document.getElementById("angStatus").value,
        foto: finalFoto
      };

      if (isEdit) {
        const idx = anggotaList.findIndex((x) => x.id === existing.id);
        if (idx >= 0) anggotaList[idx] = payload;
        showToast(`Data ${payload.nama} diperbarui.`);
      } else {
        anggotaList.push(payload);
        showToast(`Anggota ${payload.nama} (${payload.id}) ditambahkan.`);
      }
      anggotaList = sortAnggotaList(anggotaList);
      saveAnggota();
      renderAnggota(true);
      closeModal();
    });
  };

  function buildDigitalCardHtml(m, { clean = false } = {}) {
    const initials = getInitials(m.nama);
    const avatarHtml = m.foto
      ? `<div class="digital-card-avatar"><img src="${escapeHtml(m.foto)}" alt="Foto ${escapeHtml(m.nama)}" onerror="this.parentElement.textContent='${escapeHtml(initials)}'" /></div>`
      : `<div class="digital-card-avatar">${escapeHtml(initials)}</div>`;
    return `
      <div class="digital-card ${clean ? "is-clean" : ""}">
        <div class="digital-card-top">
          <div class="digital-card-brand">
            <img src="logo-stc.png" alt="Logo Samparaja Taekwondo Club" class="digital-card-logo w-11 h-11 rounded-full object-contain" />
            <div class="digital-card-brand-text">
              <span class="digital-card-club">SAMPARAJA TAEKWONDO CLUB</span>
              <span class="digital-card-loc">KABUPATEN BIMA · NTB</span>
            </div>
          </div>
          <span class="digital-card-id">${escapeHtml(m.id)}</span>
        </div>
        <div class="digital-card-profile">
          ${avatarHtml}
          <div>
            <h4>${escapeHtml(m.nama)}</h4>
            <div style="margin-top:8px;">
              <span class="belt-pill belt-${escapeHtml(m.sabuk)}">
                <span class="belt-dot"></span>${escapeHtml(m.detailSabuk)}
              </span>
            </div>
          </div>
        </div>
        <div class="digital-card-grid">
          <div><span>Kategori</span><strong>${escapeHtml(m.kategori)}</strong></div>
          <div><span>Asal Kecamatan</span><strong>Kec. ${escapeHtml(m.kecamatan)}</strong></div>
          <div><span>Tahun Bergabung</span><strong>${escapeHtml(String(m.tahun))}</strong></div>
          <div><span>Status</span><strong>${escapeHtml(m.status)}</strong></div>
        </div>
      </div>
    `;
  }

  // ---- Anggota Detail Modal (Read-only untuk publik; Edit/Naik Sabuk/Hapus hanya Sabeum) ----
  const openAnggotaDetailModal = (anggotaId) => {
    const m = anggotaList.find((x) => x.id === anggotaId);
    if (!m) return;
    const canEdit = isSabeumLoggedIn();
    const beltIdx = BELT_ORDER.indexOf(m.sabuk);
    const canPromote = canEdit && beltIdx >= 0 && beltIdx < BELT_ORDER.length - 1;
    const nextBelt = canPromote ? BELT_ORDER[beltIdx + 1] : null;

    openModalWithHtml(`
      <h3 class="modal-title" id="modalTitle">Kartu Anggota Digital</h3>
      <p class="modal-subtitle">Data keanggotaan resmi Dojang Taekwondo SAMPARAJA Kabupaten Bima.</p>
      ${buildDigitalCardHtml(m, { clean: !canEdit })}
      ${
        canEdit
          ? `<div class="modal-actions-row">
               <button type="button" class="btn-outline" id="editAnggotaBtn">Edit Data &amp; Foto</button>
               ${
                 canPromote
                   ? `<button type="button" class="btn-primary" id="promoteAnggotaBtn">Naik ke Sabuk ${escapeHtml(nextBelt)}</button>`
                   : ""
               }
               <button type="button" class="btn-danger-outline" id="deleteAnggotaBtn">Hapus</button>
             </div>`
          : ""
      }
    `);

    if (canEdit) {
      document.getElementById("editAnggotaBtn")?.addEventListener("click", () => openAnggotaFormModal(m));
      document.getElementById("promoteAnggotaBtn")?.addEventListener("click", () => {
        if (!nextBelt) return;
        m.sabuk = nextBelt;
        m.detailSabuk = BELT_DETAIL_MAP[nextBelt] || nextBelt;
        saveAnggota();
        renderAnggota(true);
        openAnggotaDetailModal(m.id);
        showToast(`${m.nama} naik tingkat ke Sabuk ${nextBelt}!`);
      });

      document.getElementById("deleteAnggotaBtn")?.addEventListener("click", () => {
        anggotaList = anggotaList.filter((x) => x.id !== m.id);
        saveAnggota();
        renderAnggota(true);
        closeModal();
        showToast(`Data ${m.nama} dihapus.`);
      });
    }
  };

  // ---- Lightbox Galeri & Upload/Edit/Hapus Foto (Sabeum Only) ----
  const refreshGaleriAndScroll = () => {
    saveGaleri();
    renderGaleri();
    setupGalleryHorizontalScroll();
    updateResetButtonVisibility();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  };

  const openGalleryLightbox = (startIndex = 0) => {
    if (!galeriList.length) return;
    const idx = Math.max(0, Math.min(startIndex, galeriList.length - 1));
    const g = galeriList[idx];
    const canEdit = isSabeumLoggedIn();

    openModalWithHtml(
      `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;padding-right:38px;">
        <span class="tag-pill is-purple">${escapeHtml(g.kategori)}</span>
        <span style="font-size:12.5px;color:var(--muted);font-weight:600;">${String(idx + 1).padStart(2, "0")} / ${String(
        galeriList.length
      ).padStart(2, "0")}</span>
      </div>
      <img
        src="${escapeHtml(g.foto)}"
        alt="${escapeHtml(g.judul)}"
        class="lightbox-img"
        onerror="this.src='assets/hero-samparaja-3d.png'"
      />
      <h3 class="modal-title" id="modalTitle" style="padding-right:0;">${escapeHtml(g.judul)}</h3>
      <p class="modal-subtitle" style="margin-bottom:8px;">${escapeHtml(g.tanggal)}</p>
      <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:var(--ink-secondary);">${escapeHtml(g.deskripsi)}</p>
      <div class="modal-actions-row">
        <button type="button" class="btn-outline" id="lbPrevBtn">Sebelumnya</button>
        <button type="button" class="btn-outline" id="lbNextBtn">Berikutnya</button>
        ${canEdit ? `<button type="button" class="btn-primary" id="lbEditBtn">Edit Foto</button>` : ""}
        ${canEdit ? `<button type="button" class="btn-danger-outline" id="lbDeleteBtn">Hapus</button>` : ""}
      </div>
    `,
      { wide: true }
    );

    document.getElementById("lbPrevBtn")?.addEventListener("click", () => {
      openGalleryLightbox((idx - 1 + galeriList.length) % galeriList.length);
    });
    document.getElementById("lbNextBtn")?.addEventListener("click", () => {
      openGalleryLightbox((idx + 1) % galeriList.length);
    });
    document.getElementById("lbEditBtn")?.addEventListener("click", () => {
      openGaleriFormModal(idx);
    });
    document.getElementById("lbDeleteBtn")?.addEventListener("click", () => {
      if (!requireSabeum()) return;
      const removed = galeriList.splice(idx, 1)[0];
      refreshGaleriAndScroll();
      closeModal();
      showToast(`Foto "${removed?.judul || ""}" dihapus dari galeri.`);
    });
  };

  const openGaleriFormModal = (editIdx = null) => {
    if (!requireSabeum()) return;
    const isEdit = editIdx !== null && galeriList[editIdx];
    const existing = isEdit ? galeriList[editIdx] : null;
    let uploadedFiles = existing ? [{ foto: existing.foto, name: existing.judul }] : [];

    openModalWithHtml(`
      <h3 class="modal-title" id="modalTitle">${isEdit ? "Edit Foto Dokumentasi" : "Upload Foto Dokumentasi"}</h3>
      <p class="modal-subtitle">${
        isEdit
          ? "Perbarui foto, judul, kategori, keterangan, atau geser urutan foto di galeri."
          : "Pilih satu atau beberapa foto sekaligus dari perangkat Anda untuk ditampilkan di Galeri Horizontal."
      }</p>
      <form id="formGaleriCrud" class="modal-form">
        <div class="upload-preview-box">
          <img id="galPreviewImg" src="${escapeHtml(existing?.foto || "assets/galeri-1.png")}" alt="Preview Galeri" class="upload-preview-thumb" />
          <div class="upload-preview-meta">
            <strong id="galPreviewName">${isEdit ? escapeHtml(existing.judul) : "Belum ada file dipilih"}</strong>
            <span id="galPreviewInfo">${isEdit ? "Upload gambar baru jika ingin mengganti foto ini." : "Bisa pilih lebih dari 1 foto sekaligus."}</span>
            <input id="galFotoFile" type="file" accept="image/*" ${isEdit ? "" : "multiple"} style="font-size:12px;" />
          </div>
        </div>
        <div class="form-field">
          <label for="galFotoUrl">Atau Path / URL Foto</label>
          <input id="galFotoUrl" type="text" value="${escapeHtml(existing && !existing.foto.startsWith("data:") ? existing.foto : "")}" placeholder="assets/galeri-1.png" />
        </div>
        <div class="form-field">
          <label for="galJudul">Judul Dokumentasi</label>
          <input id="galJudul" type="text" required value="${escapeHtml(existing?.judul || "")}" placeholder="Contoh: Latihan Gabungan Kab. Bima" />
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label for="galKategori">Kategori</label>
            <input id="galKategori" type="text" list="galKategoriList" required value="${escapeHtml(existing?.kategori || "Latihan Reguler")}" />
            <datalist id="galKategoriList">
              <option value="Latihan Reguler"></option>
              <option value="Prestasi Kyorugi"></option>
              <option value="Kurikulum UKT"></option>
              <option value="Momen Prestasi"></option>
              <option value="Kebersamaan"></option>
            </datalist>
          </div>
          <div class="form-field">
            <label for="galTanggal">Lokasi / Tanggal</label>
            <input id="galTanggal" type="text" required value="${escapeHtml(existing?.tanggal || "Kec. Woha · Kab. Bima")}" />
          </div>
        </div>
        <div class="form-field">
          <label for="galDesc">Keterangan Singkat</label>
          <textarea id="galDesc" rows="2" required placeholder="Keterangan momen latihan atau kejuaraan...">${escapeHtml(existing?.deskripsi || "")}</textarea>
        </div>
        ${
          isEdit
            ? `<div class="modal-actions-row">
                 <button type="button" class="btn-outline" id="galMoveLeftBtn" ${editIdx === 0 ? "disabled" : ""}>Geser Kiri</button>
                 <button type="button" class="btn-outline" id="galMoveRightBtn" ${editIdx >= galeriList.length - 1 ? "disabled" : ""}>Geser Kanan</button>
                 <button type="button" class="btn-danger-outline" id="galDeleteCurrentBtn">Hapus Foto</button>
               </div>`
            : ""
        }
        <button type="submit" class="btn-primary full-width">${isEdit ? "Simpan Perubahan Foto" : "Upload & Simpan ke Galeri"}</button>
      </form>
    `);

    document.getElementById("galFotoFile")?.addEventListener("change", async (ev) => {
      const files = Array.from(ev.target.files || []);
      if (!files.length) return;
      try {
        const compressed = await Promise.all(
          files.map(async (f) => ({
            foto: await compressImageFile(f, { maxW: 1280, maxH: 960, quality: 0.8 }),
            name: f.name.replace(/\.[^.]+$/, "")
          }))
        );
        uploadedFiles = compressed;
        const prev = document.getElementById("galPreviewImg");
        const pName = document.getElementById("galPreviewName");
        const pInfo = document.getElementById("galPreviewInfo");
        if (prev && compressed[0]) prev.src = compressed[0].foto;
        if (pName) pName.textContent = compressed.length > 1 ? `${compressed.length} foto dipilih` : files[0].name;
        if (pInfo) pInfo.textContent = "Gambar sudah dikompres & siap disimpan ke galeri.";
        const judulInput = document.getElementById("galJudul");
        if (judulInput && !judulInput.value.trim()) {
          judulInput.value = compressed.length > 1 ? "Dokumentasi Dojang SAMPARAJA" : compressed[0].name;
        }
        showToast(`${compressed.length} foto siap disimpan.`);
      } catch {
        showToast("Gagal memproses file foto.");
      }
    });

    if (isEdit) {
      document.getElementById("galMoveLeftBtn")?.addEventListener("click", () => {
        if (editIdx <= 0) return;
        const [item] = galeriList.splice(editIdx, 1);
        galeriList.splice(editIdx - 1, 0, item);
        refreshGaleriAndScroll();
        openGaleriFormModal(editIdx - 1);
        showToast("Urutan foto digeser ke kiri.");
      });
      document.getElementById("galMoveRightBtn")?.addEventListener("click", () => {
        if (editIdx >= galeriList.length - 1) return;
        const [item] = galeriList.splice(editIdx, 1);
        galeriList.splice(editIdx + 1, 0, item);
        refreshGaleriAndScroll();
        openGaleriFormModal(editIdx + 1);
        showToast("Urutan foto digeser ke kanan.");
      });
      document.getElementById("galDeleteCurrentBtn")?.addEventListener("click", () => {
        const removed = galeriList.splice(editIdx, 1)[0];
        refreshGaleriAndScroll();
        closeModal();
        showToast(`Foto "${removed?.judul || ""}" dihapus dari galeri.`);
      });
    }

    document.getElementById("formGaleriCrud")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const manualUrl = document.getElementById("galFotoUrl").value.trim();
      const judulBase = document.getElementById("galJudul").value.trim();
      const kategori = document.getElementById("galKategori").value.trim() || "Latihan Reguler";
      const tanggal = document.getElementById("galTanggal").value.trim();
      const deskripsi = document.getElementById("galDesc").value.trim();

      if (isEdit) {
        const chosenFoto =
          uploadedFiles[0]?.foto && uploadedFiles[0].foto !== existing.foto
            ? uploadedFiles[0].foto
            : manualUrl || existing.foto;
        galeriList[editIdx] = {
          ...existing,
          judul: judulBase,
          kategori,
          tanggal,
          deskripsi,
          foto: chosenFoto
        };
        refreshGaleriAndScroll();
        closeModal();
        showToast(`Foto "${judulBase}" berhasil diperbarui.`);
      } else {
        if (uploadedFiles.length > 1) {
          uploadedFiles
            .slice()
            .reverse()
            .forEach((item, idx) => {
              galeriList.unshift({
                id: "GAL-" + Date.now() + "-" + idx,
                judul: `${judulBase} #${uploadedFiles.length - idx}`,
                kategori,
                tanggal,
                deskripsi,
                foto: item.foto
              });
            });
          refreshGaleriAndScroll();
          closeModal();
          showToast(`${uploadedFiles.length} foto berhasil diunggah ke Galeri Dojang.`);
        } else {
          const foto = uploadedFiles[0]?.foto || manualUrl || "assets/galeri-1.png";
          galeriList.unshift({
            id: "GAL-" + Date.now(),
            judul: judulBase,
            kategori,
            tanggal,
            deskripsi,
            foto
          });
          refreshGaleriAndScroll();
          closeModal();
          showToast("Foto baru berhasil ditambahkan ke Galeri Dojang.");
        }
      }
    });
  };

  // Global delegated click triggers for ALL buttons & interactive cards
  document.addEventListener("click", (e) => {
    const editGalBtn = e.target.closest("[data-edit-galeri]");
    if (editGalBtn) {
      e.stopPropagation();
      openGaleriFormModal(Number(editGalBtn.dataset.editGaleri));
      return;
    }

    const delGalBtn = e.target.closest("[data-del-galeri]");
    if (delGalBtn) {
      e.stopPropagation();
      if (!requireSabeum()) return;
      const idx = Number(delGalBtn.dataset.delGaleri);
      const removed = galeriList.splice(idx, 1)[0];
      refreshGaleriAndScroll();
      showToast(`Foto "${removed?.judul || ""}" dihapus dari galeri.`);
      return;
    }

    const editProgBtn = e.target.closest("[data-edit-program-idx]");
    if (editProgBtn) {
      e.stopPropagation();
      openCmsModal("program", Number(editProgBtn.dataset.editProgramIdx), null);
      return;
    }

    const editJadwalBtn = e.target.closest("[data-edit-jadwal-idx]");
    if (editJadwalBtn) {
      e.stopPropagation();
      openCmsModal("program", null, Number(editJadwalBtn.dataset.editJadwalIdx));
      return;
    }

    const scrollBtn = e.target.closest("[data-scroll-to]");
    if (scrollBtn) {
      scrollToSection(scrollBtn.dataset.scrollTo);
      return;
    }

    const kpiBtn = e.target.closest("[data-kpi-filter]");
    if (kpiBtn) {
      const targetFilter = kpiBtn.dataset.kpiFilter;
      if (targetFilter === "all") {
        resetAllFilters();
        showToast("Menampilkan seluruh anggota.");
      } else if (targetFilter === "Hitam") {
        if (filterSabuk) filterSabuk.value = "Hitam";
        if (filterStatus) filterStatus.value = "all";
        renderAnggota(true);
        showToast("Filter: Pemegang Sabuk Hitam (Dan).");
      } else if (targetFilter === "Pelatkab") {
        if (filterStatus) filterStatus.value = "Pelatkab";
        if (filterSabuk) filterSabuk.value = "all";
        renderAnggota(true);
        showToast("Filter: Atlet Tim Prestasi / Pelatkab.");
      }
      return;
    }

    const beltSeg = e.target.closest("[data-belt-seg]");
    if (beltSeg) {
      const belt = beltSeg.dataset.beltSeg;
      if (filterSabuk) filterSabuk.value = belt;
      renderAnggota(true);
      showToast(`Filter sabuk: ${belt}`);
      return;
    }

    const modalBtn = e.target.closest("[data-open-modal]");
    if (modalBtn) {
      const mode = modalBtn.dataset.openModal;
      if (mode === "daftar") openDaftarModal(modalBtn.dataset.program || "", modalBtn.dataset.session || "");
      else if (mode === "portal") openPortalModal();
      else if (mode === "login-sabeum") openSabeumLoginModal();
      else if (mode === "logout-sabeum") logoutSabeum();
      else if (mode === "edit-dojang") openCmsModal("identitas");
      else if (mode.startsWith("cms-")) openCmsModal(mode.replace("cms-", ""));
      else if (mode === "edit-sabeum") openEditSabeumModal();
      else if (mode === "add-anggota") openAnggotaFormModal(null);
      else if (mode === "add-galeri") openGaleriFormModal(null);
      else if (mode.startsWith("info-")) openInfoModal(mode);
      return;
    }

    const progDetailBtn = e.target.closest("[data-program-detail]");
    if (progDetailBtn) {
      openProgramDetailModal(progDetailBtn.dataset.programDetail);
      return;
    }

    const galCard = e.target.closest("[data-gallery-idx]");
    if (galCard) {
      openGalleryLightbox(Number(galCard.dataset.galleryIdx || 0));
      return;
    }

    const anggotaBtn = e.target.closest("[data-anggota-card]");
    if (anggotaBtn) {
      const wheelCard = anggotaBtn.closest(".wheel-member-card");
      if (wheelCard && anggotaWheelWrap && !wheelCard.classList.contains("is-wheel-center")) {
        const wrapRect = anggotaWheelWrap.getBoundingClientRect();
        const cardRect = wheelCard.getBoundingClientRect();
        const targetTop =
          anggotaWheelWrap.scrollTop + (cardRect.top - wrapRect.top) - (wrapRect.height - cardRect.height) / 2;
        anggotaWheelWrap.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
        return;
      }
      openAnggotaDetailModal(anggotaBtn.dataset.anggotaCard);
    }
  });

  // Keyboard support for clickable bento, schedule, program, anggota & gallery cards
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.target.closest(".program-card-edit-btn, .gallery-admin-btn, .program-actions button")) return;
    const target = e.target.closest(
      ".bento-card.is-clickable[data-open-modal], .schedule-card.is-clickable[data-open-modal], .program-card[data-program-detail], .anggota-card[data-anggota-card], .gallery-card[data-gallery-idx]"
    );
    if (target) {
      e.preventDefault();
      target.click();
    }
  });

  // Footer info form
  const newsletterForm = document.getElementById("newsletterForm");
  const newsletterContact = document.getElementById("newsletterContact");
  const newsletterStatus = document.getElementById("newsletterStatus");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = newsletterContact.value.trim();
      if (!val) return;
      saveNewsletterToFirestore({
        kontak: val,
        createdAt: new Date().toISOString()
      });
      newsletterStatus.textContent = `Kontak ${val} terdaftar untuk informasi UKT & kejuaraan Bima.`;
      showToast(`Kontak ${val} berhasil didaftarkan.`);
      newsletterContact.value = "";
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
