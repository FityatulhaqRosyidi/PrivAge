# PrivAge — CLI

Dua program terminal yang berjalan terpisah:

- **Issuer:** menerbitkan atribut privat sintetis dan membuat proof Groth16.
- **Verifier / Anstigram:** menerima proof yang dimasukkan pengguna, memverifikasinya, lalu mengizinkan registrasi akun demo.

Tidak ada browser, server HTTP, atau pengiriman proof otomatis. Rangkaian Groth16, format proof, kebijakan usia, dan pemeriksaan verifier dipertahankan.

## Persiapan

Buka PowerShell di `D:\Github\PrivAge`. Pada instalasi baru, jalankan:

```powershell
npm.cmd ci
npm.cmd run setup
```

Jika `node_modules/` dan artefak Groth16 sudah tersedia, langsung jalankan kedua CLI. Setup tidak perlu diulang untuk refactor ini karena rangkaian tidak berubah. Setelah mengubah rangkaian dan menjalankan setup baru, mulai ulang kedua CLI.

## Menjalankan dua terminal

**Terminal 1 — issuer**

```powershell
cd D:\Github\PrivAge
npm.cmd run issuer
```

Issuer membuat kunci sementara dan menyimpan **kunci publik saja** ke `runtime/issuer-public.json`. Tunggu bantuan issuer muncul, kemudian jalankan verifier.

**Terminal 2 — verifier**

```powershell
cd D:\Github\PrivAge
npm.cmd run verifier
```

Verifier memuat kunci issuer satu kali saat mulai. Kunci kepercayaan tidak diambil dari proof pengguna. Jika issuer dimulai ulang dan kuncinya berubah, mulai ulang verifier juga.

## Alur demo

Perintah berikut diketik **di dalam CLI yang sudah berjalan**, bukan sebagai perintah PowerShell.

| Urutan | Terminal | Perintah | Hasil |
| --- | --- | --- | --- |
| 1 | Issuer | `issue exact` | Atribut privat untuk pengguna tepat pada batas usia disimpan di memori issuer |
| 2 | Verifier | `session` | Parameter sesi ditampilkan dan disimpan ke `runtime/request.json` |
| 3 | Issuer | `prove @runtime/request.json` | Proof dibuat, ditampilkan, dan disimpan ke `runtime/proof.json` |
| 4 | Verifier | `verify @runtime/proof.json` | Pengguna meminta verifier membaca dan memeriksa proof tersebut |
| 5 | Verifier | `register pengguna_demo` | Akun dibuat jika sesi berhasil diverifikasi |

**Tempel manual JSON juga didukung.** Salin JSON satu baris dari keluaran verifier, lalu ketik di issuer:

```text
prove {JSON parameter sesi yang disalin}
```

Salin JSON satu baris dari keluaran issuer, lalu ketik di verifier:

```text
verify {JSON paket proof yang disalin}
```

Ganti seluruh bagian `{...}` dengan JSON sebenarnya, tanpa menambah kurung lagi. Paket harus berisi **`proof` dan `publicSignals`**, bukan hanya objek `proof`. Alternatif `@file` menerima JSON yang diformat beberapa baris. Path relatif dihitung dari folder proyek; untuk path dengan spasi, gunakan `@"D:\folder saya\proof.json"`.

File tidak dibaca otomatis oleh layanan lain. Menulis `runtime/proof.json` belum membuat verifier menerima proof; pengguna tetap harus menjalankan `verify`.

## Perintah

| Issuer | Fungsi |
| --- | --- |
| `issue exact` | Tanggal lahir 1 Desember 2010; tepat pada batas |
| `issue above` | Tanggal lahir 30 November 2010; di atas batas |
| `issue below` | Tanggal lahir 2 Desember 2010; di bawah batas |
| `issue leap` | Tanggal lahir 29 Februari 2008; data uji kabisat |
| `show` | Menampilkan atribut **privat** aktif di terminal issuer; jangan salin atribut ini ke verifier |
| `prove <JSON atau @file>` | Membuat proof dari atribut aktif dan parameter sesi verifier |

| Verifier | Fungsi |
| --- | --- |
| `session` | Membuat sesi aktif baru dengan challenge acak, berlaku lima menit |
| `verify <JSON atau @file>` | Memeriksa proof terhadap sesi aktif dan kebijakan verifier |
| `register <username>` | Membuat satu akun demo setelah verifikasi berhasil |

Kedua CLI mendukung `help` dan `exit`. Ctrl+C juga menghentikan proses. Atribut, kunci privat issuer, sesi, dan akun hanya berada di memori proses masing-masing. File di `runtime/` berisi kunci publik, permintaan publik, dan paket proof; folder ini diabaikan Git.

Untuk percobaan lain, buat `session` baru dan ulangi penerbitan/pembuktian. Proof sesi lama akan ditolak. `issue below` dapat menerbitkan atribut autentik, tetapi atribut itu gagal menghasilkan proof kelayakan usia. File proof lama dibersihkan saat `issue` atau `prove` dimulai agar tidak tertukar dengan hasil percobaan baru.

## Pengujian

```powershell
npm.cmd test
```

Pengujian mencakup kendala rangkaian, atribut palsu, issuer asing, proof rusak, konteks berbeda, replay, serta alur dua proses CLI dengan tempel JSON dan input file manual. Pengujian menggunakan folder runtime sementara yang terpisah dari sesi demo. Hasil disimpan ke `results/cli-tests.json`.

Pesan `Error in template` pada kasus negatif merupakan penolakan kendala yang memang diuji. Gunakan status `PASS`/`FAIL` dan kode keluar proses untuk menilai hasil.

## Struktur kode

| File | Tanggung jawab |
| --- | --- |
| `Issuer/cli.mjs` | Perintah penerbitan atribut dan pembentukan proof |
| `Issuer/issuer.mjs` | Penandatanganan atribut dan pembuktian Groth16 |
| `Anstigram/cli.mjs` | Input manual proof dan perintah registrasi |
| `Anstigram/verifier.mjs` | Pemeriksaan konteks, proof, sesi, dan izin registrasi |
| `lib/cli.mjs` | Pembacaan perintah/JSON dan penyimpanan file publik |
| `lib/policy.mjs` | Kebijakan usia dan validasi kalender |
| `circuits/age.circom` | Autentikasi atribut, perbandingan tanggal, pengikat sesi |
| `scripts/setup.mjs`, `scripts/compile.mjs` | Pembangunan artefak Groth16 |
| `scripts/test-cli.mjs` | Pengujian regresi dan integrasi CLI |

## Laporan dan batas prototipe

[Makalah](makalah_filsafat_ilmu.md), [PRD](PRD.md), dan hasil penelitian lama dalam `results/` tetap menjadi catatan **versi web sebelum refactor**. Angka dan pengujian browser dalam makalah tidak dinyatakan sebagai hasil versi CLI. Bagian laporan yang terdampak dijelaskan dalam [REFACTOR.md](REFACTOR.md).

Kebijakan demo tetap memakai tanggal pemeriksaan **1 Desember 2026** dan ambang **16 tahun**, bukan tanggal komputer saat ini. Pada tahun nonkabisat, ulang tahun 29 Februari diperlakukan mulai 1 Maret.

Issuer masih merupakan simulasi dengan data sintetis dan mengetahui rahasia pemegang. Pada versi ini issuer juga menjalankan pembuktian. Dua proses CLI belum merupakan isolasi infrastruktur antarorganisasi. Belum ada validasi identitas pemerintah, pencabutan kredensial, pengikatan kredensial pada manusia, pembatasan satu akun per orang, atau penyimpanan akun permanen.
