# Product Requirements Document (PRD) — PrivAge

| Atribut | Nilai |
| --- | --- |
| Produk | PrivAge |
| Versi | 0.1 — draf kebutuhan produk |
| Cakupan | Prototipe web untuk tugas akhir |
| Dokumen acuan | 13523116_Proposal TA_Dec1.pdf, Fityatul Haq Rosyidi |

## 1. Ringkasan produk

PrivAge memungkinkan calon pengguna membuktikan bahwa ia telah mencapai usia minimum saat mendaftar di prototipe media sosial, tanpa mengirim tanggal lahirnya ke platform. Pengguna membuat bukti zero-knowledge berbasis zk-SNARK Groth16 di perangkatnya. Platform memeriksa bukti itu dan menggunakan hasilnya untuk memutuskan apakah registrasi dapat dilanjutkan.

Deklarasi mandiri memungkinkan pengguna memberikan tanggal lahir yang keliru. Pemeriksaan dokumen identitas oleh platform dapat mengungkap informasi pribadi melebihi yang dibutuhkan untuk keputusan registrasi. PrivAge mengatasi kedua masalah tersebut dengan memakai atribut tanggal lahir tervalidasi dari penerbit tepercaya dan membuktikan pemenuhan batas usia tanpa mengungkap atribut tersebut kepada platform.

## 2. Tujuan dan ruang lingkup

1. Mengintegrasikan pembuktian dan verifikasi Groth16 ke alur registrasi akun pada prototipe media sosial.
2. Mengizinkan pengguna yang tepat mencapai atau telah melampaui batas usia untuk melanjutkan registrasi berdasarkan bukti sah. Registrasi tetap terblokir jika bukti kelayakan gagal diperoleh atau gagal diverifikasi.
3. Menjaga kerahasiaan tanggal lahir dari platform selama verifikasi dan mengukur waktu pembuatan bukti, waktu verifikasi, serta ukuran bukti.

| Dalam cakupan MVP | Di luar cakupan MVP |
| --- | --- |
| Penerbitan atribut tanggal lahir tervalidasi, pembuatan bukti di sisi pengguna, dan verifikasi oleh platform prototipe. | Integrasi dengan platform media sosial yang beroperasi. |
| Keputusan untuk melanjutkan atau menolak registrasi, dengan 16 tahun sebagai ambang pada skenario demo. | Pembatasan konten atau fitur setelah registrasi. |
| Pengujian fungsional, pemeriksaan pengungkapan informasi, dan evaluasi performa. | Jaminan anonimitas atau ketidaktertautan pengguna secara menyeluruh. |

## 3. Aktor

| Aktor | Tanggung jawab |
| --- | --- |
| Penerbit tepercaya (*trusted issuer*) | Memvalidasi tanggal lahir dan menerbitkan atribut yang keaslian dan integritasnya dapat diperiksa secara kriptografis. |
| Calon pengguna (*prover*) | Memperoleh atribut dari penerbit, membuat bukti secara lokal, dan mengirim bukti beserta masukan publik ke platform. |
| Platform media sosial (*verifier*) | Menetapkan kebijakan usia dan tanggal pemeriksaan yang berlaku, memverifikasi bukti, dan menentukan apakah registrasi dapat dilanjutkan. |

## 4. Alur utama

1. Calon pengguna memperoleh atribut tanggal lahir tervalidasi dari penerbit tepercaya.
2. Saat pengguna memulai registrasi, platform menetapkan batas usia minimum dan tanggal pemeriksaan yang digunakan dalam pembuktian.
3. Aplikasi di sisi pengguna membuat bukti Groth16. Bukti menyatakan bahwa tanggal lahir privat sesuai dengan atribut autentik dari penerbit tepercaya dan memenuhi batas usia pada tanggal pemeriksaan.
4. Aplikasi mengirim bukti serta masukan publik ke platform. Platform memeriksa bukti dengan *verification key* dan mencocokkan masukan publik dengan kebijakan registrasi yang berlaku.
5. Pengguna dapat melanjutkan registrasi setelah bukti diterima. Jika pembuatan bukti gagal, bukti ditolak, atau verifikasi belum selesai, registrasi tidak dapat dilanjutkan.

