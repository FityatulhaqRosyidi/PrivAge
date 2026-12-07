# PrivAge

Prototipe penelitian verifikasi batas usia dengan Groth16, beserta makalah filsafat ilmu dan bukti pengujiannya.

- [Makalah lengkap](makalah_filsafat_ilmu.md)
- [Catatan penyusunan dan pemeriksaan sumber](catatan_penyusunan_makalah.md)
- [Hasil pengujian dan pengukuran](results/evaluation.json)
- [Data pengukuran CSV](results/measurements.csv)
- [Pengujian browser](results/browser.json)
- [Kebutuhan awal](PRD.md)

## Menjalankan

Prasyarat: Node.js dan npm. Pengujian browser menggunakan Microsoft Edge yang terpasang lokal. Versi yang dipakai pada eksperimen dicatat di `results/evaluation.json`.

```powershell
npm.cmd ci
npm.cmd run setup
npm.cmd start
```

Jika npm pada lingkungan Anda memerlukan sertifikat sistem Windows, jalankan npm melalui Node dengan opsi `--use-system-ca`; jangan menonaktifkan pemeriksaan sertifikat TLS.

Buka **http://127.0.0.1:3100**. Penerbit simulasi berjalan di **http://127.0.0.1:3101**. Pilih identitas sintetis, ambil atribut, buat bukti, lalu daftarkan nama akun demo. Bukti dibuat oleh snarkjs di browser. Server verifier menerima objek `proof` dan `publicSignals`; tanggal lahir, rahasia, dan tanda tangan tidak dikirim ke endpoint verifikasi.

Artefak untuk workspace saat ini sudah tersedia dalam `artifacts/`. Perintah `setup` diperlukan pada checkout baru atau setelah rangkaian berubah; proses ini membuat kunci baru. Mulai ulang server setelah membangun ulang kunci. Artefak build dan `node_modules` tidak disertakan dalam Git.

## Mengulang evaluasi

```powershell
npm.cmd test
npm.cmd run test:browser
```

Jalankan berurutan agar kedua pengujian tidak berebut CPU saat pengukuran. Skrip memakai port lokal sementara dan menutup layanan setelah selesai. `npm.cmd test` mencatat sepuluh pengukuran setelah pengujian fungsional dan satu pemanasan khusus. Durasi `fullProve` mencakup pembacaan artefak lokal, perhitungan witness, dan pembentukan bukti; durasi verifikasi hanya mencakup `groth16.verify`. Angka browser merupakan satu observasi alur dengan pemuatan berkas melalui HTTP lokal, sehingga tidak boleh digabung dengan statistik Node.js.

Pesan `Error in template` pada kasus negatif merupakan penolakan kendala yang sengaja diuji. Gunakan status `PASS`/`FAIL` dan kode keluar proses untuk menilai keberhasilan pengujian. Skrip akan menimpa berkas hasil akhir; salin hasil yang ingin dipertahankan sebelum mengulang eksperimen. Pengukuran baru tidak otomatis memperbarui angka di makalah.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `circuits/age.circom` | Autentikasi atribut EdDSA-Poseidon, batas usia, pengikat sesi |
| `Issuer/issuer.mjs` | Penerbit atribut sintetis dengan kunci sementara |
| `Anstigram/` | Verifier dan antarmuka browser |
| `lib/policy.mjs` | Validasi kalender, penghitungan tanggal batas, format field |
| `server.mjs` | Layanan HTTP lokal untuk dua peran |
| `scripts/setup.mjs` | Kompilasi, penyiapan parameter, dan verifikasi kunci |
| `scripts/compile.mjs` | Pembungkus WASI dengan penanganan path Windows |
| `scripts/evaluate.mjs` | Pengujian fungsional dan pengukuran berulang |
| `scripts/browser-test.mjs` | Pengujian browser otomatis dengan Playwright |
| `results/` | Hasil mentah, transkrip publik, log, dan bukti visual |
| `artifacts/manifest.json` | Hash SHA-256 artefak yang dibangun |

## Ruang lingkup

Tanggal pemeriksaan demo adalah **1 Desember 2026**, bukan tanggal sistem yang bergerak. Ambang usia adalah **16 tahun**. Kelahiran 29 Februari mencapai ulang tahun pada 1 Maret pada tahun nonkabisat menurut aturan prototipe.

Penerbit hanya mengesahkan identitas sintetis yang sudah ditentukan. Penerbit juga mengetahui rahasia pemegang. Tidak ada validasi identitas pemerintah, pengikatan manusia ke kredensial, pencabutan kredensial, pembatasan satu akun per orang, atau penyimpanan akun permanen. Layanan berada dalam satu proses, memakai HTTP loopback, dan parameter Groth16 dibuat oleh satu operator. Prototipe ini belum siap dipublikasikan sebagai layanan identitas atau media sosial produksi.

Privasi yang diuji adalah tidak dikirimkannya field dan nilai privat ke verifier pada alur yang diuji. Parameter publik, hasil kelayakan, nama akun, dan metadata koneksi tetap diketahui platform. Pengujian bukan audit keamanan independen atau pembuktian formal keamanan seluruh aplikasi.
