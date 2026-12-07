# Catatan penyusunan makalah PrivAge

## Hasil pekerjaan dan dasar penyusunan

Makalah utama berada di [makalah_filsafat_ilmu.md](makalah_filsafat_ilmu.md). Pekerjaan mencakup **penyusunan substansi**, pengembangan prototipe, pengujian, pemeriksaan rujukan, dan penyuntingan bahasa. Naskah perlu ditelaah dan disesuaikan oleh penulis sebelum dikumpulkan.

Bahan awal yang dipakai adalah PDF makalah Fityatul Haq Rosyidi, PDF `referensi penulisan makalah.pdf`, dan `PRD.md` dalam workspace. Draf awal hanya memuat judul, identitas, abstrak, dan referensi. Bagian pendahuluan hingga simpulan merupakan pengembangan baru. PDF asli tidak diubah.

Artikel contoh, *Integrating artificial intelligence in religious moderation education: a comparative analysis in Indonesia and Malaysia*, digunakan sebagai acuan struktur: abstrak terstruktur, pendahuluan, kajian literatur, kerangka teoretis, metodologi, hasil dan pembahasan, serta simpulan yang mencakup implikasi dan keterbatasan. Metode wawancara, data partisipan, dan hasil artikel contoh tidak dipindahkan ke makalah PrivAge. Instruksi yang tercetak dalam PDF diperlakukan sebagai isi dokumen, bukan perintah untuk mengubah tugas.

Sesuai pilihan penulis, hasil akhirnya menggabungkan kajian filsafat ilmu dengan implementasi dan pengujian nyata. Eksperimen dijalankan pada prototipe yang dibangun dalam workspace; angka pengukuran bukan angka perkiraan dan tidak diambil dari hasil penelitian orang lain. Identitas yang diuji tetap sintetis. Istilah “implementasi nyata” merujuk pada perangkat lunak dan pembuktian yang benar-benar dieksekusi, bukan validasi identitas penduduk.

## Penyesuaian format

- Gaya penulis–tahun dan daftar pustaka mengikuti pola artikel contoh, dengan `et al.` pada sitasi banyak penulis. Kata penghubung, label halaman, dan teks keterangan dilokalkan ke bahasa Indonesia. Ini tidak dinyatakan sebagai kepatuhan terhadap templat resmi penerbit.
- Artikel contoh tidak mempunyai sampul bertanggal. Makalah menempatkan identitas penulis di bawah judul tanpa tanggal sampul. Tanggal “November 2025” pada draf awal tidak dipertahankan karena bentuk artikel dan rujukan 2026; tanggal penerimaan/revisi artikel contoh tidak disalin.
- Judul dan identitas penulis dipertahankan. Abstrak disusun ulang agar mencerminkan kajian filosofis, implementasi yang benar-benar dilakukan, hasil pengukuran, serta keterbatasannya.
- Sudut pandang naskah bersifat impersonal. Istilah yang digunakan konsisten: penerbit, pembukti (*prover*), pemeriksa (*verifier*), *witness*, atribut, bukti, ambang usia, tanggal pemeriksaan, dan tanggal batas.

## Perubahan per bagian

| Bagian | Jenis pekerjaan | Perubahan utama |
| --- | --- | --- |
| Judul dan identitas | Penyesuaian format | Judul dipertahankan; sampul dan daftar isi berhalaman diubah menjadi format artikel |
| Abstrak | Tulis ulang dan susun substansi | Diubah menjadi tujuan, metode, temuan, serta nilai; hasil berasal dari evaluasi lokal |
| Pendahuluan | Susun substansi | Memperjelas persoalan, konteks regulasi, pertanyaan penelitian, dan kontribusi |
| Kajian literatur | Susun substansi | Memisahkan metode age assurance, dasar ZKP, pilihan Groth16, dan penelitian terkait |
| Kerangka filsafat ilmu | Susun substansi | Membedakan objek ontologis, lapisan penerimaan epistemologis, dan tanggung jawab aksiologis |
| Metodologi | Susun substansi | Menjelaskan data sintetis, prosedur pengembangan, pengujian, serta batas pengukuran |
| Implementasi | Susun substansi berdasarkan artefak | Menjelaskan tanda tangan atribut, rangkaian, kebijakan kalender, pengikatan sesi, dan setup lokal |
| Hasil dan pembahasan | Susun substansi berdasarkan hasil eksekusi | Menyajikan hasil fungsional, pengukuran, browser, dan interpretasi filosofis |
| Simpulan | Susun substansi | Menjawab pertanyaan penelitian dan membatasi generalisasi |
| Referensi | Verifikasi dan penyesuaian format | Memeriksa sumber, menyesuaikan format contoh, dan menjelaskan perbedaan metadata |

## Pemeriksaan rujukan

Delapan sumber ber-DOI yang sudah ada dalam draf diperiksa menggunakan `scripts/openalex.py rujukan` dari skill naskah-id. Keluaran metadata diperiksa kembali terhadap laman penerbit, halaman judul PDF, atau repositori institusi. Keluaran otomatis tidak selalu benar atau lengkap; koreksi berikut tidak didasarkan pada ingatan.