## 5. Kebutuhan fungsional MVP

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| FR-01 | Penerbit tepercaya menyediakan atribut tanggal lahir tervalidasi untuk calon pengguna. | Atribut yang diterbitkan untuk data uji yang sah dapat digunakan untuk pembuktian. Atribut yang dimodifikasi, tidak diterbitkan, atau berasal dari penerbit di luar konfigurasi kepercayaan gagal menghasilkan bukti yang diterima. |
| FR-02 | Platform menetapkan batas usia dan tanggal pemeriksaan. Rangkaian memakai representasi tanggal numerik yang konsisten dan membandingkan usia berdasarkan tanggal kalender. | Dengan ambang 16 tahun, pengguna pada hari ulang tahun ke-16 dan pengguna yang lebih tua memenuhi syarat. Pengguna yang berulang tahun ke-16 esok hari belum memenuhi syarat. |
| FR-03 | Aplikasi web menghasilkan bukti Groth16 di sisi pengguna. Rangkaian mengikat tanggal lahir privat ke atribut autentik dari penerbit tepercaya serta memeriksa kelayakan usia. | Bukti yang dapat diterima dihasilkan dengan atribut sah yang memenuhi syarat. Mengganti tanggal lahir tanpa memperbarui atribut melalui penerbit menggagalkan pembuktian. |
| FR-04 | Platform memverifikasi bukti Groth16 dengan *verification key* untuk rangkaian yang digunakan dan memeriksa kecocokan masukan publik dengan kebijakan registrasi. | Platform hanya menerima bukti yang sah untuk batas usia dan tanggal pemeriksaan yang ditetapkannya. Bukti rusak dan bukti sah untuk konteks kebijakan yang berbeda sama-sama ditolak. |
| FR-05 | Keputusan verifier mengendalikan kelanjutan registrasi di sisi platform dan ditampilkan kepada pengguna. | Hasil valid membuka langkah registrasi berikutnya. Bukti yang hilang, gagal dibuat, atau ditolak membuat registrasi tetap terblokir. Pengguna dapat mengetahui apakah ia dapat melanjutkan tanpa ditampilkan tanggal lahirnya. |

## 6. Data dan kebutuhan nonfungsional

| Data | Akses dan penggunaan |
| --- | --- |
| Tanggal lahir dan data privat yang diperlukan untuk membuktikan keabsahan atribut (*witness*) | Penerbit mengakses tanggal lahir untuk validasi. Aplikasi pengguna memakai data privat untuk pembuktian lokal. |
| Batas usia minimum dan tanggal pemeriksaan | Masukan publik yang ditentukan platform dan digunakan oleh pengguna serta verifier. |
| Bukti Groth16 | Dihasilkan di sisi pengguna dan dikirim ke verifier bersama masukan publik yang diperlukan. |
| Hasil verifikasi | Ditentukan verifier dan digunakan untuk keputusan registrasi serta umpan balik kepada pengguna. |

- **NFR-01 Kerahasiaan.** Tanggal lahir, usia persis, dan bagian privat dari *witness* tidak boleh muncul dalam masukan publik, permintaan verifikasi, respons, atau log platform. Pengujian memeriksa data yang benar-benar dikirim dan diterima selama alur registrasi.
- **NFR-02 Konsistensi parameter.** Rangkaian aritmetika dibangun dengan Circom. Pembuatan dan verifikasi bukti memakai snarkjs dengan *proving key* dan *verification key* yang sesuai untuk rangkaian tersebut, dihasilkan melalui *trusted setup* untuk pengujian.
- **NFR-03 Keterulangan evaluasi.** Pengukuran kinerja diulang pada lingkungan yang sama. Laporan mencantumkan perangkat dan perangkat lunak yang digunakan, jumlah pengulangan, serta batas awal dan akhir setiap pengukuran.

## 7. Skenario penerimaan dan metrik

Gunakan tanggal pemeriksaan tetap **1 Desember 2026** dan ambang **16 tahun** untuk skenario batas usia. Semua tanggal lahir di bawah merupakan data sintetis.

