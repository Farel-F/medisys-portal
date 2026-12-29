-- =====================================================================
--  MEDISYS PORTAL - Contoh query (JOIN) untuk setiap tampilan di UI
--  Jalankan di phpMyAdmin > medisys_db > tab SQL. Hasilnya sama dengan
--  angka yang tampil di aplikasi.
-- =====================================================================
USE medisys_db;
 
-- 1. LOGIN (semua peran) - password dicek di PHP dengan password_verify()
SELECT id_user, nama, role, jabatan, id_ruangan, password
FROM tb_user WHERE username = 'admin.dedi' AND status_akun = 'Aktif';
 
-- 2. PENGGUNA - hasil scan QR (data live 1 alat)
SELECT * FROM v_alat_lengkap WHERE kode_qr = (SELECT kode_qr FROM tb_alat WHERE id_alat = 8);
 
--    riwayat pemeliharaan terakhir alat yang dipindai
SELECT m.tanggal_pelaksanaan, m.jenis_tindakan, m.hasil, m.status_hasil, m.no_sertifikat, u.nama AS teknisi
FROM tb_kalibrasi_maintenance m
JOIN tb_user u ON u.id_user = m.id_teknisi
WHERE m.id_alat = 8
ORDER BY m.tanggal_pelaksanaan DESC LIMIT 5;
 
-- 3. ADMINISTRATOR - kartu KPI beranda
SELECT status_operasional, COUNT(*) AS jumlah FROM tb_alat GROUP BY status_operasional;
SELECT status_kalibrasi, COUNT(*) AS jumlah FROM v_alat_lengkap GROUP BY status_kalibrasi;
SELECT COUNT(*) AS pengajuan_menunggu FROM tb_pengajuan WHERE status = 'Menunggu';
 
-- 4. ADMINISTRATOR - grafik biaya pemeliharaan 12 bulan terakhir
SELECT DATE_FORMAT(m.tanggal_pelaksanaan, '%Y-%m') AS bulan, m.jenis_tindakan, SUM(m.biaya) AS total_biaya
FROM tb_kalibrasi_maintenance m
WHERE m.tanggal_pelaksanaan >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)
GROUP BY bulan, m.jenis_tindakan
ORDER BY bulan;
 
-- 5. ADMINISTRATOR - nilai aset per kategori (nilai buku + akumulasi penyusutan)
SELECT k.nama_kategori, SUM(p.harga_perolehan) AS harga_perolehan,
       SUM(p.akumulasi_penyusutan) AS akumulasi, SUM(p.nilai_buku) AS nilai_buku
FROM v_penyusutan_alat p
JOIN tb_alat a     ON a.id_alat = p.id_alat
JOIN tb_kategori k ON k.id_kategori = a.id_kategori
GROUP BY k.nama_kategori
ORDER BY harga_perolehan DESC;
 
-- 6. ADMINISTRATOR - tabel penyusutan per alat (per bulan & per tahun) + total
SELECT nama_alat, nama_ruangan, nama_kelompok, tanggal_pembelian, harga_perolehan,
       ROUND(beban_bulanan, 0) AS per_bulan, beban_tahunan AS per_tahun,
       CONCAT(bulan_berjalan, '/', masa_bulan) AS bulan_ke, akumulasi_penyusutan, nilai_buku, persen_tersusut
FROM v_penyusutan_alat ORDER BY id_alat;
 
SELECT SUM(harga_perolehan) AS total_perolehan, SUM(akumulasi_penyusutan) AS total_akumulasi,
       SUM(nilai_buku) AS total_nilai_buku,
       SUM(IF(bulan_berjalan < masa_bulan, beban_bulanan, 0)) AS penyusutan_per_bulan,
       SUM(IF(bulan_berjalan < masa_bulan, beban_tahunan, 0)) AS penyusutan_per_tahun
FROM v_penyusutan_alat;
 
-- 7. ADMINISTRATOR - biaya pemeliharaan per alat (tidak ikut disusutkan)
SELECT * FROM v_biaya_pemeliharaan_alat ORDER BY total_biaya DESC;
 