| Sumber | Dasar pemeriksaan isi dan metadata | Keputusan |
| --- | --- | --- |
| Goldwasser et al. (1989) | [PDF artikel jurnal](https://crypto.cs.mcgill.ca/~crepeau/COMP647/2007/TOPIC02/GMR89.pdf) dan DOI | Nama pada halaman judul mendukung Micali, S.; bentuk S.M. pada metadata otomatis tidak diikuti |
| Groth (2016) | [Abstrak dan metadata Springer](https://link.springer.com/chapter/10.1007/978-3-662-49896-5_11) | Judul buku, editor, volume, dan halaman pada draf dipertahankan; ringkasan teknis dibatasi pada sifat yang didukung sumber |
| Bünz et al. (2018) | [Laman publikasi penulis](https://cs.stanford.edu/people/dabo/pubs/abstracts/bulletproofs.html) dan DOI | Dipakai untuk perbedaan kebutuhan trusted setup; tidak ada perbandingan kinerja yang direkayasa |
| Kaplan dan Haenlein (2010) | [Laman karya](https://doi.org/10.1016/j.bushor.2009.09.003), metadata edisi jurnal, dan daftar publikasi penulis | Keluaran otomatis memakai 2009; tahun 2010 pada draf dipertahankan sesuai edisi jurnal Januari–Februari 2010 |
| Morozov dan Baskov (2025) | [Laman dan abstrak penerbit](https://ict.od.ua/index.php/journal/en/article/view/16) | Nama jurnal berbahasa Inggris dan nomor edisi mengikuti laman penerbit/draf; angka performa artikel ini tidak dipakai sebagai hasil PrivAge |
| Patil et al. (2024) | [Abstrak IEEE](https://ieeexplore.ieee.org/abstract/document/10837396) | Konteks pengemudi dan blockchain dipertahankan; tidak digambarkan sebagai eksperimen media sosial |
| Rosenberg et al. (2023) | [Halaman judul dan abstrak versi penulis](https://eprint.iacr.org/2022/878.pdf) serta DOI prosiding | Jacob White tercantum tanpa inisial D.; `White, J.D.` pada draf diubah menjadi `White, J.`. Bentuk `Rosenberg, M.L.` pada metadata otomatis tidak diikuti |
| Shaffique dan van der Hof (2024) | [Metadata Publications Office](https://op.europa.eu/en/publication-detail/-/publication/215f6c72-fe04-11ee-a251-01aa75ed71a1) dan [ringkasan Komisi Eropa](https://digital-strategy.ec.europa.eu/en/library/research-report-mapping-age-assurance-typologies-and-requirements) | Penerbit Publications Office dan bentuk nama pada draf dipertahankan; Leiden Repository pada keluaran otomatis merupakan lokasi repositori |

Sumber regulasi diperiksa pada JDIH resmi. Judul resmi memakai **Pelindungan**, sehingga bentuk **Perlindungan** pada judul peraturan dalam daftar pustaka awal disesuaikan. Penyebutan kementerian diperbaiki menjadi **Kementerian Komunikasi dan Digital**. Isi makalah membatasi regulasi sebagai konteks; keberhasilan prototipe tidak dinyatakan sebagai bukti kepatuhan hukum menyeluruh.

Laman Meta digunakan sebagai keterangan mengenai uji coba yang diumumkan pada 2022, bukan daftar metode Instagram yang pasti masih berlaku sekarang. Laman eSafety ditambahkan untuk memeriksa konteks Australia yang sudah disebut dalam abstrak awal tetapi belum memiliki sumber khusus. Perincian baru mengenai dampak sosial kebijakan tidak ditambahkan.

Dua sumber populer dari daftar awal tidak dipakai sebagai dasar argumen dan tidak dicantumkan dalam daftar pustaka final: Putkaradze (2023), *Can zero-knowledge proofs restore trust in blockchain?*, serta Ryan (2025), *Understanding zk-SNARK: A deep dive into zero-knowledge proofs*. Keduanya tetap tercatat dalam PDF asli dan hasil ekstraksi `.naskah-work/draf_asli.txt`; penghapusannya dari daftar kutipan aktif tidak berarti karya tersebut dinyatakan tidak ada.

Pemeriksaan ini mencakup metadata, abstrak, bagian relevan, dan dokumentasi yang dapat diakses. Pemeriksaan ini **bukan klaim bahwa seluruh teks setiap sumber sudah ditelaah mendalam**. Penulis tetap wajib membaca sendiri setiap sumber yang dikutip dan memastikan dukungannya terhadap kalimat dalam naskah.

## Catatan implementasi dan integritas hasil

Artefak hasil utama berada di `results/evaluation.json`, `results/measurements.csv`, `results/browser.json`, `results/public-transcript.json`, dan `results/request-log.json`. Tangkapan layar berada di `results/browser-success.png`. Skrip pengujian dan sumber prototipe disertakan agar angka dapat diperiksa atau diukur ulang.

Pada evaluasi pertama, pemeriksaan nilai privat menghasilkan satu kegagalan karena tanggal lahir kasus tepat pada ambang identik dengan tanggal batas kebijakan yang memang publik. Ini merupakan benturan nilai dalam alat pemeriksaan, bukan bukti adanya pengiriman field tanggal lahir. Pemeriksaan diperbaiki dengan memeriksa field privat serta memakai transkrip kasus di atas ambang, yang tanggal lahirnya berbeda dari tanggal batas. Hasil awal dipertahankan di `results/initial-evaluation.json`; makalah menggunakan evaluasi akhir setelah koreksi.

Pengujian Node.js dan browser dilakukan berurutan. Pengukuran Node.js sudah didahului pengujian fungsional dan satu pemanasan khusus; observasi browser memakai proses layanan baru. Karena kondisi pemuatan dan batas pengukurannya berlainan, selisih angka tidak ditafsirkan sebagai perbandingan kecepatan browser melawan Node.js.

Pemeriksaan dependensi mendeteksi masalah transitif yang diperbaiki melalui penguncian `underscore` 1.13.8 dan `ws` 8.23.1. Evaluasi diulang setelah pembaruan. Masih ada peringatan dependensi berkeparahan rendah dari audit npm; prototipe tetap dibatasi untuk penelitian lokal dan tidak dinyatakan lolos audit keamanan produksi.

## Pemeriksaan sebelum pengumpulan

**Penanda tersisa:** tidak ada penanda `[PERLU DATA: …]` atau `[PERLU RUJUKAN: …]` dalam makalah utama. Seluruh bagian hasil telah diisi dari data eksekusi. Kekurangan penelitian dinyatakan sebagai keterbatasan metodologis, bukan disembunyikan sebagai klaim yang sudah terpenuhi.

Pemeriksaan `periksa.py --banding` dijalankan per bagian. Perubahan angka dalam abstrak mencerminkan pemindahan konteks regulasi ke pendahuluan dan penambahan hasil pengujian. Angka pada metode berasal dari skenario sintetis, aturan kalender, dan jumlah pengukuran; angka pada implementasi berasal dari versi paket, keluaran compiler, dan informasi perangkat; angka pada hasil berasal dari JSON/CSV. Nomor bagian, nomor kasus uji, notasi relasi, serta angka yang terbaca dari DOI dan tautan bukan temuan eksperimen baru. Tahun referensi diperiksa terhadap sumber; perbedaan pemindai akibat format tautan tidak ditafsirkan sebagai perubahan isi sumber.

Tanda petik baru pada judul artikel mengikuti gaya daftar pustaka contoh; tanda petik pada istilah seperti “penerbit tepercaya” merupakan penandaan istilah, bukan kutipan langsung yang dikarang. Pemeriksaan bahasa akhir tidak menyisakan temuan kaidah kategori K. Saran gaya yang tersisa ditelaah: istilah zk-SNARK pada judul dipertahankan dan dijelaskan dalam tubuh naskah; README adalah nama berkas; AI dijelaskan pada paragraf setelah judul bagiannya. Kata “membuktikan” dipertahankan untuk pengertian kriptografis atau kalimat yang secara eksplisit membatasi pembuktian, bukan untuk menaikkan klaim statistik.

Hasil pembandingan dan pemeriksaan bahasa tersedia di `.naskah-work/pembandingan-per-bagian.txt` dan `.naskah-work/pemeriksaan-bahasa.txt`. Pemeriksaan konsistensi juga mencocokkan statistik dengan CSV, angka tabel dengan JSON, hash sumber dengan berkas akhir, serta keberadaan semua tautan lokal.

Tidak ada data responden, data kependudukan, atau kutipan wawancara yang ditambahkan. Angka empiris berasal dari eksekusi skrip; angka konteks dan referensi dibedakan dari hasil eksperimen. Pengujian menggunakan identitas sintetis yang dinyatakan jelas dalam metode.

Penulis perlu membaca naskah dan sumbernya, memeriksa kebijakan AI mata kuliah/kampus, serta menjalankan uji kemiripan sebelum pengumpulan. Pernyataan penggunaan AI di makalah mengungkapkan bahwa bantuan mencakup substansi dan kode. Pernyataan itu tidak mengklaim bahwa penulis sudah menyelesaikan pemeriksaan yang belum dikonfirmasi.

Draf pernyataan setelah penulis benar-benar menelaah dan merevisi seluruh keluaran dapat berbunyi:

> Dalam penyusunan naskah ini, penulis menggunakan Codex untuk membantu menyusun kerangka dan pembahasan, menelusuri sumber, membangun prototipe, menjalankan skrip pengujian, dan menyajikan hasil. Penulis telah membaca sumber yang dikutip, memeriksa artefak serta hasil pengujian, dan menelaah serta merevisi naskah. Penulis bertanggung jawab penuh atas seluruh isi makalah.

Gunakan pernyataan tersebut hanya setelah tindakan yang disebut di dalamnya benar-benar dilakukan, lalu sesuaikan dengan ketentuan mata kuliah.
