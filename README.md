# 🏥 Medisys Portal — Manajemen Aset & Pemeliharaan Alat Kesehatan

> **Sistem Informasi Manajemen Aset, Kalibrasi, Pemeliharaan, & Penyusutan Alat Kesehatan** untuk **RS Cendikia** berbasis **PHP 8.2 (REST API + PDO)**, **MySQL 8 / MariaDB**, **Vanilla JavaScript**, dan **Docker**.

### 🌐 Live Demo Web (Aktif 24/7 via GitHub Pages)
👉 **Buka Aplikasi Langsung:** **[https://farel-f.github.io/medisys-portal/](https://farel-f.github.io/medisys-portal/)**

*(Versi GitHub Pages menjalankan `index.html` secara langsung dalam **Mode Demo Interaktif** dengan data lengkap 4 peran, kamera Scan QR HTTPS, grafik SVG, penyusutan PMK 72/2023, dan export laporan — aktif 24/7 tanpa batas waktu. Untuk penyimpanan permanen ke database MySQL, jalankan dengan XAMPP atau Docker di bawah.)*

![Splash Screen Medisys Portal](screenshots/01_splash_pilih_peran.png)

---

## ✨ Fitur Utama

- **4 Peran Akses (RBAC):** **Administrator**, **Teknisi Alat Kesehatan**, **Supervisor / Kepala Ruangan**, dan **Pengguna Publik** (akses Scan QR tanpa login).
- **QR Code & Status Live:** Label QR acak per alat yang dapat dicetak, dipindai kamera HP, dan menampilkan status kelayakan secara langsung (*Layak Pakai*, *Dalam Perbaikan*, *Rusak*) serta form laporan kerusakan publik.
- **Verifikasi GPS Geofence (Radius 300 m):** Input hasil kalibrasi & perbaikan oleh teknisi divalidasi dengan rumus **Haversine** agar hanya bisa disimpan di area rumah sakit, disertai unggah sertifikat PDF/JPG/PNG (validasi *magic bytes*, maks. 2 MB).
- **Penyusutan Fiskal PMK No. 72 Tahun 2023:** Perhitungan penyusutan garis lurus otomatis per bulan dan per tahun langsung di database (`v_penyusutan_alat`) dan proyeksi nilai buku 10 tahun ke depan, terpisah dari beban pemeliharaan.
- **Otomasi Database (3 Trigger & 6 View):** Perubahan status alat, status tiket pengajuan, laporan pengguna, dan jadwal kalibrasi berikutnya berjalan konsisten melalui *MySQL Trigger*.
- **Export Laporan Resmi Berkepala Surat:** Ekspor laporan terpilih dalam format **PDF / Cetak**, **Word (.doc)**, **Excel (.xls)**, dan **CSV**.
- **Keamanan & Audit Trail:** Hash password `bcrypt`, fitur tombol mata lihat/sembunyikan password, CSRF Token (`hash_equals`), PDO *native prepared statements*, proteksi file sensitif, serta pencatatan nilai sebelum/sesudah pada `tb_log_aktivitas`.
- **Dual Mode (Server & Demo):** Otomatis mendeteksi API MySQL; bila dijalankan statis tanpa server PHP/MySQL, aplikasi tetap berjalan mulus dengan data demo identik.

---

## 📸 Galeri Screenshot Semua Fitur

### 1. Halaman Awal & Autentikasi

| Pilih Peran (Splash Screen) | Login & Fitur Mata Password |
| :---: | :---: |
| ![Splash Pilih Peran](screenshots/01_splash_pilih_peran.png) | ![Login Password Eye](screenshots/02_login_password_eye.png) |

---

### 2. Peran Administrator

#### Beranda & Dashboard Analitik (Nilai Buku, KPI, & 4 Grafik Interaktif)
![Beranda Administrator](screenshots/03_admin_beranda.png)

#### Inventaris Alat & Modal Detail Alat (Label QR Siap Cetak + Penyusutan)
| Daftar Inventaris Alat | Detail Alat & Label QR |
| :---: | :---: |
| ![Inventaris Aset](screenshots/04_admin_inventaris_aset.png) | ![Detail Alat & QR](screenshots/05_admin_detail_alat_qr.png) |

#### Pengajuan, Delegasi Penugasan, & Penilaian Biaya Aset
| Pengajuan & Penugasan Teknisi | Export Laporan Resmi (PDF / Word / Excel / CSV) |
| :---: | :---: |
| ![Pengajuan dan Penugasan](screenshots/06_admin_tugas_pengajuan.png) | ![Export Laporan](screenshots/13_admin_export_laporan.png) |

| Penyusutan Aset Garis Lurus (PMK 72/2023) | Rincian Biaya Pemeliharaan |
| :---: | :---: |
| ![Penyusutan Aset](screenshots/07_admin_biaya_penyusutan.png) | ![Biaya Pemeliharaan](screenshots/08_admin_biaya_pemeliharaan.png) |

#### Menu Administrasi, Pengguna, Vendor, & Audit Trail
| Menu Lainnya | Manajemen Pengguna (RBAC) |
| :---: | :---: |
| ![Menu Lainnya](screenshots/09_admin_menu_lainnya.png) | ![Manajemen Pengguna](screenshots/10_admin_manajemen_pengguna.png) |

| Audit Trail (Log Sebelum/Sesudah) | Manajemen Vendor & Kontrak |
| :---: | :---: |
| ![Audit Trail](screenshots/11_admin_audit_trail.png) | ![Vendor dan Kontrak](screenshots/12_admin_vendor_kontrak.png) |

---

### 3. Peran Teknisi Alat Kesehatan

| Beranda & Tugas Aktif Teknisi | Input Hasil Tindakan + Verifikasi GPS Geofence (≤ 300 m) |
| :---: | :---: |
| ![Beranda Teknisi](screenshots/14_teknisi_beranda.png) | ![Input Hasil GPS](screenshots/15_teknisi_input_hasil_gps.png) |

#### Riwayat Tindakan & Sertifikat Kalibrasi
![Riwayat Teknisi](screenshots/16_teknisi_riwayat.png)

---

### 4. Peran Supervisor / Kepala Ruangan

#### Laporan Kesiapan Alat Seluruh Ruangan
![Laporan Supervisor](screenshots/17_supervisor_laporan.png)

| Form Pengajuan Perbaikan / Kalibrasi & Pelacakan Tiket | Pengawasan Kinerja Teknisi per Alat |
| :---: | :---: |
| ![Ajukan Supervisor](screenshots/18_supervisor_ajukan.png) | ![Kinerja Teknisi](screenshots/19_supervisor_kinerja.png) |

---

### 5. Peran Pengguna Publik (Tanpa Login via Scan QR)

| Pemindai Kamera QR & Simulasi Label QR | Status Alat Live & Riwayat Kalibrasi |
| :---: | :---: |
| ![Pindai QR Pengguna](screenshots/20_pengguna_pindai_qr.png) | ![Status Live Alat](screenshots/21_pengguna_status_live.png) |

#### Form Laporan Kerusakan Publik (Tercatat ke Log & Notifikasi Admin)
![Form Laporan Kerusakan](screenshots/22_pengguna_lapor_kerusakan.png)

---

## 🗄️ Arsitektur Database

Skema lengkap tersedia di [`database/medisys_db.sql`](database/medisys_db.sql) dengan **14 tabel**, **6 view**, dan **3 trigger**:

- **Master Data (6 tabel):** `tb_ruangan`, `tb_kategori`, `tb_vendor`, `tb_kelompok_penyusutan`, `tb_user`, `tb_alat`
- **Transaksi & Operasional (5 tabel):** `tb_riwayat_penempatan`, `tb_pengajuan`, `tb_laporan_pengguna`, `tb_penugasan`, `tb_kalibrasi_maintenance`
- **Notifikasi & Audit (3 tabel):** `tb_notifikasi`, `tb_log_scan`, `tb_log_aktivitas`
- **View Analitik (6 view):** `v_alat_lengkap`, `v_penyusutan_alat`, `v_biaya_pemeliharaan_alat`, `v_rekap_ruangan`, `v_kinerja_teknisi`, `v_kinerja_teknisi_per_alat`
- **Trigger Otomatis (3 trigger):**
  - `trg_pengajuan_ai`: Pengajuan perbaikan otomatis menandai alat menjadi `Rusak`.
  - `trg_penugasan_ai`: Penugasan Admin otomatis memperbarui tiket pengajuan (`Didelegasikan`), laporan pengguna (`Diteruskan`), dan status alat (`Dalam Perbaikan`).
  - `trg_kalibrasi_ai`: Hasil tindakan teknisi otomatis memperbarui status alat (`Layak Pakai`/`Rusak`), tanggal kalibrasi terakhir, dan menutup penugasan/pengajuan/laporan (`Selesai`).

---

## 🚀 Cara Menjalankan

### Opsi 1: XAMPP Lokal (Apache + MySQL/MariaDB)
1. Salin folder proyek ini ke `C:\xampp\htdocs\medisys`.
2. Jalankan **Apache** dan **MySQL** di XAMPP Control Panel.
3. Buka `http://localhost/phpmyadmin`, masuk ke tab **Import**, lalu impor [`database/medisys_db.sql`](database/medisys_db.sql).
4. Sesuaikan koneksi di [`api/config.php`](api/config.php) bila user/password MySQL berbeda (default: `127.0.0.1`, user `root`, password kosong).
5. Akses aplikasi di `http://localhost/medisys/`.

### Opsi 2: Docker / Cloud Hosting (Railway)
Proyek ini sudah dilengkapi [`Dockerfile`](Dockerfile) dan [`docker-entrypoint.sh`](docker-entrypoint.sh) untuk deploy ke cloud (mis. Railway):
- Mengatur port Apache otomatis dari variabel `PORT`.
- Membaca koneksi MySQL dari *Environment Variables* (`MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD`).
- Otomatis mengimpor `database/medisys_db.sql` pada deploy pertama ketika tabel belum ada.

---

## 🔑 Akun Demo

| Peran | Contoh Username | Password Demo |
|---|---|---|
| **Administrator** | `admin.dedi`, `admin.rina` | `Admin123!` |
| **Teknisi** | `teknisi.budi`, `teknisi.fajar`, `teknisi.sari`, `teknisi.agus` | `Teknisi123!` |
| **Supervisor** | `spv.icu`, `spv.igd`, `spv.ibs`, `spv.rad`, `spv.lab`, `spv.melati`, `spv.hd` | `Supervisor123!` |
| **Pengguna Publik** | *(tanpa akun)* | *(langsung pindai QR / lapor kerusakan)* |

---

## 📁 Struktur Proyek

```text
medisys/
├── index.html                  # Shell SPA & styling UI responsif
├── Dockerfile                  # Konfigurasi container PHP 8.2 + Apache
├── docker-entrypoint.sh        # Startup & auto-import database cloud
├── api/
│   ├── config.php              # Koneksi PDO MySQL (env vars / XAMPP lokal)
│   └── api.php                 # REST API (autentikasi, RBAC, CSRF, geofence, CRUD)
├── database/
│   ├── medisys_db.sql          # 14 tabel, data awal, 6 view, 3 trigger
│   └── contoh_query.sql        # Kumpulan query pengujian & analitik
├── js/
│   ├── app-ui.js               # Komponen antarmuka, grafik SVG, & modal 4 peran
│   ├── app-data.js             # Lapisan data (mode server & fallback demo)
│   ├── data-dummy.js           # Data awal identik dengan database SQL
│   ├── ilustrasi.js            # Ilustrasi SVG alat kesehatan & rumah sakit
│   └── qr.js                   # Generator label QR SVG
├── uploads/sertifikat/         # Direktori unggahan sertifikat tindakan
└── screenshots/                # 22 screenshot fitur lengkap aplikasi
```