| Skenario | Kondisi uji | Hasil yang diharapkan |
| --- | --- | --- |
| Di bawah batas | Lahir 2 Desember 2010 dengan atribut sah. | Tidak ada bukti kelayakan yang diterima. Registrasi terblokir. |
| Tepat pada batas | Lahir 1 Desember 2010 dengan atribut sah. | Bukti diterima. Registrasi dapat dilanjutkan. |
| Di atas batas | Lahir 30 November 2010 dengan atribut sah. | Bukti diterima. Registrasi dapat dilanjutkan. |
| Atribut tidak sah | Tanggal lahir pada atribut diubah atau atribut berasal dari penerbit yang tidak dipercaya. | Tidak ada bukti yang diterima. Registrasi terblokir. |
| Bukti tidak valid | Verifier menerima bukti yang rusak atau tidak lengkap. | Verifier menolak dan registrasi tetap terblokir. |
| Konteks tidak cocok | Bukti dibuat untuk ambang atau tanggal pemeriksaan yang berbeda dari ketetapan platform. | Verifier menolak dan registrasi tetap terblokir. |
| Pemeriksaan pengungkapan | Periksa masukan publik, lalu lintas verifikasi, dan log platform pada alur berhasil dan gagal. | Tidak ditemukan tanggal lahir, usia persis, atau data privat *witness*. |

| Metrik | Cara ukur | Satuan |
| --- | --- | --- |
| Waktu pembuatan bukti | Ukur dari masukan pembuktian yang siap hingga bukti dihasilkan. Jika pemuatan kunci atau komputasi *witness* ikut diukur, catat cakupan itu atau laporkan waktunya sebagai pengukuran terpisah. | ms |
| Waktu verifikasi bukti | Ukur dari saat bukti, masukan publik, dan *verification key* tersedia hingga verifier menghasilkan keputusan. | ms |
| Ukuran bukti | Hitung panjang bukti setelah serialisasi dan catat format yang digunakan. Jika ukuran seluruh permintaan juga diukur, laporkan secara terpisah. | byte |

MVP dinyatakan memenuhi kriteria penerimaan ketika seluruh skenario di atas memberikan hasil yang diharapkan dan ketiga metrik dilaporkan berdasarkan pengukuran berulang. Proposal belum menetapkan target numerik untuk kinerja.

## 8. Asumsi, risiko, dan keputusan terbuka

- **Penerbit prototipe.** Untuk keperluan demo, PRD mengasumsikan penerbit simulasi dengan data sintetis yang sudah tervalidasi dan sumber kepercayaan yang dikonfigurasi pada verifier. Format atribut dan mekanisme autentikasinya masih perlu dipilih. Kelayakan usia bergantung pada ketepatan data yang divalidasi penerbit.
- **Aturan kalender.** Contoh uji menggunakan 16 tahun sebagai batas inklusif. Sumber tanggal pemeriksaan, zona waktu, dan perlakuan ulang tahun 29 Februari masih perlu diputuskan sebelum pengujian kondisi kalender tambahan.
- **Pengaitan bukti dengan registrasi.** Proposal menentukan pengaitan bukti dengan batas usia dan tanggal pemeriksaan. Cara mengaitkan bukti dengan calon pengguna atau sesi registrasi, termasuk pencegahan pemakaian ulang bukti, masih memerlukan keputusan desain.
- **Kinerja pada perangkat pengguna.** Pembuktian berjalan di sisi pengguna, sehingga waktu tunggu dapat berbeda antarperangkat. Profil perangkat dan jumlah pengulangan perlu ditetapkan untuk evaluasi.

## 9. Acuan dalam proposal

- Bab I, §I.2–I.5, hlm. 6–10 PDF — rumusan masalah, tujuan, batasan, rancangan komponen, dan skenario pengujian.
- Bab II, §II.3, hlm. 18–19 PDF — definisi waktu pembuatan bukti, waktu verifikasi, dan ukuran bukti.
- Bab III, §III.1–III.2 dan Gambar 3.1, hlm. 24–27 PDF — alur registrasi, peran ketiga pihak, masukan pembuktian, dan rencana implementasi.