-- 8. ADMINISTRATOR - daftar pengajuan menunggu + pengaju + ruangan
SELECT p.kode_tiket, a.nama_alat, r.nama_ruangan, u.nama AS pengaju, p.jenis_pengajuan, p.prioritas, p.deskripsi, p.tanggal_pengajuan
FROM tb_pengajuan p
JOIN tb_alat a    ON a.id_alat = p.id_alat
JOIN tb_ruangan r ON r.id_ruangan = p.id_ruangan
JOIN tb_user u    ON u.id_user = p.id_user
WHERE p.status = 'Menunggu'
ORDER BY FIELD(p.prioritas, 'Darurat', 'Tinggi', 'Sedang', 'Rendah'), p.tanggal_pengajuan;
 
-- 9. ADMINISTRATOR - laporan pengguna (scan QR) yang belum ditangani
SELECT l.tanggal_lapor, a.nama_alat, r.nama_ruangan, l.nama_pelapor, l.peran_pelapor, l.jenis_masalah, l.deskripsi
FROM tb_laporan_pengguna l
JOIN tb_alat a    ON a.id_alat = l.id_alat
JOIN tb_ruangan r ON r.id_ruangan = a.id_ruangan
WHERE l.status = 'Baru';
 
-- 10. ADMINISTRATOR - audit trail (LEFT JOIN karena pengguna tanpa akun id_user-nya NULL)
SELECT l.waktu, COALESCE(u.nama, 'Pengguna (tanpa akun)') AS pengguna, l.aksi, l.nama_tabel, l.id_record,
       l.nilai_sebelum, l.nilai_sesudah, l.ip_address
FROM tb_log_aktivitas l
LEFT JOIN tb_user u ON u.id_user = l.id_user
ORDER BY l.waktu DESC;
 
-- 11. TEKNISI - tugas aktif saya (contoh: Budi, id_user = 3)
SELECT t.kode_tugas, t.jenis_tugas, t.prioritas, t.status, t.tenggat, a.nama_alat, r.nama_ruangan,
       DATEDIFF(t.tenggat, CURDATE()) AS sisa_hari, p.kode_tiket, p.deskripsi
FROM tb_penugasan t
JOIN tb_alat a     ON a.id_alat = t.id_alat
JOIN tb_ruangan r  ON r.id_ruangan = a.id_ruangan
LEFT JOIN tb_pengajuan p ON p.id_pengajuan = t.id_pengajuan
WHERE t.id_teknisi = 3 AND t.status <> 'Selesai'
ORDER BY t.tenggat;
 
-- 12. SUPERVISOR - laporan besar seluruh ruangan, lalu dikerucutkan (dropdown)
SELECT * FROM v_rekap_ruangan;                         -- "Semua Ruangan"
SELECT * FROM v_rekap_ruangan WHERE id_ruangan = 6;    -- dropdown dipilih: Rawat Inap Melati
SELECT * FROM v_alat_lengkap WHERE nama_ruangan = 'Rawat Inap Melati';
 
-- 13. SUPERVISOR - pengawasan kinerja teknisi untuk setiap alat
SELECT * FROM v_kinerja_teknisi;
SELECT * FROM v_kinerja_teknisi_per_alat ORDER BY id_alat;
SELECT * FROM v_kinerja_teknisi_per_alat WHERE nama_ruangan = 'Intensive Care Unit (ICU)';
 
-- 14. SUPERVISOR - lacak pengajuan saya + teknisi yang menangani
SELECT p.kode_tiket, a.nama_alat, p.status, t.kode_tugas, t.status AS status_tugas, tk.nama AS teknisi, t.tenggat
FROM tb_pengajuan p
JOIN tb_alat a ON a.id_alat = p.id_alat
LEFT JOIN tb_penugasan t ON t.id_pengajuan = p.id_pengajuan
LEFT JOIN tb_user tk     ON tk.id_user = t.id_teknisi
WHERE p.id_user = 12
ORDER BY p.tanggal_pengajuan DESC;
 
-- 15. Uji TRIGGER (jalankan berurutan, lalu cek status alat)
-- INSERT INTO tb_pengajuan (kode_tiket,id_alat,id_ruangan,id_user,jenis_pengajuan,prioritas,deskripsi,status,tanggal_pengajuan)
-- VALUES ('PGJ-UJI-0001',3,1,7,'Perbaikan','Tinggi','Uji trigger pengajuan','Menunggu',NOW());
-- SELECT status_operasional FROM tb_alat WHERE id_alat = 3;   -- menjadi 'Rusak'
