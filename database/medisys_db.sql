-- =====================================================================
--  MEDISYS PORTAL - Sistem Informasi Manajemen Aset & Pemeliharaan Alat Kesehatan
--  RS Cendikia | Basis data MySQL / MariaDB (XAMPP)
--  Import lewat phpMyAdmin > Import > pilih file ini > Go
-- =====================================================================
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+07:00";
SET NAMES utf8mb4;
 
DROP DATABASE IF EXISTS medisys_db;
CREATE DATABASE medisys_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE medisys_db;
 
-- ---------------------------------------------------------------------
-- 1. MASTER DATA
-- ---------------------------------------------------------------------
CREATE TABLE tb_ruangan (
  id_ruangan        INT AUTO_INCREMENT PRIMARY KEY,
  kode_ruangan      VARCHAR(10)  NOT NULL UNIQUE,
  nama_ruangan      VARCHAR(100) NOT NULL,
  gedung            VARCHAR(50)  NOT NULL,
  lantai            VARCHAR(10)  NOT NULL,
  kategori_ruangan  ENUM('Kritis','Tindakan','Penunjang','Rawat Inap') NOT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
 
CREATE TABLE tb_kategori (
  id_kategori    INT AUTO_INCREMENT PRIMARY KEY,
  nama_kategori  VARCHAR(50)  NOT NULL,
  jenis          ENUM('Medis','Non-Medis') NOT NULL,
  keterangan     VARCHAR(150) NULL
) ENGINE=InnoDB;
 
CREATE TABLE tb_vendor (
  id_vendor        INT AUTO_INCREMENT PRIMARY KEY,
  nama_vendor      VARCHAR(100) NOT NULL,
  jenis_layanan    VARCHAR(100) NOT NULL,
  kontak           VARCHAR(50)  NOT NULL,
  email            VARCHAR(100) NULL,
  alamat           VARCHAR(200) NULL,
  no_kontrak       VARCHAR(50)  NULL,
  kontrak_mulai    DATE NULL,
  kontrak_selesai  DATE NULL,
  nilai_kontrak    DECIMAL(15,2) NOT NULL DEFAULT 0
) ENGINE=InnoDB;
 
-- Kelompok penyusutan fiskal (PMK No. 72 Tahun 2023)
CREATE TABLE tb_kelompok_penyusutan (
  id_kelompok          INT AUTO_INCREMENT PRIMARY KEY,
  nama_kelompok        VARCHAR(30)  NOT NULL,
  masa_manfaat_tahun   INT          NOT NULL,
  tarif_garis_lurus    DECIMAL(5,2) NOT NULL,   -- % per tahun
  tarif_saldo_menurun  DECIMAL(5,2) NOT NULL,   -- % per tahun (referensi, tidak dipakai sistem)
  contoh_harta         VARCHAR(200) NULL,
  dasar_hukum          VARCHAR(150) NOT NULL
) ENGINE=InnoDB;
 
CREATE TABLE tb_user (
  id_user       INT AUTO_INCREMENT PRIMARY KEY,
  nip           VARCHAR(20)  NOT NULL UNIQUE,
  nama          VARCHAR(100) NOT NULL,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password      VARCHAR(255) NOT NULL,             -- hash bcrypt (password_hash PHP)
  role          ENUM('Administrator','Teknisi','Supervisor') NOT NULL,
  jabatan       VARCHAR(100) NOT NULL,
  id_ruangan    INT NULL,                          -- wajib untuk Supervisor
  no_hp         VARCHAR(20)  NULL,
  spesialisasi  VARCHAR(100) NULL,                 -- khusus Teknisi
  status_akun   ENUM('Aktif','Nonaktif') NOT NULL DEFAULT 'Aktif',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login    DATETIME NULL,
  CONSTRAINT fk_user_ruangan FOREIGN KEY (id_ruangan) REFERENCES tb_ruangan(id_ruangan)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;
 
CREATE TABLE tb_alat (
  id_alat                     INT AUTO_INCREMENT PRIMARY KEY,
  kode_aset                   VARCHAR(30)  NOT NULL UNIQUE,
  kode_qr                     VARCHAR(100) NOT NULL UNIQUE,   -- token acak isi QR
  nama_alat                   VARCHAR(100) NOT NULL,
  merk                        VARCHAR(60)  NOT NULL,
  tipe_model                  VARCHAR(60)  NOT NULL,
  nomor_seri                  VARCHAR(40)  NOT NULL UNIQUE,
  id_kategori                 INT NOT NULL,
  id_ruangan                  INT NOT NULL,
  id_vendor                   INT NOT NULL,
  id_kelompok                 INT NOT NULL,
  kelas_risiko                ENUM('A','B','C','D') NULL,       -- kelas risiko alkes (Permenkes 62/2017)
  ikon                        VARCHAR(20)  NOT NULL DEFAULT 'monitor',  -- kunci ilustrasi di UI
  tanggal_pembelian           DATE NOT NULL,
  harga_perolehan             DECIMAL(15,2) NOT NULL,
  sumber_dana                 ENUM('APBN','APBD','BLUD','Hibah') NOT NULL,
  status_operasional          ENUM('Layak Pakai','Rusak','Dalam Perbaikan') NOT NULL DEFAULT 'Layak Pakai',
  tanggal_kalibrasi_terakhir  DATE NULL,
  interval_kalibrasi          INT NOT NULL DEFAULT 12,          -- bulan
  keterangan                  TEXT NULL,
  created_by                  INT NULL,
  created_at                  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by                  INT NULL,
  updated_at                  DATETIME NULL,
  CONSTRAINT fk_alat_kategori FOREIGN KEY (id_kategori) REFERENCES tb_kategori(id_kategori) ON UPDATE CASCADE,
  CONSTRAINT fk_alat_ruangan  FOREIGN KEY (id_ruangan)  REFERENCES tb_ruangan(id_ruangan)  ON UPDATE CASCADE,
  CONSTRAINT fk_alat_vendor   FOREIGN KEY (id_vendor)   REFERENCES tb_vendor(id_vendor)    ON UPDATE CASCADE,
  CONSTRAINT fk_alat_kelompok FOREIGN KEY (id_kelompok) REFERENCES tb_kelompok_penyusutan(id_kelompok) ON UPDATE CASCADE,
  CONSTRAINT fk_alat_created  FOREIGN KEY (created_by)  REFERENCES tb_user(id_user) ON DELETE SET NULL,
  CONSTRAINT fk_alat_updated  FOREIGN KEY (updated_by)  REFERENCES tb_user(id_user) ON DELETE SET NULL,
  CONSTRAINT chk_harga CHECK (harga_perolehan > 0),
  CONSTRAINT chk_interval CHECK (interval_kalibrasi BETWEEN 1 AND 24)
) ENGINE=InnoDB;
 
-- ---------------------------------------------------------------------
-- 2. TRANSAKSI
-- ---------------------------------------------------------------------
CREATE TABLE tb_riwayat_penempatan (
  id_penempatan      INT AUTO_INCREMENT PRIMARY KEY,
  id_alat            INT NOT NULL,
  id_ruangan_asal    INT NULL,                -- NULL = penempatan awal
  id_ruangan_tujuan  INT NOT NULL,
  tanggal_pindah     DATE NOT NULL,
  alasan             VARCHAR(200) NULL,
  id_user            INT NULL,
  CONSTRAINT fk_pen_alat   FOREIGN KEY (id_alat) REFERENCES tb_alat(id_alat) ON UPDATE CASCADE,
  CONSTRAINT fk_pen_asal   FOREIGN KEY (id_ruangan_asal) REFERENCES tb_ruangan(id_ruangan) ON UPDATE CASCADE,
  CONSTRAINT fk_pen_tujuan FOREIGN KEY (id_ruangan_tujuan) REFERENCES tb_ruangan(id_ruangan) ON UPDATE CASCADE,
  CONSTRAINT fk_pen_user   FOREIGN KEY (id_user) REFERENCES tb_user(id_user) ON DELETE SET NULL
) ENGINE=InnoDB;
 
CREATE TABLE tb_pengajuan (
  id_pengajuan       INT AUTO_INCREMENT PRIMARY KEY,
  kode_tiket         VARCHAR(20) NOT NULL UNIQUE,
  id_alat            INT NOT NULL,
  id_ruangan         INT NOT NULL,
  id_user            INT NOT NULL,                       -- Supervisor pengaju
  jenis_pengajuan    ENUM('Perbaikan','Kalibrasi Ulang') NOT NULL,
  prioritas          ENUM('Rendah','Sedang','Tinggi','Darurat') NOT NULL DEFAULT 'Sedang',
  deskripsi          TEXT NOT NULL,
  status             ENUM('Menunggu','Didelegasikan','Selesai','Ditolak') NOT NULL DEFAULT 'Menunggu',
  tanggal_pengajuan  DATETIME NOT NULL,
  catatan_admin      VARCHAR(200) NULL,
  CONSTRAINT fk_pgj_alat    FOREIGN KEY (id_alat)    REFERENCES tb_alat(id_alat)       ON UPDATE CASCADE,
  CONSTRAINT fk_pgj_ruangan FOREIGN KEY (id_ruangan) REFERENCES tb_ruangan(id_ruangan) ON UPDATE CASCADE,
  CONSTRAINT fk_pgj_user    FOREIGN KEY (id_user)    REFERENCES tb_user(id_user)       ON UPDATE CASCADE
) ENGINE=InnoDB;
 
-- Laporan dari role Pengguna (tanpa akun - hanya dicatat sebagai log)
CREATE TABLE tb_laporan_pengguna (
  id_laporan     INT AUTO_INCREMENT PRIMARY KEY,
  id_alat        INT NOT NULL,
  nama_pelapor   VARCHAR(100) NOT NULL,
  peran_pelapor  ENUM('Perawat','Dokter','Pasien/Keluarga','Staf Lain') NOT NULL,
  kontak         VARCHAR(30) NULL,
  jenis_masalah  ENUM('Tidak Berfungsi','Alarm/Error','Pembacaan Tidak Akurat','Kebocoran/Fisik','Lainnya') NOT NULL,
  deskripsi      TEXT NOT NULL,
  status         ENUM('Baru','Diteruskan','Selesai') NOT NULL DEFAULT 'Baru',
  id_pengajuan   INT NULL,                -- terisi bila diteruskan menjadi pengajuan
  tanggal_lapor  DATETIME NOT NULL,
  ip_address     VARCHAR(45) NULL,
  CONSTRAINT fk_lap_alat FOREIGN KEY (id_alat) REFERENCES tb_alat(id_alat) ON UPDATE CASCADE,
  CONSTRAINT fk_lap_pgj  FOREIGN KEY (id_pengajuan) REFERENCES tb_pengajuan(id_pengajuan) ON DELETE SET NULL
) ENGINE=InnoDB;
 
CREATE TABLE tb_penugasan (
  id_penugasan     INT AUTO_INCREMENT PRIMARY KEY,
  kode_tugas       VARCHAR(20) NOT NULL UNIQUE,
  id_alat          INT NOT NULL,
  id_teknisi       INT NOT NULL,
  id_admin         INT NOT NULL,
  id_pengajuan     INT NULL,
  id_laporan       INT NULL,
  jenis_tugas      ENUM('Kalibrasi','Perbaikan','Pemeliharaan Preventif') NOT NULL,
  prioritas        ENUM('Rendah','Sedang','Tinggi','Darurat') NOT NULL DEFAULT 'Sedang',
  tanggal_tugas    DATETIME NOT NULL,
  tenggat          DATE NOT NULL,
  status           ENUM('Baru','Dikerjakan','Selesai') NOT NULL DEFAULT 'Baru',
  tanggal_mulai    DATETIME NULL,
  tanggal_selesai  DATETIME NULL,
  catatan          VARCHAR(255) NULL,
  CONSTRAINT fk_tgs_alat    FOREIGN KEY (id_alat)      REFERENCES tb_alat(id_alat) ON UPDATE CASCADE,
  CONSTRAINT fk_tgs_teknisi FOREIGN KEY (id_teknisi)   REFERENCES tb_user(id_user) ON UPDATE CASCADE,
  CONSTRAINT fk_tgs_admin   FOREIGN KEY (id_admin)     REFERENCES tb_user(id_user) ON UPDATE CASCADE,
  CONSTRAINT fk_tgs_pgj     FOREIGN KEY (id_pengajuan) REFERENCES tb_pengajuan(id_pengajuan) ON DELETE SET NULL,
  CONSTRAINT fk_tgs_lap     FOREIGN KEY (id_laporan)   REFERENCES tb_laporan_pengguna(id_laporan) ON DELETE SET NULL
) ENGINE=InnoDB;
 
CREATE TABLE tb_kalibrasi_maintenance (
  id_kalibrasi         INT AUTO_INCREMENT PRIMARY KEY,
  id_alat              INT NOT NULL,
  id_teknisi           INT NOT NULL,
  id_penugasan         INT NULL,
  jenis_tindakan       ENUM('Kalibrasi','Perbaikan','Pemeliharaan Preventif') NOT NULL,
  tanggal_pelaksanaan  DATETIME NOT NULL,
  lokasi_koordinat     VARCHAR(100) NOT NULL,       -- "lat,lng" hasil verifikasi GPS
  jarak_dari_rs_m      INT NOT NULL DEFAULT 0,
  hasil                TEXT NOT NULL,
  status_hasil         ENUM('Laik Pakai','Laik Pakai dengan Catatan','Tidak Laik') NOT NULL,
  biaya                DECIMAL(15,2) NOT NULL DEFAULT 0,  -- beban pemeliharaan (TIDAK disusutkan)
  durasi_jam           DECIMAL(5,1) NOT NULL DEFAULT 0,
  no_sertifikat        VARCHAR(50) NULL,
  file_sertifikat      VARCHAR(255) NULL,
  created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_kal_alat    FOREIGN KEY (id_alat)      REFERENCES tb_alat(id_alat) ON UPDATE CASCADE,
  CONSTRAINT fk_kal_teknisi FOREIGN KEY (id_teknisi)   REFERENCES tb_user(id_user) ON UPDATE CASCADE,
  CONSTRAINT fk_kal_tugas   FOREIGN KEY (id_penugasan) REFERENCES tb_penugasan(id_penugasan) ON DELETE SET NULL,
  CONSTRAINT chk_jarak CHECK (jarak_dari_rs_m <= 300)       -- geofence radius RS
) ENGINE=InnoDB;
 
-- ---------------------------------------------------------------------
-- 3. LOG & NOTIFIKASI
-- ---------------------------------------------------------------------
CREATE TABLE tb_notifikasi (
  id_notifikasi  INT AUTO_INCREMENT PRIMARY KEY,
  id_user        INT NOT NULL,
  judul          VARCHAR(100) NOT NULL,
  pesan          VARCHAR(255) NOT NULL,
  tipe           ENUM('Tugas','Pengajuan','Kalibrasi','Laporan','Sistem') NOT NULL,
  dibaca         TINYINT(1) NOT NULL DEFAULT 0,
  created_at     DATETIME NOT NULL,
  CONSTRAINT fk_ntf_user FOREIGN KEY (id_user) REFERENCES tb_user(id_user) ON DELETE CASCADE
) ENGINE=InnoDB;
 
CREATE TABLE tb_log_scan (
  id_scan         INT AUTO_INCREMENT PRIMARY KEY,
  id_alat         INT NOT NULL,
  id_user         INT NULL,                 -- NULL = Pengguna tanpa akun
  peran_pemindai  ENUM('Pengguna','Teknisi','Supervisor','Administrator') NOT NULL,
  waktu_scan      DATETIME NOT NULL,
  ip_address      VARCHAR(45) NULL,
  perangkat       VARCHAR(60) NULL,
  CONSTRAINT fk_scan_alat FOREIGN KEY (id_alat) REFERENCES tb_alat(id_alat) ON UPDATE CASCADE,
  CONSTRAINT fk_scan_user FOREIGN KEY (id_user) REFERENCES tb_user(id_user) ON DELETE SET NULL
) ENGINE=InnoDB;
 
CREATE TABLE tb_log_aktivitas (
  id_log         INT AUTO_INCREMENT PRIMARY KEY,
  id_user        INT NULL,
  aksi           ENUM('LOGIN','LOGOUT','TAMBAH','UBAH','HAPUS','EXPORT','SCAN') NOT NULL,
  nama_tabel     VARCHAR(50) NOT NULL,
  id_record      INT NULL,
  nilai_sebelum  TEXT NULL,      -- JSON
  nilai_sesudah  TEXT NULL,      -- JSON
  waktu          DATETIME NOT NULL,
  ip_address     VARCHAR(45) NULL,
  CONSTRAINT fk_log_user FOREIGN KEY (id_user) REFERENCES tb_user(id_user) ON DELETE SET NULL
) ENGINE=InnoDB;
 
-- Indeks untuk query dashboard
CREATE INDEX idx_alat_status   ON tb_alat(status_operasional);
CREATE INDEX idx_kal_tanggal   ON tb_kalibrasi_maintenance(tanggal_pelaksanaan);
CREATE INDEX idx_tgs_status    ON tb_penugasan(status);
CREATE INDEX idx_pgj_status    ON tb_pengajuan(status);
CREATE INDEX idx_log_waktu     ON tb_log_aktivitas(waktu);
 
-- ---------------------------------------------------------------------
-- 4. DATA DUMMY (identik dengan data di aplikasi)
-- ---------------------------------------------------------------------
 
-- tb_ruangan (7 baris)
INSERT INTO tb_ruangan (id_ruangan, kode_ruangan, nama_ruangan, gedung, lantai, kategori_ruangan, created_at) VALUES
(1, 'ICU', 'Intensive Care Unit (ICU)', 'Gedung A', '2', 'Kritis', '2024-01-02 08:00:00'),
(2, 'IGD', 'Instalasi Gawat Darurat (IGD)', 'Gedung A', '1', 'Kritis', '2024-01-02 08:00:00'),
(3, 'IBS', 'Instalasi Bedah Sentral (Kamar Operasi)', 'Gedung A', '3', 'Tindakan', '2024-01-02 08:00:00'),
(4, 'RAD', 'Instalasi Radiologi', 'Gedung B', '1', 'Penunjang', '2024-01-02 08:00:00'),
(5, 'LAB', 'Laboratorium Klinik', 'Gedung B', '2', 'Penunjang', '2024-01-02 08:00:00'),
(6, 'MLT', 'Rawat Inap Melati', 'Gedung C', '2', 'Rawat Inap', '2024-01-02 08:00:00'),
(7, 'HD', 'Unit Hemodialisa', 'Gedung C', '1', 'Tindakan', '2024-01-02 08:00:00');
 
-- tb_kategori (7 baris)
INSERT INTO tb_kategori (id_kategori, nama_kategori, jenis, keterangan) VALUES
(1, 'Elektromedik Diagnostik', 'Medis', 'Alat pemantau & diagnosis fisiologis pasien'),
(2, 'Elektromedik Terapi & Life Support', 'Medis', 'Alat penunjang hidup dan terapi'),
(3, 'Radiologi & Imaging', 'Medis', 'Alat pencitraan medis'),
(4, 'Laboratorium', 'Medis', 'Alat pemeriksaan spesimen & keamanan hayati'),
(5, 'Peralatan Kamar Operasi', 'Medis', 'Peralatan pendukung tindakan bedah'),
(6, 'Furnitur Pasien', 'Non-Medis', 'Tempat tidur dan furnitur logam'),
(7, 'Utilitas & Teknologi Informasi', 'Non-Medis', 'AC, komputer, pengolahan air');
 
-- tb_vendor (5 baris)
INSERT INTO tb_vendor (id_vendor, nama_vendor, jenis_layanan, kontak, email, alamat, no_kontrak, kontrak_mulai, kontrak_selesai, nilai_kontrak) VALUES
(1, 'PT Sinar Medika Nusantara', 'Distributor & servis elektromedik', '031-5990112', 'service@sinarmedika.co.id', 'Jl. Raya Kertajaya Indah No. 18, Surabaya', 'KTR/IPSRS/2025/014', '2025-01-01', '2027-12-31', 185000000),
(2, 'PT Graha Teknologi Imaging', 'Distributor & servis radiologi dan TI', '031-8471230', 'support@grahaimaging.co.id', 'Jl. Ahmad Yani No. 211, Surabaya', 'KTR/IPSRS/2024/031', '2024-07-01', '2026-12-31', 240000000),
(3, 'PT Kalibra Teknik Indonesia', 'Jasa kalibrasi & uji fungsi terakreditasi', '031-7321456', 'order@kalibra.co.id', 'Jl. Rungkut Industri III No. 5, Surabaya', 'KTR/IPSRS/2026/002', '2026-01-01', '2026-12-31', 96000000),
(4, 'PT Labindo Diagnostika', 'Distributor & servis alat laboratorium', '031-5678990', 'cs@labindo.co.id', 'Jl. Manyar Kertoarjo No. 77, Surabaya', 'KTR/IPSRS/2025/022', '2025-04-01', '2027-03-31', 72000000),
(5, 'CV Sejuk Abadi Teknik', 'Servis AC & utilitas gedung', '0812-3344-5566', 'sejukabadi@gmail.com', 'Jl. Keputih Tegal No. 9, Surabaya', 'KTR/IPSRS/2026/009', '2026-02-01', '2027-01-31', 36000000);
 
-- tb_kelompok_penyusutan (4 baris)
INSERT INTO tb_kelompok_penyusutan (id_kelompok, nama_kelompok, masa_manfaat_tahun, tarif_garis_lurus, tarif_saldo_menurun, contoh_harta, dasar_hukum) VALUES
(1, 'Kelompok 1', 4, 25.0, 50.0, 'Komputer, laptop, printer, mebel kayu', 'PMK No. 72 Tahun 2023 Pasal 2 ayat (3) & Lampiran'),
(2, 'Kelompok 2', 8, 12.5, 25.0, 'Mebel & peralatan logam, AC, kipas angin', 'PMK No. 72 Tahun 2023 Pasal 2 ayat (3) & Lampiran'),
(3, 'Kelompok 3', 16, 6.25, 12.5, 'Harta yang tidak tercantum di Lampiran PMK (termasuk alat kesehatan)', 'PMK No. 72 Tahun 2023 Pasal 2 ayat (3) & Lampiran'),
(4, 'Kelompok 4', 20, 5.0, 10.0, 'Mesin & peralatan berat tertentu', 'PMK No. 72 Tahun 2023 Pasal 2 ayat (3) & Lampiran');
 
-- tb_user (13 baris)
INSERT INTO tb_user (id_user, nip, nama, username, email, password, role, jabatan, id_ruangan, no_hp, spesialisasi, status_akun, created_at, last_login) VALUES
(1, '198203142008011003', 'Dedi Prasetyo, S.T.', 'admin.dedi', 'dedi.prasetyo@rscendikia.id', '$2y$10$bO/.iwkXb1QtsgntSh8Dn.hp73Eo2zbuE4Q163pRsdZXWlX0YE2Ve', 'Administrator', 'Kepala Instalasi IPSRS', NULL, '0812-3010-1101', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-21 07:45:12'),
(2, '198907252014022001', 'Rina Kartikasari, S.E., Ak.', 'admin.rina', 'rina.kartikasari@rscendikia.id', '$2y$10$bO/.iwkXb1QtsgntSh8Dn.hp73Eo2zbuE4Q163pRsdZXWlX0YE2Ve', 'Administrator', 'Staf Pengelola Aset & Keuangan', NULL, '0812-3010-1102', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-20 13:02:40'),
(3, '199104092015031002', 'Budi Santoso, A.Md.T.', 'teknisi.budi', 'budi.santoso@rscendikia.id', '$2y$10$FBppBejA9ApsB8dt76SglOMsJ.33j.TKKEymQ/9CuPxKr5bfM/0Bq', 'Teknisi', 'Teknisi Elektromedis', NULL, '0813-3020-2201', 'Life Support & Monitoring', 'Aktif', '2024-01-02 08:30:00', '2026-11-21 07:58:03'),
(4, '199306172017011004', 'Fajar Nugroho, S.Tr.T.', 'teknisi.fajar', 'fajar.nugroho@rscendikia.id', '$2y$10$FBppBejA9ApsB8dt76SglOMsJ.33j.TKKEymQ/9CuPxKr5bfM/0Bq', 'Teknisi', 'Teknisi Elektromedis', NULL, '0813-3020-2202', 'Radiologi, Bedah & TI', 'Aktif', '2024-01-02 08:30:00', '2026-11-21 08:05:44'),
(5, '199502112019022003', 'Sari Wulandari, A.Md.T.', 'teknisi.sari', 'sari.wulandari@rscendikia.id', '$2y$10$FBppBejA9ApsB8dt76SglOMsJ.33j.TKKEymQ/9CuPxKr5bfM/0Bq', 'Teknisi', 'Teknisi Elektromedis', NULL, '0813-3020-2203', 'Alat Laboratorium', 'Aktif', '2024-01-02 08:30:00', '2026-11-21 08:11:09'),
(6, '198811302012011005', 'Agus Hermawan', 'teknisi.agus', 'agus.hermawan@rscendikia.id', '$2y$10$FBppBejA9ApsB8dt76SglOMsJ.33j.TKKEymQ/9CuPxKr5bfM/0Bq', 'Teknisi', 'Teknisi Sarana & Utilitas', NULL, '0813-3020-2204', 'Hemodialisa, Utilitas & Furnitur', 'Aktif', '2024-01-02 08:30:00', '2026-11-20 15:20:31'),
(7, '198705212010012002', 'Ns. Maya Lestari, S.Kep.', 'spv.icu', 'maya.lestari@rscendikia.id', '$2y$10$8TTSSoZQM8RBB94GFGQyte7SkG8DwjJt5mIAEHR0VpDjE/H9FUx1m', 'Supervisor', 'Kepala Ruangan ICU', 1, '0857-3030-3301', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-21 07:30:55'),
(8, '198602142009011006', 'Ns. Hendra Gunawan, S.Kep.', 'spv.igd', 'hendra.gunawan@rscendikia.id', '$2y$10$8TTSSoZQM8RBB94GFGQyte7SkG8DwjJt5mIAEHR0VpDjE/H9FUx1m', 'Supervisor', 'Kepala Ruangan IGD', 2, '0857-3030-3302', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-20 19:42:18'),
(9, '198809082011012004', 'Ns. Dewi Anggraini, S.Kep.', 'spv.ibs', 'dewi.anggraini@rscendikia.id', '$2y$10$8TTSSoZQM8RBB94GFGQyte7SkG8DwjJt5mIAEHR0VpDjE/H9FUx1m', 'Supervisor', 'Kepala Ruangan IBS', 3, '0857-3030-3303', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-21 06:55:27'),
(10, '198412012008011007', 'Rudi Hartono, A.Md.Rad.', 'spv.rad', 'rudi.hartono@rscendikia.id', '$2y$10$8TTSSoZQM8RBB94GFGQyte7SkG8DwjJt5mIAEHR0VpDjE/H9FUx1m', 'Supervisor', 'Kepala Ruangan Radiologi', 4, '0857-3030-3304', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-19 10:14:02'),
(11, '199001162013022005', 'Lina Marlina, A.Md.A.K.', 'spv.lab', 'lina.marlina@rscendikia.id', '$2y$10$8TTSSoZQM8RBB94GFGQyte7SkG8DwjJt5mIAEHR0VpDjE/H9FUx1m', 'Supervisor', 'Kepala Ruangan Laboratorium', 5, '0857-3030-3305', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-21 08:20:47'),
(12, '199207232016022006', 'Ns. Putri Rahayu, S.Kep.', 'spv.melati', 'putri.rahayu@rscendikia.id', '$2y$10$8TTSSoZQM8RBB94GFGQyte7SkG8DwjJt5mIAEHR0VpDjE/H9FUx1m', 'Supervisor', 'Kepala Ruangan Melati', 6, '0857-3030-3306', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-21 07:12:36'),
(13, '199011052014011008', 'Ns. Yoga Pratama, S.Kep.', 'spv.hd', 'yoga.pratama@rscendikia.id', '$2y$10$8TTSSoZQM8RBB94GFGQyte7SkG8DwjJt5mIAEHR0VpDjE/H9FUx1m', 'Supervisor', 'Kepala Ruangan Hemodialisa', 7, '0857-3030-3307', NULL, 'Aktif', '2024-01-02 08:30:00', '2026-11-18 09:40:11');
 
-- tb_alat (20 baris)
INSERT INTO tb_alat (id_alat, kode_aset, kode_qr, nama_alat, merk, tipe_model, nomor_seri, id_kategori, id_ruangan, id_vendor, id_kelompok, kelas_risiko, ikon, tanggal_pembelian, harga_perolehan, sumber_dana, status_operasional, tanggal_kalibrasi_terakhir, interval_kalibrasi, keterangan, created_by, created_at, updated_by, updated_at) VALUES
(1, 'RSC/ICU/2021/001', 'MDS-HWGQ496RAF', 'Ventilator', 'Hamilton Medical', 'Hamilton-C3', 'HA21216115', 2, 1, 1, 3, 'C', 'ventilator', '2021-03-15', 650000000, 'APBD', 'Layak Pakai', '2026-08-11', 6, NULL, 1, '2021-03-15 10:00:00', NULL, NULL),
(2, 'RSC/ICU/2022/002', 'MDS-UG6A9WP3SY', 'Patient Monitor', 'Mindray', 'BeneVision N12', 'MI22473960', 1, 1, 1, 3, 'B', 'monitor', '2022-07-04', 185000000, 'BLUD', 'Layak Pakai', '2025-12-05', 12, NULL, 1, '2022-07-04 10:00:00', NULL, NULL),
(3, 'RSC/ICU/2023/003', 'MDS-2EXFUU7KVB', 'Syringe Pump', 'B. Braun', 'Perfusor Space', 'B23988976', 2, 1, 1, 3, 'C', 'syringe', '2023-02-20', 28000000, 'BLUD', 'Layak Pakai', '2026-03-10', 12, NULL, 1, '2023-02-20 10:00:00', NULL, NULL),
(4, 'RSC/IGD/2020/004', 'MDS-ZZ75F39H59', 'Defibrillator', 'ZOLL', 'R Series Plus', 'ZO20517488', 2, 2, 3, 3, 'C', 'defib', '2020-09-01', 245000000, 'APBD', 'Layak Pakai', '2026-08-14', 6, NULL, 1, '2020-09-01 10:00:00', NULL, NULL),
(5, 'RSC/IGD/2022/005', 'MDS-S48BQJDG58', 'Suction Pump Portable', 'Yuwell', '7E-A', 'YU22249330', 2, 2, 1, 3, 'B', 'suction', '2022-01-10', 9500000, 'BLUD', 'Layak Pakai', '2025-10-30', 12, NULL, 1, '2022-01-10 10:00:00', NULL, NULL),
(6, 'RSC/IGD/2019/006', 'MDS-8QH78S3V83', 'Elektrokardiograf (EKG) 12 Lead', 'Fukuda Denshi', 'Cardimax FX-8322', 'FU19554103', 1, 2, 3, 3, 'B', 'ekg', '2019-11-18', 95000000, 'APBD', 'Layak Pakai', '2026-02-20', 12, NULL, 1, '2019-11-18 10:00:00', NULL, NULL),
(7, 'RSC/IBS/2018/007', 'MDS-NUTACK79ZN', 'Mesin Anestesi', 'Draeger', 'Fabius Plus', 'DR18372745', 2, 3, 1, 3, 'C', 'anestesi', '2018-05-22', 780000000, 'APBN', 'Layak Pakai', '2026-07-08', 6, NULL, 1, '2018-05-22 10:00:00', NULL, NULL),
(8, 'RSC/IBS/2021/008', 'MDS-9795CUW7G6', 'Electrosurgical Unit (ESU)', 'Medtronic', 'Valleylab FX8', 'ME21822818', 2, 3, 3, 3, 'C', 'esu', '2021-10-11', 320000000, 'APBD', 'Rusak', '2026-01-15', 12, NULL, 1, '2021-10-11 10:00:00', NULL, NULL),
(9, 'RSC/IBS/2021/009', 'MDS-S6M58ET9ZG', 'Lampu Operasi LED', 'Mindray', 'HyLED 7700', 'MI21304038', 5, 3, 1, 3, 'A', 'lampu', '2021-10-11', 210000000, 'APBD', 'Layak Pakai', '2026-01-15', 12, NULL, 1, '2021-10-11 10:00:00', NULL, NULL),
(10, 'RSC/RAD/2022/010', 'MDS-4K6AFA6FNR', 'USG 4D', 'Mindray', 'DC-70', 'MI22226687', 3, 4, 1, 3, 'B', 'usg', '2022-12-01', 950000000, 'APBN', 'Layak Pakai', '2025-12-12', 12, NULL, 1, '2022-12-01 10:00:00', NULL, NULL),
(11, 'RSC/RAD/2019/011', 'MDS-CTYKAW9JQ8', 'X-Ray Mobile', 'Shimadzu', 'MobileDaRt Evolution MX8', 'SH19716494', 3, 4, 2, 3, 'C', 'xray', '2019-04-02', 1850000000, 'APBN', 'Dalam Perbaikan', '2026-04-20', 12, NULL, 1, '2019-04-02 10:00:00', NULL, NULL),
(12, 'RSC/RAD/2024/012', 'MDS-JUF4LJV42K', 'Workstation PACS', 'Dell', 'Precision 3660 Tower', 'DE24645291', 7, 4, 2, 1, NULL, 'komputer', '2024-01-08', 45000000, 'BLUD', 'Layak Pakai', '2026-07-10', 6, NULL, 1, '2024-01-08 10:00:00', NULL, NULL),
(13, 'RSC/LAB/2020/013', 'MDS-N2AG2EDYYB', 'Hematology Analyzer', 'Sysmex', 'XN-350', 'SY20126824', 4, 5, 4, 3, 'B', 'analyzer', '2020-06-15', 480000000, 'APBD', 'Layak Pakai', '2026-06-02', 12, NULL, 1, '2020-06-15 10:00:00', NULL, NULL),
(14, 'RSC/LAB/2021/014', 'MDS-8WV6WH97LK', 'Sentrifus', 'Hettich', 'EBA 200', 'HE21719982', 4, 5, 4, 3, 'A', 'sentrifus', '2021-08-23', 22000000, 'BLUD', 'Layak Pakai', '2025-11-05', 12, NULL, 1, '2021-08-23 10:00:00', NULL, NULL),
(15, 'RSC/LAB/2023/015', 'MDS-P5X7QE3CNM', 'Biosafety Cabinet Kelas II', 'Esco', 'Airstream AC2-4S8', 'ES23147434', 4, 5, 4, 3, 'A', 'bsc', '2023-05-17', 175000000, 'BLUD', 'Layak Pakai', '2026-05-29', 12, NULL, 1, '2023-05-17 10:00:00', NULL, NULL),
(16, 'RSC/MLT/2023/016', 'MDS-D6N8BJPJLM', 'Infusion Pump', 'Terumo', 'TE-LM800', 'TE23508914', 2, 6, 1, 3, 'C', 'infus', '2023-09-04', 32000000, 'BLUD', 'Rusak', '2026-04-11', 12, NULL, 1, '2023-09-04 10:00:00', NULL, NULL),
(17, 'RSC/MLT/2022/017', 'MDS-T54F2VMYMS', 'Bed Pasien Elektrik 3 Motor', 'Paramount Bed', 'Electric 3-Motor', 'PA22586450', 6, 6, 1, 2, NULL, 'bed', '2022-03-14', 38000000, 'APBD', 'Layak Pakai', '2026-09-02', 6, NULL, 1, '2022-03-14 10:00:00', NULL, NULL),
(18, 'RSC/MLT/2021/018', 'MDS-94U7MW86HT', 'AC Split 2 PK', 'Daikin', 'FTKC50', 'DA21955797', 7, 6, 5, 2, NULL, 'ac', '2021-06-07', 12500000, 'BLUD', 'Dalam Perbaikan', '2026-06-05', 6, NULL, 1, '2021-06-07 10:00:00', NULL, NULL),
(19, 'RSC/HD/2022/019', 'MDS-GPQAF7X4MB', 'Mesin Hemodialisa', 'Nipro', 'Surdial X', 'NI22469046', 2, 7, 3, 3, 'C', 'hd', '2022-10-03', 385000000, 'APBN', 'Layak Pakai', '2026-09-18', 6, NULL, 1, '2022-10-03 10:00:00', NULL, NULL),
(20, 'RSC/HD/2022/020', 'MDS-LYPHTPUTJG', 'Sistem RO Water Treatment', 'Puretech', 'RO-HD 1000 LPH', 'PU22919504', 7, 7, 1, 3, NULL, 'ro', '2022-10-03', 225000000, 'APBN', 'Layak Pakai', '2026-08-20', 6, NULL, 1, '2022-10-03 10:00:00', NULL, NULL);
 
-- tb_riwayat_penempatan (23 baris)
INSERT INTO tb_riwayat_penempatan (id_penempatan, id_alat, id_ruangan_asal, id_ruangan_tujuan, tanggal_pindah, alasan, id_user) VALUES
(1, 7, NULL, 3, '2018-05-22', 'Penempatan awal setelah pengadaan', 1),
(2, 11, NULL, 4, '2019-04-02', 'Penempatan awal setelah pengadaan', 1),
(3, 6, NULL, 2, '2019-11-18', 'Penempatan awal setelah pengadaan', 1),
(4, 13, NULL, 5, '2020-06-15', 'Penempatan awal setelah pengadaan', 1),
(5, 4, NULL, 2, '2020-09-01', 'Penempatan awal setelah pengadaan', 1),
(6, 1, NULL, 1, '2021-03-15', 'Penempatan awal setelah pengadaan', 1),
(7, 18, NULL, 6, '2021-06-07', 'Penempatan awal setelah pengadaan', 1),
(8, 14, NULL, 5, '2021-08-23', 'Penempatan awal setelah pengadaan', 1),
(9, 8, NULL, 3, '2021-10-11', 'Penempatan awal setelah pengadaan', 1),
(10, 9, NULL, 3, '2021-10-11', 'Penempatan awal setelah pengadaan', 1),
(11, 5, NULL, 1, '2022-01-10', 'Penempatan awal setelah pengadaan', 1),
(12, 17, NULL, 2, '2022-03-14', 'Penempatan awal setelah pengadaan', 1),
(13, 2, NULL, 1, '2022-07-04', 'Penempatan awal setelah pengadaan', 1),
(14, 19, NULL, 7, '2022-10-03', 'Penempatan awal setelah pengadaan', 1),
(15, 20, NULL, 7, '2022-10-03', 'Penempatan awal setelah pengadaan', 1),
(16, 10, NULL, 4, '2022-12-01', 'Penempatan awal setelah pengadaan', 1),
(17, 3, NULL, 2, '2023-02-20', 'Penempatan awal setelah pengadaan', 1),
(18, 15, NULL, 5, '2023-05-17', 'Penempatan awal setelah pengadaan', 1),
(19, 17, 2, 6, '2023-08-14', 'Dipindah dari IGD ke Rawat Inap Melati', 1),
(20, 16, NULL, 6, '2023-09-04', 'Penempatan awal setelah pengadaan', 1),
(21, 12, NULL, 4, '2024-01-08', 'Penempatan awal setelah pengadaan', 1),
(22, 3, 2, 1, '2024-02-05', 'Kebutuhan syringe pump di ICU meningkat', 1),
(23, 5, 1, 2, '2025-01-20', 'Dipindah ke IGD sebagai unit cadangan resusitasi', 1);
 
-- tb_pengajuan (16 baris)
INSERT INTO tb_pengajuan (id_pengajuan, kode_tiket, id_alat, id_ruangan, id_user, jenis_pengajuan, prioritas, deskripsi, status, tanggal_pengajuan, catatan_admin) VALUES
(1, 'PGJ-2503-0001', 4, 2, 8, 'Perbaikan', 'Tinggi', 'Baterai cepat habis, indikator baterai merah', 'Selesai', '2025-03-01 03:40:00', 'Didelegasikan ke teknisi terkait'),
(2, 'PGJ-2506-0002', 10, 4, 10, 'Perbaikan', 'Sedang', 'Muncul garis hitam vertikal pada citra probe konveks', 'Selesai', '2025-06-21 23:50:00', 'Didelegasikan ke teknisi terkait'),
(3, 'PGJ-2508-0003', 1, 1, 7, 'Perbaikan', 'Tinggi', 'Alarm flow sensor muncul berulang saat pemakaian', 'Selesai', '2025-08-11 02:20:00', 'Didelegasikan ke teknisi terkait'),
(4, 'PGJ-2509-0004', 13, 5, 11, 'Perbaikan', 'Tinggi', 'Error aspirasi reagen, hasil tidak keluar', 'Selesai', '2025-09-06 22:40:00', 'Didelegasikan ke teknisi terkait'),
(5, 'PGJ-2510-0005', 17, 6, 12, 'Perbaikan', 'Rendah', 'Sandaran punggung tidak bisa naik', 'Selesai', '2025-10-17 17:40:00', 'Didelegasikan ke teknisi terkait'),
(6, 'PGJ-2511-0006', 11, 4, 10, 'Perbaikan', 'Tinggi', 'Kolimator tidak dapat diatur', 'Selesai', '2025-11-08 13:30:00', 'Didelegasikan ke teknisi terkait'),
(7, 'PGJ-2511-0007', 18, 6, 12, 'Perbaikan', 'Rendah', 'AC tidak dingin', 'Selesai', '2025-11-13 22:00:00', 'Didelegasikan ke teknisi terkait'),
(8, 'PGJ-2511-0008', 16, 6, 12, 'Perbaikan', 'Sedang', 'Alarm oklusi palsu', 'Selesai', '2025-11-28 20:30:00', 'Didelegasikan ke teknisi terkait'),
(9, 'PGJ-2602-0009', 19, 7, 13, 'Perbaikan', 'Darurat', 'Alarm konduktivitas di luar batas', 'Selesai', '2026-02-11 02:10:00', 'Didelegasikan ke teknisi terkait'),
(10, 'PGJ-2604-0010', 5, 2, 8, 'Perbaikan', 'Sedang', 'Daya hisap lemah', 'Selesai', '2026-04-04 22:50:00', 'Didelegasikan ke teknisi terkait'),
(11, 'PGJ-2605-0011', 2, 1, 7, 'Perbaikan', 'Sedang', 'SpO2 tidak terbaca pada beberapa pasien', 'Selesai', '2026-05-17 21:20:00', 'Didelegasikan ke teknisi terkait'),
(12, 'PGJ-2611-0012', 11, 4, 10, 'Perbaikan', 'Tinggi', 'Detektor menampilkan error E-207, tidak bisa melakukan eksposi', 'Didelegasikan', '2026-11-11 10:25:00', 'Didelegasikan ke teknisi terkait'),
(13, 'PGJ-2611-0013', 14, 5, 11, 'Kalibrasi Ulang', 'Sedang', 'Jadwal kalibrasi tahunan sudah lewat, mohon dikalibrasi ulang', 'Didelegasikan', '2026-11-10 09:05:00', 'Didelegasikan ke teknisi terkait'),
(14, 'PGJ-2611-0014', 18, 6, 12, 'Perbaikan', 'Sedang', 'AC kamar 204 tidak dingin dan air menetes ke lantai', 'Didelegasikan', '2026-11-18 08:40:00', 'Didelegasikan ke teknisi terkait'),
(15, 'PGJ-2611-0015', 8, 3, 9, 'Perbaikan', 'Darurat', 'ESU tidak mengeluarkan daya pada mode coagulation, operasi dialihkan ke ESU cadangan', 'Menunggu', '2026-11-19 14:15:00', NULL),
(16, 'PGJ-2611-0016', 16, 6, 12, 'Perbaikan', 'Tinggi', 'Alarm oklusi terus berbunyi walau selang tidak tertekuk', 'Menunggu', '2026-11-20 11:30:00', NULL);
 
-- tb_laporan_pengguna (8 baris)
INSERT INTO tb_laporan_pengguna (id_laporan, id_alat, nama_pelapor, peran_pelapor, kontak, jenis_masalah, deskripsi, status, id_pengajuan, tanggal_lapor, ip_address) VALUES
(1, 16, 'Sr. Wulan', 'Perawat', '0819-1111-2201', 'Alarm/Error', 'Alarm oklusi bunyi terus padahal selang lurus', 'Diteruskan', 16, '2026-11-20 10:52:00', '10.10.7.50'),
(2, 8, 'Sr. Anisa', 'Perawat', '0819-1111-2202', 'Tidak Berfungsi', 'ESU tidak keluar daya saat mode coag', 'Diteruskan', 15, '2026-11-19 13:48:00', '10.10.4.141'),
(3, 18, 'Bapak Slamet (keluarga pasien)', 'Pasien/Keluarga', '0857-2222-3301', 'Kebocoran/Fisik', 'AC kamar 204 menetes dan tidak dingin', 'Diteruskan', 14, '2026-11-17 21:10:00', '10.10.2.105'),
(4, 11, 'Arif (radiografer)', 'Staf Lain', '0819-1111-2203', 'Alarm/Error', 'Muncul error E-207 di layar detektor', 'Diteruskan', 12, '2026-11-11 09:58:00', '10.10.1.149'),
(5, 9, 'dr. Ratna, Sp.B', 'Dokter', '0811-3333-4401', 'Tidak Berfungsi', 'Satu modul LED berkedip saat operasi', 'Baru', NULL, '2026-11-21 07:20:00', '10.10.1.35'),
(6, 2, 'Sr. Fitri', 'Perawat', '0819-1111-2204', 'Pembacaan Tidak Akurat', 'SpO2 tidak terbaca pada pasien bed 3', 'Selesai', 11, '2026-05-15 22:15:00', '10.10.1.65'),
(7, 5, 'Br. Yusuf', 'Perawat', '0819-1111-2205', 'Tidak Berfungsi', 'Daya hisap suction lemah', 'Selesai', 10, '2026-04-03 19:40:00', '10.10.4.41'),
(8, 17, 'Ibu Sumarni (keluarga pasien)', 'Pasien/Keluarga', '0857-2222-3302', 'Kebocoran/Fisik', 'Sandaran tempat tidur tidak bisa dinaikkan', 'Selesai', 5, '2025-10-17 16:05:00', '10.10.4.163');
 
-- tb_penugasan (95 baris)
INSERT INTO tb_penugasan (id_penugasan, kode_tugas, id_alat, id_teknisi, id_admin, id_pengajuan, id_laporan, jenis_tugas, prioritas, tanggal_tugas, tenggat, status, tanggal_mulai, tanggal_selesai, catatan) VALUES
(1, 'TGS-2401-0001', 7, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-01-04 11:20:00', '2024-01-06', 'Selesai', '2024-01-08 08:20:00', '2024-01-08 12:20:00', NULL),
(2, 'TGS-2401-0002', 8, 4, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-01-12 09:50:00', '2024-01-26', 'Selesai', '2024-01-15 07:50:00', '2024-01-15 10:50:00', NULL),
(3, 'TGS-2401-0003', 9, 4, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-01-13 14:20:00', '2024-01-27', 'Selesai', '2024-01-15 12:20:00', '2024-01-15 14:20:00', NULL),
(4, 'TGS-2402-0004', 1, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-02-07 11:40:00', '2024-02-21', 'Selesai', '2024-02-11 11:40:00', '2024-02-11 14:40:00', NULL),
(5, 'TGS-2402-0005', 4, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-02-07 14:20:00', '2024-02-21', 'Selesai', '2024-02-14 11:20:00', '2024-02-14 15:20:00', NULL),
(6, 'TGS-2402-0006', 6, 3, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-02-14 11:50:00', '2024-02-28', 'Selesai', '2024-02-20 08:50:00', '2024-02-20 12:50:00', NULL),
(7, 'TGS-2402-0007', 20, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2024-02-12 11:40:00', '2024-02-26', 'Selesai', '2024-02-20 10:40:00', '2024-02-20 11:40:00', NULL),
(8, 'TGS-2402-0008', 17, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2024-02-28 11:10:00', '2024-03-13', 'Selesai', '2024-03-02 08:10:00', '2024-03-02 11:10:00', NULL),
(9, 'TGS-2403-0009', 3, 3, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-03-06 12:40:00', '2024-03-08', 'Selesai', '2024-03-10 09:40:00', '2024-03-10 12:40:00', NULL),
(10, 'TGS-2403-0010', 19, 6, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-03-13 13:40:00', '2024-03-27', 'Selesai', '2024-03-18 11:40:00', '2024-03-18 14:40:00', NULL),
(11, 'TGS-2404-0011', 16, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-04-09 09:10:00', '2024-04-23', 'Selesai', '2024-04-11 09:10:00', '2024-04-11 12:10:00', NULL),
(12, 'TGS-2404-0012', 11, 4, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-04-18 12:10:00', '2024-05-02', 'Selesai', '2024-04-20 11:10:00', '2024-04-20 13:10:00', NULL),
(13, 'TGS-2405-0013', 15, 5, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-05-27 11:50:00', '2024-05-27', 'Selesai', '2024-05-29 11:50:00', '2024-05-29 13:50:00', NULL),
(14, 'TGS-2405-0014', 13, 5, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-05-30 08:10:00', '2024-06-13', 'Selesai', '2024-06-02 09:10:00', '2024-06-02 10:10:00', NULL),
(15, 'TGS-2405-0015', 18, 6, 2, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2024-05-29 11:00:00', '2024-06-12', 'Selesai', '2024-06-05 13:00:00', '2024-06-05 14:00:00', NULL),
(16, 'TGS-2406-0016', 7, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-06-29 09:50:00', '2024-07-07', 'Selesai', '2024-07-08 07:50:00', '2024-07-08 11:50:00', NULL),
(17, 'TGS-2407-0017', 12, 4, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2024-07-06 12:10:00', '2024-07-20', 'Selesai', '2024-07-10 11:10:00', '2024-07-10 14:10:00', NULL),
(18, 'TGS-2408-0018', 1, 3, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-08-03 12:30:00', '2024-08-17', 'Selesai', '2024-08-11 10:30:00', '2024-08-11 14:30:00', NULL),
(19, 'TGS-2408-0019', 4, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-08-06 08:20:00', '2024-08-20', 'Selesai', '2024-08-14 07:20:00', '2024-08-14 11:20:00', NULL),
(20, 'TGS-2408-0020', 20, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2024-08-14 08:30:00', '2024-08-28', 'Selesai', '2024-08-20 07:30:00', '2024-08-20 10:30:00', NULL),
(21, 'TGS-2408-0021', 17, 6, 2, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2024-08-27 10:10:00', '2024-09-10', 'Selesai', '2024-09-02 09:10:00', '2024-09-02 11:10:00', NULL),
(22, 'TGS-2409-0022', 19, 6, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-09-09 08:40:00', '2024-09-23', 'Selesai', '2024-09-18 08:40:00', '2024-09-18 11:40:00', NULL),
(23, 'TGS-2410-0023', 5, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-10-25 11:30:00', '2024-11-08', 'Selesai', '2024-10-30 11:30:00', '2024-10-30 14:30:00', NULL),
(24, 'TGS-2410-0024', 14, 5, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-10-30 08:00:00', '2024-11-13', 'Selesai', '2024-11-05 06:00:00', '2024-11-05 10:00:00', NULL),
(25, 'TGS-2411-0025', 2, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-11-28 15:30:00', '2024-12-04', 'Selesai', '2024-12-05 14:30:00', '2024-12-05 15:30:00', NULL),
(26, 'TGS-2411-0026', 18, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2024-11-30 08:00:00', '2024-12-14', 'Selesai', '2024-12-05 08:00:00', '2024-12-05 11:00:00', NULL),
(27, 'TGS-2412-0027', 10, 4, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2024-12-09 12:00:00', '2024-12-23', 'Selesai', '2024-12-12 11:00:00', '2024-12-12 13:00:00', NULL),
(28, 'TGS-2501-0028', 7, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-01-02 14:10:00', '2025-01-16', 'Selesai', '2025-01-08 12:10:00', '2025-01-08 14:10:00', NULL),
(29, 'TGS-2501-0029', 12, 4, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2025-01-06 11:00:00', '2025-01-20', 'Selesai', '2025-01-10 08:00:00', '2025-01-10 12:00:00', NULL),
(30, 'TGS-2501-0030', 8, 4, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-01-06 09:20:00', '2025-01-20', 'Selesai', '2025-01-15 08:20:00', '2025-01-15 11:20:00', NULL),
(31, 'TGS-2501-0031', 9, 4, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-01-13 09:10:00', '2025-01-27', 'Selesai', '2025-01-15 09:10:00', '2025-01-15 12:10:00', NULL),
(32, 'TGS-2502-0032', 1, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-02-03 09:20:00', '2025-02-17', 'Selesai', '2025-02-11 10:20:00', '2025-02-11 11:20:00', NULL),
(33, 'TGS-2502-0033', 4, 3, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-02-08 11:50:00', '2025-02-22', 'Selesai', '2025-02-14 11:50:00', '2025-02-14 14:50:00', NULL),
(34, 'TGS-2502-0034', 6, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-02-17 10:10:00', '2025-03-03', 'Selesai', '2025-02-20 07:10:00', '2025-02-20 11:10:00', NULL),
(35, 'TGS-2502-0035', 20, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2025-02-11 09:00:00', '2025-02-25', 'Selesai', '2025-02-20 08:00:00', '2025-02-20 10:00:00', NULL),
(36, 'TGS-2502-0036', 17, 6, 2, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2025-02-21 10:50:00', '2025-03-07', 'Selesai', '2025-03-02 08:50:00', '2025-03-02 11:50:00', NULL),
(37, 'TGS-2503-0037', 4, 3, 1, 1, NULL, 'Perbaikan', 'Tinggi', '2025-03-01 06:40:00', '2025-03-05', 'Selesai', '2025-03-03 11:40:00', '2025-03-03 13:40:00', NULL),
(38, 'TGS-2503-0038', 3, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-03-08 15:50:00', '2025-03-22', 'Selesai', '2025-03-10 12:50:00', '2025-03-10 15:50:00', NULL),
(39, 'TGS-2503-0039', 19, 6, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-03-11 10:40:00', '2025-03-25', 'Selesai', '2025-03-18 09:40:00', '2025-03-18 11:40:00', NULL),
(40, 'TGS-2504-0040', 16, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-04-03 11:10:00', '2025-04-17', 'Selesai', '2025-04-11 13:10:00', '2025-04-11 14:10:00', NULL),
(41, 'TGS-2504-0041', 11, 4, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-04-11 10:00:00', '2025-04-25', 'Selesai', '2025-04-20 10:00:00', '2025-04-20 13:00:00', NULL),
(42, 'TGS-2505-0042', 15, 5, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-05-27 12:00:00', '2025-06-10', 'Selesai', '2025-05-29 09:00:00', '2025-05-29 12:00:00', NULL),
(43, 'TGS-2505-0043', 13, 5, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-05-30 10:10:00', '2025-06-13', 'Selesai', '2025-06-02 11:10:00', '2025-06-02 13:10:00', NULL),
(44, 'TGS-2505-0044', 18, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2025-05-27 09:50:00', '2025-06-10', 'Selesai', '2025-06-05 06:50:00', '2025-06-05 10:50:00', NULL),
(45, 'TGS-2506-0045', 10, 4, 2, 2, NULL, 'Perbaikan', 'Sedang', '2025-06-22 01:50:00', '2025-06-28', 'Selesai', '2025-06-23 07:50:00', '2025-06-23 11:50:00', NULL),
(46, 'TGS-2507-0046', 7, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-07-03 11:00:00', '2025-07-07', 'Selesai', '2025-07-08 09:00:00', '2025-07-08 12:00:00', NULL),
(47, 'TGS-2507-0047', 12, 4, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2025-07-06 09:00:00', '2025-07-20', 'Selesai', '2025-07-10 08:00:00', '2025-07-10 10:00:00', NULL),
(48, 'TGS-2508-0048', 1, 3, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-08-07 10:00:00', '2025-08-21', 'Selesai', '2025-08-11 09:00:00', '2025-08-11 12:00:00', NULL),
(49, 'TGS-2508-0049', 1, 3, 1, 3, NULL, 'Perbaikan', 'Tinggi', '2025-08-11 04:20:00', '2025-08-15', 'Selesai', '2025-08-12 11:20:00', '2025-08-12 12:20:00', NULL),
(50, 'TGS-2508-0050', 4, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-08-06 11:30:00', '2025-08-20', 'Selesai', '2025-08-14 08:30:00', '2025-08-14 11:30:00', NULL),
(51, 'TGS-2508-0051', 20, 6, 2, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2025-08-11 07:30:00', '2025-08-25', 'Selesai', '2025-08-20 08:30:00', '2025-08-20 09:30:00', NULL),
(52, 'TGS-2508-0052', 17, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2025-08-31 09:40:00', '2025-09-14', 'Selesai', '2025-09-02 05:40:00', '2025-09-02 09:40:00', NULL),
(53, 'TGS-2509-0053', 13, 5, 1, 4, NULL, 'Perbaikan', 'Tinggi', '2025-09-07 01:40:00', '2025-09-11', 'Selesai', '2025-09-08 13:40:00', '2025-09-08 14:40:00', NULL),
(54, 'TGS-2509-0054', 19, 6, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-09-10 09:00:00', '2025-09-24', 'Selesai', '2025-09-18 06:00:00', '2025-09-18 09:00:00', NULL),
(55, 'TGS-2510-0055', 17, 6, 1, 5, NULL, 'Perbaikan', 'Rendah', '2025-10-17 18:40:00', '2025-10-25', 'Selesai', '2025-10-21 06:40:00', '2025-10-21 09:40:00', NULL),
(56, 'TGS-2510-0056', 5, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-10-23 09:10:00', '2025-11-06', 'Selesai', '2025-10-30 08:10:00', '2025-10-30 12:10:00', NULL),
(57, 'TGS-2511-0057', 14, 5, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-11-03 08:30:00', '2025-11-17', 'Selesai', '2025-11-05 09:30:00', '2025-11-05 11:30:00', NULL),
(58, 'TGS-2511-0058', 11, 4, 1, 6, NULL, 'Perbaikan', 'Tinggi', '2025-11-08 15:30:00', '2025-11-12', 'Selesai', '2025-11-10 12:30:00', '2025-11-10 13:30:00', NULL),
(59, 'TGS-2511-0059', 18, 6, 1, 7, NULL, 'Perbaikan', 'Rendah', '2025-11-14 00:00:00', '2025-11-22', 'Selesai', '2025-11-17 11:00:00', '2025-11-17 14:00:00', NULL),
(60, 'TGS-2511-0060', 16, 3, 2, 8, NULL, 'Perbaikan', 'Sedang', '2025-11-28 23:30:00', '2025-12-01', 'Selesai', '2025-12-02 10:30:00', '2025-12-02 11:30:00', NULL),
(61, 'TGS-2512-0061', 2, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-12-01 10:00:00', '2025-12-15', 'Selesai', '2025-12-05 12:00:00', '2025-12-05 13:00:00', NULL),
(62, 'TGS-2512-0062', 18, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2025-12-03 11:30:00', '2025-12-17', 'Selesai', '2025-12-05 09:30:00', '2025-12-05 12:30:00', NULL),
(63, 'TGS-2512-0063', 10, 4, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2025-12-09 09:20:00', '2025-12-23', 'Selesai', '2025-12-12 10:20:00', '2025-12-12 11:20:00', NULL),
(64, 'TGS-2601-0064', 7, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-01-05 12:50:00', '2026-01-19', 'Selesai', '2026-01-08 14:50:00', '2026-01-08 15:50:00', NULL),
(65, 'TGS-2601-0065', 12, 4, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2026-01-08 13:30:00', '2026-01-22', 'Selesai', '2026-01-10 10:30:00', '2026-01-10 14:30:00', NULL),
(66, 'TGS-2601-0066', 8, 4, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-01-09 13:00:00', '2026-01-14', 'Selesai', '2026-01-15 10:00:00', '2026-01-15 14:00:00', NULL),
(67, 'TGS-2601-0067', 9, 4, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-01-11 13:50:00', '2026-01-25', 'Selesai', '2026-01-15 13:50:00', '2026-01-15 14:50:00', NULL),
(68, 'TGS-2602-0068', 1, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-02-08 11:30:00', '2026-02-09', 'Selesai', '2026-02-11 08:30:00', '2026-02-11 12:30:00', NULL),
(69, 'TGS-2602-0069', 19, 6, 2, 9, NULL, 'Perbaikan', 'Darurat', '2026-02-11 03:10:00', '2026-02-13', 'Selesai', '2026-02-11 11:10:00', '2026-02-11 13:10:00', NULL),
(70, 'TGS-2602-0070', 4, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-02-10 08:50:00', '2026-02-12', 'Selesai', '2026-02-14 10:50:00', '2026-02-14 11:50:00', NULL),
(71, 'TGS-2602-0071', 6, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-02-15 10:40:00', '2026-03-01', 'Selesai', '2026-02-20 11:40:00', '2026-02-20 13:40:00', NULL),
(72, 'TGS-2602-0072', 20, 6, 2, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2026-02-17 11:40:00', '2026-02-18', 'Selesai', '2026-02-20 11:40:00', '2026-02-20 12:40:00', NULL),
(73, 'TGS-2602-0073', 17, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2026-02-23 10:50:00', '2026-03-01', 'Selesai', '2026-03-02 09:50:00', '2026-03-02 12:50:00', NULL),
(74, 'TGS-2603-0074', 3, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-03-06 08:20:00', '2026-03-20', 'Selesai', '2026-03-10 09:20:00', '2026-03-10 10:20:00', NULL),
(75, 'TGS-2603-0075', 19, 6, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-03-09 14:10:00', '2026-03-23', 'Selesai', '2026-03-18 10:10:00', '2026-03-18 14:10:00', NULL),
(76, 'TGS-2604-0076', 5, 3, 1, 10, NULL, 'Perbaikan', 'Sedang', '2026-04-04 23:50:00', '2026-04-06', 'Selesai', '2026-04-07 10:50:00', '2026-04-07 13:50:00', NULL),
(77, 'TGS-2604-0077', 16, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-04-05 08:30:00', '2026-04-19', 'Selesai', '2026-04-11 08:30:00', '2026-04-11 09:30:00', NULL),
(78, 'TGS-2604-0078', 11, 4, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-04-11 10:20:00', '2026-04-25', 'Selesai', '2026-04-20 07:20:00', '2026-04-20 10:20:00', NULL),
(79, 'TGS-2605-0079', 2, 3, 1, 11, NULL, 'Perbaikan', 'Sedang', '2026-05-17 23:20:00', '2026-05-23', 'Selesai', '2026-05-19 11:20:00', '2026-05-19 15:20:00', NULL),
(80, 'TGS-2605-0080', 15, 5, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-05-26 15:10:00', '2026-06-09', 'Selesai', '2026-05-29 12:10:00', '2026-05-29 15:10:00', NULL),
(81, 'TGS-2605-0081', 13, 5, 2, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-05-26 11:10:00', '2026-06-09', 'Selesai', '2026-06-02 10:10:00', '2026-06-02 12:10:00', NULL),
(82, 'TGS-2605-0082', 18, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2026-05-28 13:40:00', '2026-06-11', 'Selesai', '2026-06-05 11:40:00', '2026-06-05 14:40:00', NULL),
(83, 'TGS-2607-0083', 7, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-07-02 10:50:00', '2026-07-16', 'Selesai', '2026-07-08 08:50:00', '2026-07-08 12:50:00', NULL),
(84, 'TGS-2607-0084', 12, 4, 2, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2026-07-05 07:50:00', '2026-07-19', 'Selesai', '2026-07-10 05:50:00', '2026-07-10 09:50:00', NULL),
(85, 'TGS-2608-0085', 1, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-08-02 12:50:00', '2026-08-16', 'Selesai', '2026-08-11 11:50:00', '2026-08-11 12:50:00', NULL),
(86, 'TGS-2608-0086', 4, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-08-06 12:20:00', '2026-08-20', 'Selesai', '2026-08-14 10:20:00', '2026-08-14 13:20:00', NULL),
(87, 'TGS-2608-0087', 20, 6, 2, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2026-08-13 11:40:00', '2026-08-27', 'Selesai', '2026-08-20 11:40:00', '2026-08-20 13:40:00', NULL),
(88, 'TGS-2608-0088', 17, 6, 1, NULL, NULL, 'Pemeliharaan Preventif', 'Sedang', '2026-08-26 11:40:00', '2026-09-09', 'Selesai', '2026-09-02 08:40:00', '2026-09-02 12:40:00', NULL),
(89, 'TGS-2609-0089', 19, 6, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-09-15 14:00:00', '2026-09-29', 'Selesai', '2026-09-18 11:00:00', '2026-09-18 15:00:00', NULL),
(90, 'TGS-2611-0090', 11, 4, 1, 12, NULL, 'Perbaikan', 'Tinggi', '2026-11-11 13:00:00', '2026-11-14', 'Dikerjakan', '2026-11-12 08:30:00', NULL, 'Menunggu suku cadang modul detektor dari vendor'),
(91, 'TGS-2611-0091', 14, 5, 1, 13, NULL, 'Kalibrasi', 'Sedang', '2026-11-10 11:00:00', '2026-11-24', 'Dikerjakan', '2026-11-21 08:15:00', NULL, NULL),
(92, 'TGS-2611-0092', 18, 6, 1, 14, NULL, 'Perbaikan', 'Sedang', '2026-11-18 10:00:00', '2026-11-23', 'Baru', NULL, NULL, NULL),
(93, 'TGS-2611-0093', 2, 3, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-11-20 09:00:00', '2026-12-05', 'Baru', NULL, NULL, 'Kalibrasi tahunan terjadwal'),
(94, 'TGS-2611-0094', 5, 3, 1, NULL, NULL, 'Kalibrasi', 'Tinggi', '2026-11-19 09:00:00', '2026-11-26', 'Baru', NULL, NULL, 'Kalibrasi sudah melewati jatuh tempo'),
(95, 'TGS-2611-0095', 10, 4, 1, NULL, NULL, 'Kalibrasi', 'Sedang', '2026-11-21 08:00:00', '2026-12-12', 'Baru', NULL, NULL, 'Kalibrasi tahunan terjadwal');
 
-- tb_kalibrasi_maintenance (89 baris)
INSERT INTO tb_kalibrasi_maintenance (id_kalibrasi, id_alat, id_teknisi, id_penugasan, jenis_tindakan, tanggal_pelaksanaan, lokasi_koordinat, jarak_dari_rs_m, hasil, status_hasil, biaya, durasi_jam, no_sertifikat, file_sertifikat, created_at) VALUES
(1, 7, 3, 1, 'Kalibrasi', '2024-01-08 12:20:00', '-7.282255,112.795912', 123, 'Uji kebocoran sistem, vaporizer & ventilator anestesi dalam toleransi', 'Laik Pakai', 4000000, 4.0, 'SRT/KAL/2024/0001', 'uploads/sertifikat/SRT_KAL_2024_0001.pdf', '2024-01-08 12:20:00'),
(2, 8, 4, 2, 'Kalibrasi', '2024-01-15 10:50:00', '-7.282440,112.794861', 42, 'Uji daya keluaran cut/coag & arus bocor dalam toleransi', 'Laik Pakai', 2500000, 3.0, 'SRT/KAL/2024/0002', 'uploads/sertifikat/SRT_KAL_2024_0002.pdf', '2024-01-15 10:50:00'),
(3, 9, 4, 3, 'Kalibrasi', '2024-01-15 14:20:00', '-7.282129,112.795940', 124, 'Uji intensitas cahaya (lux) & suhu permukaan dalam toleransi', 'Laik Pakai', 900000, 2.0, 'SRT/KAL/2024/0003', 'uploads/sertifikat/SRT_KAL_2024_0003.pdf', '2024-01-15 14:20:00'),
(4, 1, 3, 4, 'Kalibrasi', '2024-02-11 14:40:00', '-7.280976,112.794170', 139, 'Uji volume tidal, tekanan, FiO2 & alarm dalam toleransi', 'Laik Pakai', 3500000, 3.0, 'SRT/KAL/2024/0004', 'uploads/sertifikat/SRT_KAL_2024_0004.pdf', '2024-02-11 14:40:00'),
(5, 4, 3, 5, 'Kalibrasi', '2024-02-14 15:20:00', '-7.281729,112.794929', 38, 'Uji energi keluaran 50-360 J & waktu pengisian dalam toleransi', 'Laik Pakai', 2000000, 4.0, 'SRT/KAL/2024/0005', 'uploads/sertifikat/SRT_KAL_2024_0005.pdf', '2024-02-14 15:20:00'),
(6, 6, 3, 6, 'Kalibrasi', '2024-02-20 12:50:00', '-7.282889,112.795757', 139, 'Uji sensitivitas, kecepatan kertas & kebocoran arus dalam toleransi; catatan: penyimpangan kecil, dipantau pada kalibrasi berikutnya', 'Laik Pakai dengan Catatan', 1100000, 4.0, 'SRT/KAL/2024/0006', 'uploads/sertifikat/SRT_KAL_2024_0006.pdf', '2024-02-20 12:50:00'),
(7, 20, 6, 7, 'Pemeliharaan Preventif', '2024-02-20 11:40:00', '-7.282540,112.794924', 55, 'Ganti filter sedimen & karbon, uji TDS dan konduktivitas air produk', 'Laik Pakai', 1800000, 1.0, 'SRT/PM/2024/0007', 'uploads/sertifikat/SRT_PM_2024_0007.pdf', '2024-02-20 11:40:00'),
(8, 17, 6, 8, 'Pemeliharaan Preventif', '2024-03-02 11:10:00', '-7.281884,112.795905', 122, 'Pelumasan aktuator, cek motor, rem roda & panel kontrol', 'Laik Pakai', 300000, 3.0, 'SRT/PM/2024/0008', 'uploads/sertifikat/SRT_PM_2024_0008.pdf', '2024-03-02 11:10:00'),
(9, 3, 3, 9, 'Kalibrasi', '2024-03-10 12:40:00', '-7.281944,112.794357', 51, 'Uji akurasi laju alir & alarm oklusi dalam toleransi', 'Laik Pakai', 750000, 3.0, 'SRT/KAL/2024/0009', 'uploads/sertifikat/SRT_KAL_2024_0009.pdf', '2024-03-10 12:40:00'),
(10, 19, 6, 10, 'Kalibrasi', '2024-03-18 14:40:00', '-7.281959,112.794469', 39, 'Uji konduktivitas, suhu dialisat & tekanan dalam toleransi', 'Laik Pakai', 2500000, 3.0, 'SRT/KAL/2024/0010', 'uploads/sertifikat/SRT_KAL_2024_0010.pdf', '2024-03-18 14:40:00'),
(11, 16, 3, 11, 'Kalibrasi', '2024-04-11 12:10:00', '-7.281309,112.795777', 135, 'Uji akurasi laju alir & sensor udara dalam toleransi', 'Laik Pakai', 750000, 3.0, 'SRT/KAL/2024/0011', 'uploads/sertifikat/SRT_KAL_2024_0011.pdf', '2024-04-11 12:10:00'),
(12, 11, 4, 12, 'Kalibrasi', '2024-04-20 13:10:00', '-7.282865,112.795741', 136, 'Uji kesesuaian kV, mA, waktu eksposi & kolimasi lulus', 'Laik Pakai', 5500000, 2.0, 'SRT/KAL/2024/0012', 'uploads/sertifikat/SRT_KAL_2024_0012.pdf', '2024-04-20 13:10:00'),
(13, 15, 5, 13, 'Kalibrasi', '2024-05-29 13:50:00', '-7.281981,112.795051', 27, 'Uji aliran udara inflow/downflow & integritas HEPA lulus', 'Laik Pakai', 2200000, 2.0, 'SRT/KAL/2024/0013', 'uploads/sertifikat/SRT_KAL_2024_0013.pdf', '2024-05-29 13:50:00'),
(14, 13, 5, 14, 'Kalibrasi', '2024-06-02 10:10:00', '-7.282343,112.795093', 44, 'Kalibrasi dengan kalibrator & kontrol 3 level lulus; catatan: penyimpangan kecil, dipantau pada kalibrasi berikutnya', 'Laik Pakai dengan Catatan', 3000000, 1.0, 'SRT/KAL/2024/0014', 'uploads/sertifikat/SRT_KAL_2024_0014.pdf', '2024-06-02 10:10:00'),
(15, 18, 6, 15, 'Pemeliharaan Preventif', '2024-06-05 14:00:00', '-7.281925,112.794205', 68, 'Cuci filter & evaporator, cek tekanan freon dan arus kompresor', 'Laik Pakai', 450000, 1.0, 'SRT/PM/2024/0015', 'uploads/sertifikat/SRT_PM_2024_0015.pdf', '2024-06-05 14:00:00'),
(16, 7, 3, 16, 'Kalibrasi', '2024-07-08 11:50:00', '-7.281391,112.794249', 96, 'Uji kebocoran sistem, vaporizer & ventilator anestesi dalam toleransi', 'Laik Pakai', 4000000, 4.0, 'SRT/KAL/2024/0016', 'uploads/sertifikat/SRT_KAL_2024_0016.pdf', '2024-07-08 11:50:00'),
(17, 12, 4, 17, 'Pemeliharaan Preventif', '2024-07-10 14:10:00', '-7.282484,112.795767', 115, 'Pembersihan unit, update OS & antivirus, cek kapasitas penyimpanan', 'Laik Pakai', 350000, 3.0, 'SRT/PM/2024/0017', 'uploads/sertifikat/SRT_PM_2024_0017.pdf', '2024-07-10 14:10:00'),
(18, 1, 3, 18, 'Kalibrasi', '2024-08-11 14:30:00', '-7.282730,112.795266', 90, 'Uji volume tidal, tekanan, FiO2 & alarm dalam toleransi', 'Laik Pakai', 3500000, 4.0, 'SRT/KAL/2024/0018', 'uploads/sertifikat/SRT_KAL_2024_0018.pdf', '2024-08-11 14:30:00'),
(19, 4, 3, 19, 'Kalibrasi', '2024-08-14 11:20:00', '-7.281475,112.795188', 77, 'Uji energi keluaran 50-360 J & waktu pengisian dalam toleransi', 'Laik Pakai', 2000000, 4.0, 'SRT/KAL/2024/0019', 'uploads/sertifikat/SRT_KAL_2024_0019.pdf', '2024-08-14 11:20:00'),
(20, 20, 6, 20, 'Pemeliharaan Preventif', '2024-08-20 10:30:00', '-7.282619,112.795692', 115, 'Ganti filter sedimen & karbon, uji TDS dan konduktivitas air produk', 'Laik Pakai', 1800000, 3.0, 'SRT/PM/2024/0020', 'uploads/sertifikat/SRT_PM_2024_0020.pdf', '2024-08-20 10:30:00'),
(21, 17, 6, 21, 'Pemeliharaan Preventif', '2024-09-02 11:10:00', '-7.281911,112.793908', 101, 'Pelumasan aktuator, cek motor, rem roda & panel kontrol', 'Laik Pakai', 300000, 2.0, 'SRT/PM/2024/0021', 'uploads/sertifikat/SRT_PM_2024_0021.pdf', '2024-09-02 11:10:00'),
(22, 19, 6, 22, 'Kalibrasi', '2024-09-18 11:40:00', '-7.281640,112.794420', 63, 'Uji konduktivitas, suhu dialisat & tekanan dalam toleransi', 'Laik Pakai', 2500000, 3.0, 'SRT/KAL/2024/0022', 'uploads/sertifikat/SRT_KAL_2024_0022.pdf', '2024-09-18 11:40:00'),
(23, 5, 3, 23, 'Kalibrasi', '2024-10-30 14:30:00', '-7.283114,112.794571', 120, 'Uji tekanan vakum & kebocoran dalam toleransi', 'Laik Pakai', 450000, 3.0, 'SRT/KAL/2024/0023', 'uploads/sertifikat/SRT_KAL_2024_0023.pdf', '2024-10-30 14:30:00'),
(24, 14, 5, 24, 'Kalibrasi', '2024-11-05 10:00:00', '-7.281259,112.795537', 119, 'Uji kecepatan putar (RPM) & timer dalam toleransi', 'Laik Pakai', 600000, 4.0, 'SRT/KAL/2024/0024', 'uploads/sertifikat/SRT_KAL_2024_0024.pdf', '2024-11-05 10:00:00'),
(25, 2, 3, 25, 'Kalibrasi', '2024-12-05 15:30:00', '-7.281672,112.795873', 124, 'Uji SpO2, NIBP, EKG simulator & alarm dalam toleransi', 'Laik Pakai', 1250000, 1.0, 'SRT/KAL/2024/0025', 'uploads/sertifikat/SRT_KAL_2024_0025.pdf', '2024-12-05 15:30:00'),
(26, 18, 6, 26, 'Pemeliharaan Preventif', '2024-12-05 11:00:00', '-7.283068,112.795274', 123, 'Cuci filter & evaporator, cek tekanan freon dan arus kompresor', 'Laik Pakai', 450000, 3.0, 'SRT/PM/2024/0026', 'uploads/sertifikat/SRT_PM_2024_0026.pdf', '2024-12-05 11:00:00'),
(27, 10, 4, 27, 'Kalibrasi', '2024-12-12 13:00:00', '-7.280995,112.794107', 141, 'Uji resolusi aksial/lateral & keamanan listrik dalam toleransi', 'Laik Pakai', 2750000, 2.0, 'SRT/KAL/2024/0027', 'uploads/sertifikat/SRT_KAL_2024_0027.pdf', '2024-12-12 13:00:00'),
(28, 7, 3, 28, 'Kalibrasi', '2025-01-08 14:10:00', '-7.282999,112.794262', 121, 'Uji kebocoran sistem, vaporizer & ventilator anestesi dalam toleransi', 'Laik Pakai', 4000000, 2.0, 'SRT/KAL/2025/0028', 'uploads/sertifikat/SRT_KAL_2025_0028.pdf', '2025-01-08 14:10:00'),
(29, 12, 4, 29, 'Pemeliharaan Preventif', '2025-01-10 12:00:00', '-7.281679,112.794431', 59, 'Pembersihan unit, update OS & antivirus, cek kapasitas penyimpanan', 'Laik Pakai', 350000, 4.0, 'SRT/PM/2025/0029', 'uploads/sertifikat/SRT_PM_2025_0029.pdf', '2025-01-10 12:00:00'),
(30, 8, 4, 30, 'Kalibrasi', '2025-01-15 11:20:00', '-7.281244,112.793700', 152, 'Uji daya keluaran cut/coag & arus bocor dalam toleransi', 'Laik Pakai', 2500000, 3.0, 'SRT/KAL/2025/0030', 'uploads/sertifikat/SRT_KAL_2025_0030.pdf', '2025-01-15 11:20:00'),
(31, 9, 4, 31, 'Kalibrasi', '2025-01-15 12:10:00', '-7.281250,112.794731', 90, 'Uji intensitas cahaya (lux) & suhu permukaan dalam toleransi', 'Laik Pakai', 900000, 3.0, 'SRT/KAL/2025/0031', 'uploads/sertifikat/SRT_KAL_2025_0031.pdf', '2025-01-15 12:10:00'),
(32, 1, 3, 32, 'Kalibrasi', '2025-02-11 11:20:00', '-7.281302,112.795683', 127, 'Uji volume tidal, tekanan, FiO2 & alarm dalam toleransi', 'Laik Pakai', 3500000, 1.0, 'SRT/KAL/2025/0032', 'uploads/sertifikat/SRT_KAL_2025_0032.pdf', '2025-02-11 11:20:00'),
(33, 4, 3, 33, 'Kalibrasi', '2025-02-14 14:50:00', '-7.282084,112.795197', 42, 'Uji energi keluaran 50-360 J & waktu pengisian dalam toleransi; catatan: penyimpangan kecil, dipantau pada kalibrasi berikutnya', 'Laik Pakai dengan Catatan', 2000000, 3.0, 'SRT/KAL/2025/0033', 'uploads/sertifikat/SRT_KAL_2025_0033.pdf', '2025-02-14 14:50:00'),
(34, 6, 3, 34, 'Kalibrasi', '2025-02-20 11:10:00', '-7.281745,112.795833', 118, 'Uji sensitivitas, kecepatan kertas & kebocoran arus dalam toleransi; catatan: penyimpangan kecil, dipantau pada kalibrasi berikutnya', 'Laik Pakai dengan Catatan', 1100000, 4.0, 'SRT/KAL/2025/0034', 'uploads/sertifikat/SRT_KAL_2025_0034.pdf', '2025-02-20 11:10:00'),
(35, 20, 6, 35, 'Pemeliharaan Preventif', '2025-02-20 10:00:00', '-7.282025,112.795512', 77, 'Ganti filter sedimen & karbon, uji TDS dan konduktivitas air produk', 'Laik Pakai', 1800000, 2.0, 'SRT/PM/2025/0035', 'uploads/sertifikat/SRT_PM_2025_0035.pdf', '2025-02-20 10:00:00'),
(36, 17, 6, 36, 'Pemeliharaan Preventif', '2025-03-02 11:50:00', '-7.282385,112.795174', 54, 'Pelumasan aktuator, cek motor, rem roda & panel kontrol', 'Laik Pakai', 300000, 3.0, 'SRT/PM/2025/0036', 'uploads/sertifikat/SRT_PM_2025_0036.pdf', '2025-03-02 11:50:00'),
(37, 4, 3, 37, 'Perbaikan', '2025-03-03 13:40:00', '-7.281509,112.793927', 115, 'Penggantian baterai Li-ion, uji pengisian energi normal', 'Laik Pakai', 4200000, 2.0, 'SRT/PRB/2025/0037', 'uploads/sertifikat/SRT_PRB_2025_0037.pdf', '2025-03-03 13:40:00'),
(38, 3, 3, 38, 'Kalibrasi', '2025-03-10 15:50:00', '-7.281000,112.794042', 145, 'Uji akurasi laju alir & alarm oklusi dalam toleransi', 'Laik Pakai', 750000, 3.0, 'SRT/KAL/2025/0038', 'uploads/sertifikat/SRT_KAL_2025_0038.pdf', '2025-03-10 15:50:00'),
(39, 19, 6, 39, 'Kalibrasi', '2025-03-18 11:40:00', '-7.281595,112.795415', 84, 'Uji konduktivitas, suhu dialisat & tekanan dalam toleransi', 'Laik Pakai', 2500000, 2.0, 'SRT/KAL/2025/0039', 'uploads/sertifikat/SRT_KAL_2025_0039.pdf', '2025-03-18 11:40:00'),
(40, 16, 3, 40, 'Kalibrasi', '2025-04-11 14:10:00', '-7.282536,112.794847', 53, 'Uji akurasi laju alir & sensor udara dalam toleransi', 'Laik Pakai', 750000, 1.0, 'SRT/KAL/2025/0040', 'uploads/sertifikat/SRT_KAL_2025_0040.pdf', '2025-04-11 14:10:00'),
(41, 11, 4, 41, 'Kalibrasi', '2025-04-20 13:00:00', '-7.282908,112.794832', 94, 'Uji kesesuaian kV, mA, waktu eksposi & kolimasi lulus', 'Laik Pakai', 5500000, 3.0, 'SRT/KAL/2025/0041', 'uploads/sertifikat/SRT_KAL_2025_0041.pdf', '2025-04-20 13:00:00'),
(42, 15, 5, 42, 'Kalibrasi', '2025-05-29 12:00:00', '-7.282469,112.793679', 133, 'Uji aliran udara inflow/downflow & integritas HEPA lulus', 'Laik Pakai', 2200000, 3.0, 'SRT/KAL/2025/0042', 'uploads/sertifikat/SRT_KAL_2025_0042.pdf', '2025-05-29 12:00:00'),
(43, 13, 5, 43, 'Kalibrasi', '2025-06-02 13:10:00', '-7.281259,112.794022', 124, 'Kalibrasi dengan kalibrator & kontrol 3 level lulus', 'Laik Pakai', 3000000, 2.0, 'SRT/KAL/2025/0043', 'uploads/sertifikat/SRT_KAL_2025_0043.pdf', '2025-06-02 13:10:00'),
(44, 18, 6, 44, 'Pemeliharaan Preventif', '2025-06-05 10:50:00', '-7.281527,112.794715', 60, 'Cuci filter & evaporator, cek tekanan freon dan arus kompresor', 'Laik Pakai', 450000, 4.0, 'SRT/PM/2025/0044', 'uploads/sertifikat/SRT_PM_2025_0044.pdf', '2025-06-05 10:50:00'),
(45, 10, 4, 45, 'Perbaikan', '2025-06-23 11:50:00', '-7.281014,112.794954', 117, 'Perbaikan probe konveks (elemen kristal), citra kembali normal', 'Laik Pakai', 18500000, 4.0, 'SRT/PRB/2025/0045', 'uploads/sertifikat/SRT_PRB_2025_0045.pdf', '2025-06-23 11:50:00'),
(46, 7, 3, 46, 'Kalibrasi', '2025-07-08 12:00:00', '-7.281542,112.795105', 65, 'Uji kebocoran sistem, vaporizer & ventilator anestesi dalam toleransi', 'Laik Pakai', 4000000, 3.0, 'SRT/KAL/2025/0046', 'uploads/sertifikat/SRT_KAL_2025_0046.pdf', '2025-07-08 12:00:00'),
(47, 12, 4, 47, 'Pemeliharaan Preventif', '2025-07-10 10:00:00', '-7.281099,112.795930', 163, 'Pembersihan unit, update OS & antivirus, cek kapasitas penyimpanan', 'Laik Pakai', 350000, 2.0, 'SRT/PM/2025/0047', 'uploads/sertifikat/SRT_PM_2025_0047.pdf', '2025-07-10 10:00:00'),
(48, 1, 3, 48, 'Kalibrasi', '2025-08-11 12:00:00', '-7.282302,112.794756', 27, 'Uji volume tidal, tekanan, FiO2 & alarm dalam toleransi', 'Laik Pakai', 3500000, 3.0, 'SRT/KAL/2025/0048', 'uploads/sertifikat/SRT_KAL_2025_0048.pdf', '2025-08-11 12:00:00'),
(49, 1, 3, 49, 'Perbaikan', '2025-08-12 12:20:00', '-7.281354,112.794955', 79, 'Penggantian flow sensor & uji fungsi ulang, alat normal', 'Laik Pakai', 7800000, 1.0, 'SRT/PRB/2025/0049', 'uploads/sertifikat/SRT_PRB_2025_0049.pdf', '2025-08-12 12:20:00'),
(50, 4, 3, 50, 'Kalibrasi', '2025-08-14 11:30:00', '-7.281446,112.795934', 141, 'Uji energi keluaran 50-360 J & waktu pengisian dalam toleransi', 'Laik Pakai', 2000000, 3.0, 'SRT/KAL/2025/0050', 'uploads/sertifikat/SRT_KAL_2025_0050.pdf', '2025-08-14 11:30:00'),
(51, 20, 6, 51, 'Pemeliharaan Preventif', '2025-08-20 09:30:00', '-7.281305,112.794324', 99, 'Ganti filter sedimen & karbon, uji TDS dan konduktivitas air produk', 'Laik Pakai', 1800000, 1.0, 'SRT/PM/2025/0051', 'uploads/sertifikat/SRT_PM_2025_0051.pdf', '2025-08-20 09:30:00'),
(52, 17, 6, 52, 'Pemeliharaan Preventif', '2025-09-02 09:40:00', '-7.281903,112.794539', 34, 'Pelumasan aktuator, cek motor, rem roda & panel kontrol', 'Laik Pakai', 300000, 4.0, 'SRT/PM/2025/0052', 'uploads/sertifikat/SRT_PM_2025_0052.pdf', '2025-09-02 09:40:00'),
(53, 13, 5, 53, 'Perbaikan', '2025-09-08 14:40:00', '-7.282891,112.794376', 104, 'Penggantian pompa reagen & priming ulang, QC lulus', 'Laik Pakai', 6750000, 1.0, 'SRT/PRB/2025/0053', 'uploads/sertifikat/SRT_PRB_2025_0053.pdf', '2025-09-08 14:40:00'),
(54, 19, 6, 54, 'Kalibrasi', '2025-09-18 09:00:00', '-7.283214,112.793723', 176, 'Uji konduktivitas, suhu dialisat & tekanan dalam toleransi', 'Laik Pakai', 2500000, 3.0, 'SRT/KAL/2025/0054', 'uploads/sertifikat/SRT_KAL_2025_0054.pdf', '2025-09-18 09:00:00'),
(55, 17, 6, 55, 'Perbaikan', '2025-10-21 09:40:00', '-7.281537,112.794349', 77, 'Penggantian motor aktuator sandaran punggung', 'Laik Pakai', 3200000, 3.0, 'SRT/PRB/2025/0055', 'uploads/sertifikat/SRT_PRB_2025_0055.pdf', '2025-10-21 09:40:00'),
(56, 5, 3, 56, 'Kalibrasi', '2025-10-30 12:10:00', '-7.282686,112.795679', 118, 'Uji tekanan vakum & kebocoran dalam toleransi', 'Laik Pakai', 450000, 4.0, 'SRT/KAL/2025/0056', 'uploads/sertifikat/SRT_KAL_2025_0056.pdf', '2025-10-30 12:10:00'),
(57, 14, 5, 57, 'Kalibrasi', '2025-11-05 11:30:00', '-7.282206,112.795457', 73, 'Uji kecepatan putar (RPM) & timer dalam toleransi', 'Laik Pakai', 600000, 2.0, 'SRT/KAL/2025/0057', 'uploads/sertifikat/SRT_KAL_2025_0057.pdf', '2025-11-05 11:30:00'),
(58, 11, 4, 58, 'Perbaikan', '2025-11-10 13:30:00', '-7.282061,112.794137', 74, 'Perbaikan motor kolimator & penyetelan ulang lapangan radiasi', 'Laik Pakai', 12000000, 1.0, 'SRT/PRB/2025/0058', 'uploads/sertifikat/SRT_PRB_2025_0058.pdf', '2025-11-10 13:30:00'),
(59, 18, 6, 59, 'Perbaikan', '2025-11-17 14:00:00', '-7.282680,112.794863', 69, 'Isi ulang freon R32 & ganti kapasitor, suhu keluaran normal', 'Laik Pakai', 850000, 3.0, 'SRT/PRB/2025/0059', 'uploads/sertifikat/SRT_PRB_2025_0059.pdf', '2025-11-17 14:00:00'),
(60, 16, 3, 60, 'Perbaikan', '2025-12-02 11:30:00', '-7.281907,112.795546', 82, 'Penggantian sensor oklusi, uji laju alir normal', 'Laik Pakai', 2100000, 1.0, 'SRT/PRB/2025/0060', 'uploads/sertifikat/SRT_PRB_2025_0060.pdf', '2025-12-02 11:30:00'),
(61, 2, 3, 61, 'Kalibrasi', '2025-12-05 13:00:00', '-7.281334,112.795544', 114, 'Uji SpO2, NIBP, EKG simulator & alarm dalam toleransi', 'Laik Pakai', 1250000, 1.0, 'SRT/KAL/2025/0061', 'uploads/sertifikat/SRT_KAL_2025_0061.pdf', '2025-12-05 13:00:00'),
(62, 18, 6, 62, 'Pemeliharaan Preventif', '2025-12-05 12:30:00', '-7.281454,112.794018', 110, 'Cuci filter & evaporator, cek tekanan freon dan arus kompresor', 'Laik Pakai', 450000, 3.0, 'SRT/PM/2025/0062', 'uploads/sertifikat/SRT_PM_2025_0062.pdf', '2025-12-05 12:30:00'),
(63, 10, 4, 63, 'Kalibrasi', '2025-12-12 11:20:00', '-7.282733,112.795633', 117, 'Uji resolusi aksial/lateral & keamanan listrik dalam toleransi', 'Laik Pakai', 2750000, 1.0, 'SRT/KAL/2025/0063', 'uploads/sertifikat/SRT_KAL_2025_0063.pdf', '2025-12-12 11:20:00'),
(64, 7, 3, 64, 'Kalibrasi', '2026-01-08 15:50:00', '-7.282404,112.795730', 108, 'Uji kebocoran sistem, vaporizer & ventilator anestesi dalam toleransi', 'Laik Pakai', 4000000, 1.0, 'SRT/KAL/2026/0064', 'uploads/sertifikat/SRT_KAL_2026_0064.pdf', '2026-01-08 15:50:00'),
(65, 12, 4, 65, 'Pemeliharaan Preventif', '2026-01-10 14:30:00', '-7.283145,112.793831', 162, 'Pembersihan unit, update OS & antivirus, cek kapasitas penyimpanan', 'Laik Pakai', 350000, 4.0, 'SRT/PM/2026/0065', 'uploads/sertifikat/SRT_PM_2026_0065.pdf', '2026-01-10 14:30:00'),
(66, 8, 4, 66, 'Kalibrasi', '2026-01-15 14:00:00', '-7.281038,112.793783', 160, 'Uji daya keluaran cut/coag & arus bocor dalam toleransi', 'Laik Pakai', 2500000, 4.0, 'SRT/KAL/2026/0066', 'uploads/sertifikat/SRT_KAL_2026_0066.pdf', '2026-01-15 14:00:00'),
(67, 9, 4, 67, 'Kalibrasi', '2026-01-15 14:50:00', '-7.281958,112.794160', 72, 'Uji intensitas cahaya (lux) & suhu permukaan dalam toleransi', 'Laik Pakai', 900000, 1.0, 'SRT/KAL/2026/0067', 'uploads/sertifikat/SRT_KAL_2026_0067.pdf', '2026-01-15 14:50:00'),
(68, 1, 3, 68, 'Kalibrasi', '2026-02-11 12:30:00', '-7.281924,112.794671', 21, 'Uji volume tidal, tekanan, FiO2 & alarm dalam toleransi', 'Laik Pakai', 3500000, 4.0, 'SRT/KAL/2026/0068', 'uploads/sertifikat/SRT_KAL_2026_0068.pdf', '2026-02-11 12:30:00'),
(69, 19, 6, 69, 'Perbaikan', '2026-02-11 13:10:00', '-7.282046,112.794421', 43, 'Penggantian sensor konduktivitas, uji dialisat normal', 'Laik Pakai', 9400000, 2.0, 'SRT/PRB/2026/0069', 'uploads/sertifikat/SRT_PRB_2026_0069.pdf', '2026-02-11 13:10:00'),
(70, 4, 3, 70, 'Kalibrasi', '2026-02-14 11:50:00', '-7.281463,112.793925', 118, 'Uji energi keluaran 50-360 J & waktu pengisian dalam toleransi', 'Laik Pakai', 2000000, 1.0, 'SRT/KAL/2026/0070', 'uploads/sertifikat/SRT_KAL_2026_0070.pdf', '2026-02-14 11:50:00'),
(71, 6, 3, 71, 'Kalibrasi', '2026-02-20 13:40:00', '-7.281610,112.794386', 68, 'Uji sensitivitas, kecepatan kertas & kebocoran arus dalam toleransi; catatan: penyimpangan kecil, dipantau pada kalibrasi berikutnya', 'Laik Pakai dengan Catatan', 1100000, 2.0, 'SRT/KAL/2026/0071', 'uploads/sertifikat/SRT_KAL_2026_0071.pdf', '2026-02-20 13:40:00'),
(72, 20, 6, 72, 'Pemeliharaan Preventif', '2026-02-20 12:40:00', '-7.280940,112.794807', 124, 'Ganti filter sedimen & karbon, uji TDS dan konduktivitas air produk', 'Laik Pakai', 1800000, 1.0, 'SRT/PM/2026/0072', 'uploads/sertifikat/SRT_PM_2026_0072.pdf', '2026-02-20 12:40:00'),
(73, 17, 6, 73, 'Pemeliharaan Preventif', '2026-03-02 12:50:00', '-7.282687,112.794517', 77, 'Pelumasan aktuator, cek motor, rem roda & panel kontrol', 'Laik Pakai', 300000, 3.0, 'SRT/PM/2026/0073', 'uploads/sertifikat/SRT_PM_2026_0073.pdf', '2026-03-02 12:50:00'),
(74, 3, 3, 74, 'Kalibrasi', '2026-03-10 10:20:00', '-7.280924,112.794434', 132, 'Uji akurasi laju alir & alarm oklusi dalam toleransi', 'Laik Pakai', 750000, 1.0, 'SRT/KAL/2026/0074', 'uploads/sertifikat/SRT_KAL_2026_0074.pdf', '2026-03-10 10:20:00'),
(75, 19, 6, 75, 'Kalibrasi', '2026-03-18 14:10:00', '-7.281457,112.793994', 112, 'Uji konduktivitas, suhu dialisat & tekanan dalam toleransi', 'Laik Pakai', 2500000, 4.0, 'SRT/KAL/2026/0075', 'uploads/sertifikat/SRT_KAL_2026_0075.pdf', '2026-03-18 14:10:00'),
(76, 5, 3, 76, 'Perbaikan', '2026-04-07 13:50:00', '-7.282904,112.795869', 149, 'Penggantian regulator vakum, tekanan hisap normal', 'Laik Pakai', 650000, 3.0, 'SRT/PRB/2026/0076', 'uploads/sertifikat/SRT_PRB_2026_0076.pdf', '2026-04-07 13:50:00'),
(77, 16, 3, 77, 'Kalibrasi', '2026-04-11 09:30:00', '-7.282192,112.793904', 101, 'Uji akurasi laju alir & sensor udara dalam toleransi', 'Laik Pakai', 750000, 1.0, 'SRT/KAL/2026/0077', 'uploads/sertifikat/SRT_KAL_2026_0077.pdf', '2026-04-11 09:30:00'),
(78, 11, 4, 78, 'Kalibrasi', '2026-04-20 10:20:00', '-7.282205,112.794678', 22, 'Uji kesesuaian kV, mA, waktu eksposi & kolimasi lulus', 'Laik Pakai', 5500000, 3.0, 'SRT/KAL/2026/0078', 'uploads/sertifikat/SRT_KAL_2026_0078.pdf', '2026-04-20 10:20:00'),
(79, 2, 3, 79, 'Perbaikan', '2026-05-19 15:20:00', '-7.282131,112.795676', 95, 'Penggantian kabel SpO2 & konektor, pembacaan normal', 'Laik Pakai', 1350000, 4.0, 'SRT/PRB/2026/0079', 'uploads/sertifikat/SRT_PRB_2026_0079.pdf', '2026-05-19 15:20:00'),
(80, 15, 5, 80, 'Kalibrasi', '2026-05-29 15:10:00', '-7.281548,112.795436', 89, 'Uji aliran udara inflow/downflow & integritas HEPA lulus', 'Laik Pakai', 2200000, 3.0, 'SRT/KAL/2026/0080', 'uploads/sertifikat/SRT_KAL_2026_0080.pdf', '2026-05-29 15:10:00'),
(81, 13, 5, 81, 'Kalibrasi', '2026-06-02 12:10:00', '-7.282334,112.795056', 40, 'Kalibrasi dengan kalibrator & kontrol 3 level lulus', 'Laik Pakai', 3000000, 2.0, 'SRT/KAL/2026/0081', 'uploads/sertifikat/SRT_KAL_2026_0081.pdf', '2026-06-02 12:10:00'),
(82, 18, 6, 82, 'Pemeliharaan Preventif', '2026-06-05 14:40:00', '-7.281069,112.794904', 110, 'Cuci filter & evaporator, cek tekanan freon dan arus kompresor', 'Laik Pakai', 450000, 3.0, 'SRT/PM/2026/0082', 'uploads/sertifikat/SRT_PM_2026_0082.pdf', '2026-06-05 14:40:00'),
(83, 7, 3, 83, 'Kalibrasi', '2026-07-08 12:50:00', '-7.282676,112.794833', 68, 'Uji kebocoran sistem, vaporizer & ventilator anestesi dalam toleransi', 'Laik Pakai', 4000000, 4.0, 'SRT/KAL/2026/0083', 'uploads/sertifikat/SRT_KAL_2026_0083.pdf', '2026-07-08 12:50:00'),
(84, 12, 4, 84, 'Pemeliharaan Preventif', '2026-07-10 09:50:00', '-7.281650,112.793912', 109, 'Pembersihan unit, update OS & antivirus, cek kapasitas penyimpanan', 'Laik Pakai', 350000, 4.0, 'SRT/PM/2026/0084', 'uploads/sertifikat/SRT_PM_2026_0084.pdf', '2026-07-10 09:50:00'),
(85, 1, 3, 85, 'Kalibrasi', '2026-08-11 12:50:00', '-7.281339,112.794845', 80, 'Uji volume tidal, tekanan, FiO2 & alarm dalam toleransi', 'Laik Pakai', 3500000, 1.0, 'SRT/KAL/2026/0085', 'uploads/sertifikat/SRT_KAL_2026_0085.pdf', '2026-08-11 12:50:00'),
(86, 4, 3, 86, 'Kalibrasi', '2026-08-14 13:20:00', '-7.281335,112.795607', 119, 'Uji energi keluaran 50-360 J & waktu pengisian dalam toleransi', 'Laik Pakai', 2000000, 3.0, 'SRT/KAL/2026/0086', 'uploads/sertifikat/SRT_KAL_2026_0086.pdf', '2026-08-14 13:20:00'),
(87, 20, 6, 87, 'Pemeliharaan Preventif', '2026-08-20 13:40:00', '-7.283226,112.794874', 130, 'Ganti filter sedimen & karbon, uji TDS dan konduktivitas air produk', 'Laik Pakai', 1800000, 2.0, 'SRT/PM/2026/0087', 'uploads/sertifikat/SRT_PM_2026_0087.pdf', '2026-08-20 13:40:00'),
(88, 17, 6, 88, 'Pemeliharaan Preventif', '2026-09-02 12:40:00', '-7.282403,112.795395', 74, 'Pelumasan aktuator, cek motor, rem roda & panel kontrol', 'Laik Pakai', 300000, 4.0, 'SRT/PM/2026/0088', 'uploads/sertifikat/SRT_PM_2026_0088.pdf', '2026-09-02 12:40:00'),
(89, 19, 6, 89, 'Kalibrasi', '2026-09-18 15:00:00', '-7.281775,112.794747', 32, 'Uji konduktivitas, suhu dialisat & tekanan dalam toleransi; catatan: penyimpangan kecil, dipantau pada kalibrasi berikutnya', 'Laik Pakai dengan Catatan', 2500000, 4.0, 'SRT/KAL/2026/0089', 'uploads/sertifikat/SRT_KAL_2026_0089.pdf', '2026-09-18 15:00:00');
 
-- tb_notifikasi (15 baris)
INSERT INTO tb_notifikasi (id_notifikasi, id_user, judul, pesan, tipe, dibaca, created_at) VALUES
(1, 1, 'Pengajuan baru', 'Pengajuan perbaikan Infusion Pump (Rawat Inap Melati) menunggu didelegasikan', 'Pengajuan', 0, '2026-11-20 11:30:00'),
(2, 1, 'Pengajuan darurat', 'ESU di Instalasi Bedah Sentral dilaporkan rusak (prioritas Darurat)', 'Pengajuan', 0, '2026-11-19 14:15:00'),
(3, 1, 'Laporan pengguna', 'Laporan baru via scan QR: Lampu Operasi LED - satu modul LED berkedip', 'Laporan', 0, '2026-11-21 07:20:00'),
(4, 1, 'Kalibrasi jatuh tempo', '2 alat telah melewati jatuh tempo kalibrasi (Suction Pump Portable, Sentrifus)', 'Kalibrasi', 1, '2026-11-19 07:00:00'),
(5, 2, 'Ringkasan biaya', 'Laporan biaya pemeliharaan Oktober 2026 siap ditinjau', 'Sistem', 1, '2026-11-01 07:00:00'),
(6, 3, 'Tugas baru', 'Kalibrasi Patient Monitor (ICU) - tenggat 5 Des 2026', 'Tugas', 0, '2026-11-20 09:00:00'),
(7, 3, 'Tugas baru', 'Kalibrasi Suction Pump Portable (IGD) - prioritas Tinggi', 'Tugas', 1, '2026-11-19 09:00:00'),
(8, 4, 'Tugas baru', 'Kalibrasi USG 4D (Radiologi) - tenggat 12 Des 2026', 'Tugas', 0, '2026-11-21 08:00:00'),
(9, 4, 'Tenggat terlewat', 'Perbaikan X-Ray Mobile melewati tenggat 14 Nov 2026', 'Tugas', 0, '2026-11-15 07:00:00'),
(10, 5, 'Tugas baru', 'Kalibrasi Sentrifus (Laboratorium) - tenggat 24 Nov 2026', 'Tugas', 1, '2026-11-10 11:00:00'),
(11, 6, 'Tugas baru', 'Perbaikan AC Split 2 PK (Rawat Inap Melati) - tenggat 23 Nov 2026', 'Tugas', 0, '2026-11-18 10:00:00'),
(12, 10, 'Pengajuan didelegasikan', 'Perbaikan X-Ray Mobile sedang dikerjakan oleh Fajar Nugroho', 'Pengajuan', 1, '2026-11-11 13:00:00'),
(13, 11, 'Pengajuan didelegasikan', 'Kalibrasi ulang Sentrifus ditugaskan ke Sari Wulandari', 'Pengajuan', 1, '2026-11-10 11:00:00'),
(14, 12, 'Pengajuan didelegasikan', 'Perbaikan AC Split 2 PK ditugaskan ke Agus Hermawan', 'Pengajuan', 0, '2026-11-18 10:00:00'),
(15, 9, 'Pengajuan diterima', 'Pengajuan perbaikan ESU diterima, menunggu penugasan teknisi', 'Pengajuan', 0, '2026-11-19 14:15:00');
 
-- tb_log_scan (18 baris)
INSERT INTO tb_log_scan (id_scan, id_alat, id_user, peran_pemindai, waktu_scan, ip_address, perangkat) VALUES
(1, 11, NULL, 'Pengguna', '2026-11-11 09:55:02', '10.10.3.172', 'Windows - Edge'),
(2, 11, 4, 'Teknisi', '2026-11-12 08:31:10', '10.10.5.235', 'Android - Chrome'),
(3, 4, NULL, 'Pengguna', '2026-11-16 02:14:48', '10.10.6.35', 'Android - Chrome'),
(4, 18, NULL, 'Pengguna', '2026-11-17 21:07:44', '10.10.4.70', 'Android - Chrome'),
(5, 19, 13, 'Supervisor', '2026-11-18 09:42:30', '10.10.3.89', 'Android - Chrome'),
(6, 1, 3, 'Teknisi', '2026-11-18 10:22:15', '10.10.1.34', 'Android - Chrome'),
(7, 8, NULL, 'Pengguna', '2026-11-19 13:45:31', '10.10.1.205', 'Android - Chrome'),
(8, 8, 9, 'Supervisor', '2026-11-19 14:08:57', '10.10.3.178', 'Android - Chrome'),
(9, 6, NULL, 'Pengguna', '2026-11-19 23:05:09', '10.10.2.127', 'Android - Chrome'),
(10, 7, NULL, 'Pengguna', '2026-11-20 06:40:12', '10.10.6.115', 'iOS - Safari'),
(11, 13, 11, 'Supervisor', '2026-11-20 07:51:19', '10.10.1.174', 'Windows - Chrome'),
(12, 16, NULL, 'Pengguna', '2026-11-20 10:49:05', '10.10.1.221', 'Android - Chrome'),
(13, 15, 5, 'Teknisi', '2026-11-20 13:12:55', '10.10.7.58', 'Android - Chrome'),
(14, 20, 6, 'Teknisi', '2026-11-20 15:25:41', '10.10.7.214', 'Android - Chrome'),
(15, 9, NULL, 'Pengguna', '2026-11-21 07:18:22', '10.10.5.230', 'Android - Chrome'),
(16, 2, 7, 'Supervisor', '2026-11-21 07:35:12', '10.10.4.97', 'iOS - Safari'),
(17, 10, 1, 'Administrator', '2026-11-21 07:50:33', '10.10.5.56', 'Windows - Chrome'),
(18, 14, 5, 'Teknisi', '2026-11-21 08:16:40', '10.10.1.32', 'Android - Chrome');
 
-- tb_log_aktivitas (24 baris)
INSERT INTO tb_log_aktivitas (id_log, id_user, aksi, nama_tabel, id_record, nilai_sebelum, nilai_sesudah, waktu, ip_address) VALUES
(1, 1, 'TAMBAH', 'tb_alat', 12, NULL, '{"nama_alat":"Workstation PACS","id_ruangan":4}', '2024-01-08 10:00:00', '10.10.3.70'),
(2, 1, 'UBAH', 'tb_vendor', 3, '{"kontrak_selesai":"2025-12-31"}', '{"kontrak_selesai":"2026-12-31"}', '2026-01-02 09:30:00', '10.10.2.123'),
(3, 6, 'TAMBAH', 'tb_kalibrasi_maintenance', 88, NULL, '{"jenis_tindakan":"Pemeliharaan Preventif","id_alat":17}', '2026-09-02 11:00:00', '10.10.4.228'),
(4, 2, 'EXPORT', 'laporan', NULL, NULL, '{"bagian":["biaya","penyusutan"],"format":"PDF"}', '2026-11-01 08:10:00', '10.10.1.245'),
(5, 11, 'TAMBAH', 'tb_pengajuan', 13, NULL, '{"id_alat":14,"jenis_pengajuan":"Kalibrasi Ulang"}', '2026-11-10 09:05:00', '10.10.5.213'),
(6, 10, 'TAMBAH', 'tb_pengajuan', 12, NULL, '{"id_alat":11,"jenis_pengajuan":"Perbaikan"}', '2026-11-11 10:25:00', '10.10.4.202'),
(7, 1, 'TAMBAH', 'tb_penugasan', 90, NULL, '{"id_alat":11,"id_teknisi":4,"jenis_tugas":"Perbaikan"}', '2026-11-11 13:00:00', '10.10.2.33'),
(8, 1, 'UBAH', 'tb_alat', 11, '{"status_operasional":"Layak Pakai"}', '{"status_operasional":"Dalam Perbaikan"}', '2026-11-11 13:00:00', '10.10.1.185'),
(9, 12, 'TAMBAH', 'tb_pengajuan', 14, NULL, '{"id_alat":18,"jenis_pengajuan":"Perbaikan"}', '2026-11-18 08:40:00', '10.10.4.118'),
(10, 1, 'TAMBAH', 'tb_penugasan', 92, NULL, '{"id_alat":18,"id_teknisi":6,"jenis_tugas":"Perbaikan"}', '2026-11-18 10:00:00', '10.10.1.123'),
(11, 1, 'UBAH', 'tb_alat', 18, '{"status_operasional":"Layak Pakai"}', '{"status_operasional":"Dalam Perbaikan"}', '2026-11-18 10:00:00', '10.10.4.25'),
(12, 1, 'TAMBAH', 'tb_penugasan', 94, NULL, '{"id_alat":5,"id_teknisi":3,"jenis_tugas":"Kalibrasi"}', '2026-11-19 09:00:00', '10.10.4.131'),
(13, 9, 'TAMBAH', 'tb_pengajuan', 15, NULL, '{"id_alat":8,"jenis_pengajuan":"Perbaikan","prioritas":"Darurat"}', '2026-11-19 14:15:00', '10.10.3.201'),
(14, 9, 'UBAH', 'tb_alat', 8, '{"status_operasional":"Layak Pakai"}', '{"status_operasional":"Rusak"}', '2026-11-19 14:15:00', '10.10.1.22'),
(15, 1, 'TAMBAH', 'tb_penugasan', 93, NULL, '{"id_alat":2,"id_teknisi":3,"jenis_tugas":"Kalibrasi"}', '2026-11-20 09:00:00', '10.10.4.56'),
(16, NULL, 'TAMBAH', 'tb_laporan_pengguna', 1, NULL, '{"id_alat":16,"jenis_masalah":"Alarm/Error"}', '2026-11-20 10:52:00', '10.10.4.173'),
(17, 12, 'TAMBAH', 'tb_pengajuan', 16, NULL, '{"id_alat":16,"jenis_pengajuan":"Perbaikan","prioritas":"Tinggi"}', '2026-11-20 11:30:00', '10.10.1.75'),
(18, 1, 'UBAH', 'tb_laporan_pengguna', 1, '{"status":"Baru"}', '{"status":"Diteruskan"}', '2026-11-20 11:35:00', '10.10.6.149'),
(19, 12, 'LOGIN', 'tb_user', 12, NULL, NULL, '2026-11-21 07:12:36', '10.10.5.73'),
(20, NULL, 'TAMBAH', 'tb_laporan_pengguna', 5, NULL, '{"id_alat":9,"jenis_masalah":"Tidak Berfungsi","status":"Baru"}', '2026-11-21 07:20:00', '10.10.4.37'),
(21, 1, 'LOGIN', 'tb_user', 1, NULL, NULL, '2026-11-21 07:45:12', '10.10.3.53'),
(22, 3, 'LOGIN', 'tb_user', 3, NULL, NULL, '2026-11-21 07:58:03', '10.10.1.229'),
(23, 4, 'TAMBAH', 'tb_penugasan', 95, NULL, '{"id_alat":10,"id_teknisi":4,"jenis_tugas":"Kalibrasi"}', '2026-11-21 08:00:00', '10.10.2.164'),
(24, 5, 'UBAH', 'tb_penugasan', 91, '{"status":"Baru"}', '{"status":"Dikerjakan"}', '2026-11-21 08:15:00', '10.10.5.212');
 
-- ---------------------------------------------------------------------
-- 5. VIEW (hasil yang tampil di UI)
-- ---------------------------------------------------------------------
-- Data alat lengkap + jadwal kalibrasi berikutnya (Kelola Alat, Scan QR, Inventaris)
CREATE OR REPLACE VIEW v_alat_lengkap AS
SELECT a.id_alat, a.kode_aset, a.kode_qr, a.nama_alat, a.merk, a.tipe_model, a.nomor_seri,
       k.nama_kategori, k.jenis AS jenis_alat, r.kode_ruangan, r.nama_ruangan, r.gedung, r.lantai,
       v.nama_vendor, kp.nama_kelompok, a.kelas_risiko, a.tanggal_pembelian, a.harga_perolehan,
       a.sumber_dana, a.status_operasional, a.tanggal_kalibrasi_terakhir, a.interval_kalibrasi,
       DATE_ADD(a.tanggal_kalibrasi_terakhir, INTERVAL a.interval_kalibrasi MONTH) AS jadwal_berikutnya,
       DATEDIFF(DATE_ADD(a.tanggal_kalibrasi_terakhir, INTERVAL a.interval_kalibrasi MONTH), CURDATE()) AS sisa_hari,
       CASE
         WHEN DATEDIFF(DATE_ADD(a.tanggal_kalibrasi_terakhir, INTERVAL a.interval_kalibrasi MONTH), CURDATE()) < 0 THEN 'Lewat Jatuh Tempo'
         WHEN DATEDIFF(DATE_ADD(a.tanggal_kalibrasi_terakhir, INTERVAL a.interval_kalibrasi MONTH), CURDATE()) <= 30 THEN 'Segera Jatuh Tempo'
         ELSE 'Terjadwal'
       END AS status_kalibrasi
FROM tb_alat a
JOIN tb_kategori k            ON k.id_kategori = a.id_kategori
JOIN tb_ruangan r             ON r.id_ruangan  = a.id_ruangan
JOIN tb_vendor v              ON v.id_vendor   = a.id_vendor
JOIN tb_kelompok_penyusutan kp ON kp.id_kelompok = a.id_kelompok;
 
-- Penyusutan garis lurus per bulan & per tahun (PMK 72/2023), mulai bulan perolehan, tanpa nilai sisa.
-- Biaya kalibrasi/perbaikan/servis TIDAK ditambahkan (dicatat sebagai beban pemeliharaan).
CREATE OR REPLACE VIEW v_penyusutan_alat AS
SELECT x.*,
       ROUND(x.beban_bulanan * x.bulan_berjalan, 2)                       AS akumulasi_penyusutan,
       ROUND(x.harga_perolehan - x.beban_bulanan * x.bulan_berjalan, 2)   AS nilai_buku,
       ROUND(x.bulan_berjalan / x.masa_bulan * 100, 1)                    AS persen_tersusut
FROM (
  SELECT a.id_alat, a.nama_alat, r.nama_ruangan, kp.nama_kelompok, kp.masa_manfaat_tahun,
         kp.tarif_garis_lurus, a.tanggal_pembelian, a.harga_perolehan,
         kp.masa_manfaat_tahun * 12                                       AS masa_bulan,
         a.harga_perolehan / (kp.masa_manfaat_tahun * 12)                 AS beban_bulanan,
         ROUND(a.harga_perolehan * kp.tarif_garis_lurus / 100, 2)         AS beban_tahunan,
         LEAST(kp.masa_manfaat_tahun * 12,
               GREATEST(0, PERIOD_DIFF(DATE_FORMAT(CURDATE(), '%Y%m'),
                                       DATE_FORMAT(a.tanggal_pembelian, '%Y%m')) + 1)) AS bulan_berjalan
  FROM tb_alat a
  JOIN tb_kelompok_penyusutan kp ON kp.id_kelompok = a.id_kelompok
  JOIN tb_ruangan r ON r.id_ruangan = a.id_ruangan
) x;
 
-- Biaya pemeliharaan per alat (dasbor biaya Administrator)
CREATE OR REPLACE VIEW v_biaya_pemeliharaan_alat AS
SELECT a.id_alat, a.nama_alat, r.nama_ruangan,
       COALESCE(SUM(CASE WHEN m.jenis_tindakan = 'Kalibrasi' THEN m.biaya END), 0)              AS biaya_kalibrasi,
       COALESCE(SUM(CASE WHEN m.jenis_tindakan = 'Perbaikan' THEN m.biaya END), 0)              AS biaya_perbaikan,
       COALESCE(SUM(CASE WHEN m.jenis_tindakan = 'Pemeliharaan Preventif' THEN m.biaya END), 0) AS biaya_preventif,
       COALESCE(SUM(m.biaya), 0)                                                                AS total_biaya,
       COUNT(m.id_kalibrasi)                                                                    AS jumlah_tindakan
FROM tb_alat a
JOIN tb_ruangan r ON r.id_ruangan = a.id_ruangan
LEFT JOIN tb_kalibrasi_maintenance m ON m.id_alat = a.id_alat
GROUP BY a.id_alat, a.nama_alat, r.nama_ruangan;
 
-- Rekap kesiapan alat per ruangan (laporan besar Supervisor)
CREATE OR REPLACE VIEW v_rekap_ruangan AS
SELECT r.id_ruangan, r.kode_ruangan, r.nama_ruangan,
       COUNT(a.id_alat)                                              AS total_alat,
       SUM(a.status_operasional = 'Layak Pakai')                     AS layak_pakai,
       SUM(a.status_operasional = 'Dalam Perbaikan')                 AS dalam_perbaikan,
       SUM(a.status_operasional = 'Rusak')                           AS rusak,
       ROUND(SUM(a.status_operasional = 'Layak Pakai') / COUNT(a.id_alat) * 100, 1) AS persen_kesiapan
FROM tb_ruangan r
LEFT JOIN tb_alat a ON a.id_ruangan = r.id_ruangan
GROUP BY r.id_ruangan, r.kode_ruangan, r.nama_ruangan;
 
-- Kinerja teknisi (Administrator & Supervisor)
CREATE OR REPLACE VIEW v_kinerja_teknisi AS
SELECT u.id_user AS id_teknisi, u.nama, u.spesialisasi,
       COUNT(t.id_penugasan)                                                AS total_tugas,
       SUM(t.status = 'Selesai')                                            AS tugas_selesai,
       SUM(t.status <> 'Selesai')                                           AS tugas_aktif,
       SUM(t.status = 'Selesai' AND DATE(t.tanggal_selesai) <= t.tenggat)   AS tepat_waktu,
       ROUND(SUM(t.status = 'Selesai' AND DATE(t.tanggal_selesai) <= t.tenggat)
             / NULLIF(SUM(t.status = 'Selesai'), 0) * 100, 1)               AS persen_tepat_waktu,
       ROUND(AVG(CASE WHEN t.status = 'Selesai'
                      THEN TIMESTAMPDIFF(HOUR, t.tanggal_tugas, t.tanggal_selesai) END), 1) AS rata_jam_penyelesaian
FROM tb_user u
LEFT JOIN tb_penugasan t ON t.id_teknisi = u.id_user
WHERE u.role = 'Teknisi'
GROUP BY u.id_user, u.nama, u.spesialisasi;
 
-- Kinerja teknisi untuk setiap alat (fitur pengawasan Supervisor)
CREATE OR REPLACE VIEW v_kinerja_teknisi_per_alat AS
SELECT a.id_alat, a.nama_alat, r.nama_ruangan, u.id_user AS id_teknisi, u.nama AS nama_teknisi,
       COUNT(t.id_penugasan)                                              AS total_tugas,
       SUM(t.status = 'Selesai')                                          AS selesai,
       SUM(t.status = 'Selesai' AND DATE(t.tanggal_selesai) <= t.tenggat) AS tepat_waktu,
       ROUND(AVG(CASE WHEN t.status = 'Selesai'
                      THEN TIMESTAMPDIFF(HOUR, t.tanggal_tugas, t.tanggal_selesai) END), 1) AS rata_jam_penyelesaian,
       MAX(t.tanggal_selesai)                                             AS terakhir_ditangani
FROM tb_penugasan t
JOIN tb_alat a    ON a.id_alat = t.id_alat
JOIN tb_ruangan r ON r.id_ruangan = a.id_ruangan
JOIN tb_user u    ON u.id_user = t.id_teknisi
GROUP BY a.id_alat, a.nama_alat, r.nama_ruangan, u.id_user, u.nama;
 
-- ---------------------------------------------------------------------
-- 6. TRIGGER (aturan otomatis - sama persis dengan logika di UI)
-- ---------------------------------------------------------------------
DELIMITER $$
 
-- Pengajuan perbaikan dari Supervisor -> alat ditandai Rusak
CREATE TRIGGER trg_pengajuan_ai AFTER INSERT ON tb_pengajuan
FOR EACH ROW
BEGIN
  IF NEW.jenis_pengajuan = 'Perbaikan' THEN
    UPDATE tb_alat SET status_operasional = 'Rusak', updated_at = NOW()
    WHERE id_alat = NEW.id_alat AND status_operasional = 'Layak Pakai';
  END IF;
END$$
 
-- Penugasan dibuat Admin -> pengajuan "Didelegasikan", laporan "Diteruskan", alat "Dalam Perbaikan"
CREATE TRIGGER trg_penugasan_ai AFTER INSERT ON tb_penugasan
FOR EACH ROW
BEGIN
  IF NEW.id_pengajuan IS NOT NULL THEN
    UPDATE tb_pengajuan SET status = 'Didelegasikan' WHERE id_pengajuan = NEW.id_pengajuan;
  END IF;
  IF NEW.id_laporan IS NOT NULL THEN
    UPDATE tb_laporan_pengguna SET status = 'Diteruskan' WHERE id_laporan = NEW.id_laporan;
  END IF;
  IF NEW.jenis_tugas = 'Perbaikan' THEN
    UPDATE tb_alat SET status_operasional = 'Dalam Perbaikan', updated_at = NOW() WHERE id_alat = NEW.id_alat;
  END IF;
END$$
 
-- Hasil tindakan teknisi disimpan -> status alat, tanggal kalibrasi, tugas, pengajuan & laporan diperbarui
CREATE TRIGGER trg_kalibrasi_ai AFTER INSERT ON tb_kalibrasi_maintenance
FOR EACH ROW
BEGIN
  DECLARE v_jenis VARCHAR(10);
  SELECT k.jenis INTO v_jenis FROM tb_alat a JOIN tb_kategori k ON k.id_kategori = a.id_kategori
  WHERE a.id_alat = NEW.id_alat;
 
  UPDATE tb_alat
  SET status_operasional = IF(NEW.status_hasil = 'Tidak Laik', 'Rusak', 'Layak Pakai'),
      tanggal_kalibrasi_terakhir = IF(NEW.jenis_tindakan = 'Kalibrasi'
                                      OR (NEW.jenis_tindakan = 'Pemeliharaan Preventif' AND v_jenis = 'Non-Medis'),
                                      DATE(NEW.tanggal_pelaksanaan), tanggal_kalibrasi_terakhir),
      updated_by = NEW.id_teknisi, updated_at = NOW()
  WHERE id_alat = NEW.id_alat;
 
  IF NEW.id_penugasan IS NOT NULL THEN
    UPDATE tb_penugasan SET status = 'Selesai', tanggal_selesai = NEW.tanggal_pelaksanaan,
           tanggal_mulai = COALESCE(tanggal_mulai, NEW.tanggal_pelaksanaan)
    WHERE id_penugasan = NEW.id_penugasan;
    UPDATE tb_pengajuan p JOIN tb_penugasan t ON t.id_pengajuan = p.id_pengajuan
    SET p.status = 'Selesai' WHERE t.id_penugasan = NEW.id_penugasan;
    UPDATE tb_laporan_pengguna l JOIN tb_penugasan t ON t.id_pengajuan = l.id_pengajuan
    SET l.status = 'Selesai' WHERE t.id_penugasan = NEW.id_penugasan;
  END IF;
END$$
 
DELIMITER ;
