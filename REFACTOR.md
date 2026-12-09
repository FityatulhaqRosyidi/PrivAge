# Refactor CLI — 7 Desember 2026

## Perubahan aplikasi

Antarmuka browser dan layanan HTTP diganti dengan dua proses terminal: issuer dan verifier. Pengguna memindahkan parameter sesi dan paket proof dengan menempel JSON atau memasukkan path berkas secara eksplisit. Tidak ada komunikasi jaringan ataupun verifikasi otomatis ketika file proof dibuat.

Issuer menjalankan penerbitan atribut sekaligus pembuatan proof, sesuai kebutuhan baru. Verifier memuat kunci publik issuer saat startup, membuat challenge sendiri, memeriksa konteks dan proof, lalu mengendalikan registrasi. Kunci privat issuer dan atribut aktif tetap berada di memori issuer; verifier tidak memuatnya.

`circuits/age.circom`, `lib/policy.mjs`, `Anstigram/verifier.mjs`, dan skrip setup dipertahankan. Format lima masukan privat, enam masukan publik, satu keluaran publik, serta paket `proof`/`publicSignals` tetap sama. Artefak Groth16 yang tersedia dapat dipakai tanpa kompilasi atau setup ulang.

File frontend, `server.mjs`, pengujian browser, dan evaluasi berbasis HTTP dihapus dari versi aktif. Dependensi Playwright dihapus. Pengujian CLI baru menulis `results/cli-tests.json`; pengujian tersebut merupakan regresi fungsional, bukan benchmark pengganti penelitian sebelumnya.

## Status laporan

Isi `makalah_filsafat_ilmu.md`, `catatan_penyusunan_makalah.md`, `PRD.md`, serta seluruh file hasil eksperimen yang sudah ada sebelum refactor tidak diubah. Semuanya tetap mendokumentasikan versi web. Mempertahankan file tersebut tidak berarti seluruh keterangannya berlaku untuk versi CLI.

Sumber versi sebelum refactor tersimpan pada commit Git:

```text
12cc02e7c9340a5e74cb6a872847e1cbb3d554b4
```

Commit ini menjadi acuan untuk mengambil kembali aplikasi serta skrip pengujian web. Hash sumber dalam `results/evaluation.json` mengacu pada sumber sebelum refactor, bukan file CLI sekarang.

## Jika makalah akan mendeskripsikan versi CLI

| Bagian makalah | Penyesuaian yang diperlukan |
| --- | --- |
| Abstrak, metode dan temuan | Sebutkan dua CLI dan input proof manual; hasil browser harus ditandai sebagai eksperimen versi sebelumnya atau diganti dengan hasil CLI yang terukur |
| 4.1, artefak penelitian | Tambahkan entry point CLI; ganti rujukan terhadap skrip pengujian web yang sudah tidak aktif |
| 4.3–4.4, prosedur dan keterlacakan | Ubah HTTP/browser menjadi perpindahan JSON/file manual; jelaskan metode pengujian baru serta pemisahan hasil lama |
| 5.1, arsitektur | Ubah satu proses menjadi dua proses; peran pembuktian sekarang dijalankan dalam issuer, bukan browser pengguna |
| 5.3, sesi dan registrasi | Ganti cookie dan tombol registrasi dengan sesi aktif dalam verifier dan perintah `register`; kontrol izin registrasi tetap berlaku |
| 5.4, lingkungan | Hapus kebutuhan port HTTP dan browser untuk versi aktif; perbarui dependensi dan lingkungan jika dilakukan pengukuran baru |
| 6.1–6.3, hasil | Bedakan 23 pemeriksaan web dan tiga pemeriksaan browser lama dari pengujian CLI. Jangan mengganti label hasil browser menjadi CLI |
| 6.4–6.5, pembahasan | Sesuaikan penjelasan antarmuka, metadata koneksi, dan lokasi pemrosesan data privat. Analisis tentang sumber kepercayaan dan batas bukti masih relevan |
| 7.1 dan 7.3, simpulan dan keterbatasan | Sesuaikan ringkasan hasil dan dua proses; nyatakan bahwa issuer menjalankan pembuktian |
| Ketersediaan artefak | Cantumkan sumber versi CLI serta commit sumber web agar hasil lama tetap terlacak |

Angka rata-rata **505,25 ms** dan **20,77 ms**, statistik ukuran bukti, serta hasil Edge tetap merupakan pengukuran versi web/Node.js pada eksperimen lama. Walaupun rangkaian dan fungsi pembuktian dasarnya sama, angka tersebut tidak otomatis menjadi hasil eksperimen CLI. Jika ingin melaporkan kinerja CLI, lakukan pengukuran dengan batas waktu yang dinyatakan, terutama pemisahan waktu komputasi dari waktu mengetik/menyalin proof.

Kajian ontologi, epistemologi, aksiologi, referensi, rumusan relasi kriptografis, dan kebijakan usia dapat dipertahankan selama klaim yang menyebut browser atau lokasi pembuktian disesuaikan. PRD juga masih menyebut prototipe web dan pembuktian pada perangkat pengguna; kebutuhan itu perlu diperbarui jika PRD dipakai sebagai spesifikasi versi aktif.
