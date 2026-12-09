# Pengembangan Sistem Verifikasi Batas Usia Tanpa Mengungkapkan Tanggal Lahir Menggunakan Zero-Knowledge Proof Berbasis zk-SNARK pada Platform Media Sosial

**Fityatul Haq Rosyidi**  
Nomor Induk Mahasiswa (NIM) 13523116  
Program Studi Teknik Informatika, Sekolah Teknik Elektro dan Informatika, Institut Teknologi Bandung  
Makalah KU4225 Filsafat Ilmu

## Abstrak

**Tujuan** — Penelitian ini mengkaji dasar epistemologis verifikasi batas usia tanpa pengungkapan tanggal lahir dan mengimplementasikannya pada prototipe registrasi media sosial. Persoalan yang dibahas ialah dasar penerimaan suatu klaim usia ketika pemeriksa tidak memperoleh data pribadi yang mendasarinya.

**Desain/metodologi/pendekatan** — Kajian konseptual dipadukan dengan pembangunan prototipe PrivAge menggunakan zk-SNARK Groth16. Penerbit simulasi menandatangani atribut sintetis; pengguna menghasilkan bukti; platform memeriksa bukti dan kesesuaiannya dengan kebijakan registrasi. Rangkaian dibangun dengan Circom dan pembuktian menggunakan snarkjs. Evaluasi mencakup pengujian fungsional, pemeriksaan pengungkapan informasi, pengukuran kinerja, dan pengujian alur melalui browser.

**Temuan** — Seluruh 23 pemeriksaan otomatis dan tiga pemeriksaan browser lulus. Dalam sepuluh pengukuran Node.js, rata-rata pembuatan bukti adalah 505,25 ms dan verifikasi 20,77 ms; ukuran bukti dalam format *JavaScript Object Notation* (JSON) berada pada rentang 720–724 byte. Analisis epistemologis membedakan keabsahan relasi komputasional, keaslian atribut, dan kebenaran data identitas. Keberhasilan verifikasi membenarkan penerimaan klaim yang dirumuskan dalam rangkaian dengan asumsi tertentu; keberhasilan tersebut tidak menghapus kebutuhan terhadap penerbit tepercaya.

**Orisinalitas/nilai** — Kontribusi makalah ini ialah menghubungkan batas pengetahuan platform dengan rancangan teknis dan bukti pengujian yang dapat diperiksa. Pengungkapan minimal diperlakukan sebagai keputusan desain sekaligus persoalan tanggung jawab terhadap pengguna. Evaluasi dibatasi pada prototipe lokal dengan data sintetis, bukan validasi identitas penduduk atau pengukuran efektivitas perlindungan anak.

**Kata kunci:** zero-knowledge proof, epistemologi, verifikasi usia, privasi, Groth16, media sosial.

**Jenis makalah:** kajian konseptual dan penelitian pengembangan prototipe.

## 1. Pendahuluan

Verifikasi usia menimbulkan persoalan tentang informasi yang patut diketahui platform media sosial. Untuk memutuskan apakah seseorang memenuhi batas usia, platform memerlukan dasar yang dapat dipercaya. Akan tetapi, penyerahan tanggal lahir atau dokumen identitas dapat menyediakan informasi yang lebih rinci daripada kebutuhan keputusan tersebut. Persoalannya ialah cara memperoleh dasar penerimaan yang memadai sambil membatasi pengungkapan data pribadi.

Dalam konteks Indonesia, Peraturan Pemerintah Nomor 17 Tahun 2025 menjadi landasan tata kelola sistem elektronik dalam pelindungan anak. Peraturan Menteri Komunikasi dan Digital Nomor 9 Tahun 2026 mengatur pelaksanaannya, termasuk pengelompokan usia serta profil risiko layanan (Republik Indonesia, 2025; Kementerian Komunikasi dan Digital Republik Indonesia, 2026). Ambang 16 tahun pada penelitian ini mengikuti skenario dalam rancangan PrivAge. Pemenuhan ambang tersebut tidak dengan sendirinya membuktikan kepatuhan terhadap seluruh kewajiban hukum, seperti persetujuan orang tua atau pengelolaan data pribadi.

Australia juga menerapkan pembatasan akun bagi pengguna di bawah 16 tahun pada layanan media sosial yang tercakup sejak Desember 2025. Kebijakan tersebut menunjukkan konteks praktis kebutuhan pemeriksaan usia, tanpa membuktikan bahwa satu mekanisme teknis tertentu pasti efektif untuk semua platform (eSafety Commissioner, t.t.). Penelitian ini tidak menilai dampak sosial kebijakan Indonesia ataupun Australia.

Pilihan mekanisme pemeriksaan memengaruhi informasi yang diproses. Meta (2022), misalnya, menjelaskan uji coba verifikasi usia melalui unggahan identitas dan video swafoto pada Instagram. Contoh tersebut memperlihatkan bahwa pemeriksaan usia dapat melibatkan dokumen atau citra wajah. Namun, pemeriksaan berbasis dokumen, estimasi usia, dan deklarasi mandiri perlu dibedakan karena ketiganya memberikan dasar penerimaan yang berlainan (Shaffique dan van der Hof, 2024).

Teknologi *zero-knowledge proof* (ZKP) memungkinkan pemeriksaan suatu pernyataan tanpa membuka *witness* yang dipakai untuk menyusunnya. Gagasan ini berangkat dari pemisahan antara informasi yang diperlukan untuk meyakinkan pemeriksa dan informasi tambahan yang terkandung dalam suatu pembuktian (Goldwasser et al., 1989). Dalam verifikasi usia, pernyataan yang relevan dapat dibatasi pada pemenuhan ambang, sementara tanggal lahir dipertahankan sebagai masukan privat.

Pemisahan tersebut menarik dari perspektif filsafat ilmu. Jika platform tidak melihat tanggal lahir, atas dasar apa platform menerima klaim usia? Apakah bukti yang valid cukup untuk menyatakan bahwa pengguna sungguh memenuhi syarat? Pertanyaan ini menghubungkan keabsahan inferensi formal dengan asal-usul data dan tanggung jawab institusi yang menerbitkannya. Rangkaian yang menghitung usia dengan benar masih dapat menghasilkan keputusan yang tidak sesuai kenyataan apabila data dasarnya keliru.

Makalah ini menjawab tiga pertanyaan penelitian. Pertama, apa yang diketahui platform setelah menerima bukti kelayakan usia, dan asumsi apa yang mendasari pengetahuan tersebut? Kedua, bagaimana relasi antara atribut autentik, batas usia, dan konteks registrasi diwujudkan dalam prototipe Groth16? Ketiga, sejauh mana pengujian mendukung klaim fungsional, pembatasan pengungkapan, dan kelayakan komputasional prototipe?

Kontribusi yang dituju adalah analisis yang menghubungkan argumen filosofis dengan artefak yang dapat dijalankan. Penelitian tidak mengajukan protokol kriptografi baru. Groth16 digunakan sebagai mekanisme yang sudah tersedia, sedangkan kontribusi pengembangan terletak pada integrasi penerbit atribut, pembuatan bukti, pemeriksaan konteks, dan pembukaan registrasi.

## 2. Verifikasi usia, privasi, dan pembuktian kriptografis

### 2.1. Pengetahuan tentang usia dalam layanan media sosial

Kaplan dan Haenlein (2010) membahas media sosial dalam kaitannya dengan aplikasi berbasis internet dan konten yang dibentuk pengguna. Dalam ruang lingkup penelitian ini, platform diwujudkan sebagai Anstigram, sebuah prototipe registrasi akun. Fitur linimasa, moderasi konten, iklan, dan interaksi antarpengguna berada di luar implementasi. Pembatasan ini menjaga agar hasil pengujian dapat dihubungkan secara langsung dengan masalah verifikasi usia.

Shaffique dan van der Hof (2024) membedakan deklarasi mandiri, estimasi usia, dan verifikasi usia dalam pembahasan *age assurance*. Deklarasi mandiri bertumpu pada informasi pengguna. Estimasi menghasilkan perkiraan berdasarkan indikator tertentu. Verifikasi mengandalkan bukti mengenai usia. Ketiganya memiliki kebutuhan informasi dan batas kepercayaan yang perlu dipertimbangkan bersama tujuan penggunaannya.

PrivAge menempatkan autentikasi atribut sebagai dasar pembuktian kelayakan. Pengguna tidak cukup memasukkan tanggal lahir yang memenuhi syarat. Tanggal tersebut harus sesuai dengan atribut yang diterbitkan sumber yang diakui platform. Untuk penelitian ini, sumber tersebut berupa penerbit simulasi dengan daftar identitas sintetis. Keaslian tanda tangan dapat diuji secara komputasional, sedangkan kebenaran identitas dunia nyata belum menjadi objek pengujian.

Pembedaan antara tanggal lahir dan status kelayakan juga relevan bagi pembatasan pengumpulan data. Undang-Undang Nomor 27 Tahun 2022 mensyaratkan pemrosesan data pribadi yang terbatas dan spesifik serta sesuai dengan tujuan pemrosesannya (Republik Indonesia, 2022). Dalam rancangan penelitian, prinsip tersebut diterjemahkan menjadi kebutuhan teknis: platform menerima bukti kelayakan dan parameter pemeriksaan, sementara tanggal lahir serta bahan privat pembuktian tidak dimasukkan ke permintaan verifikasi.

### 2.2. ZKP dan ruang lingkup jaminannya

Dalam sistem pembuktian, *prover* menghasilkan bukti, sedangkan *verifier* memeriksanya. *Witness* merupakan informasi privat yang memenuhi relasi yang hendak dibuktikan. Sifat *completeness* berkaitan dengan penerimaan bukti yang disusun secara benar untuk pernyataan yang benar. Sifat *soundness* membatasi keberhasilan pihak yang berusaha membuat pemeriksa menerima pernyataan salah. Sifat *zero-knowledge* membatasi informasi tambahan tentang *witness* yang diperoleh pemeriksa (Goldwasser et al., 1989).

Istilah “tanpa pengetahuan” tidak berarti platform tidak mengetahui apa pun. Platform tetap mengetahui pernyataan publik dan hasil pemeriksaan. Dalam rancangan ini, platform juga mengetahui parameter kebijakan dan konteks sesi. Klaim kerahasiaan karena itu harus diarahkan secara khusus pada tanggal lahir dan masukan privat, bukan diartikan sebagai anonimitas seluruh aktivitas pengguna.

Salah satu bentuk ZKP adalah *zero-knowledge succinct non-interactive argument of knowledge* (zk-SNARK). Groth (2016) mengembangkan argumen noninteraktif berbasis *pairing* untuk keterpenuhan rangkaian aritmetika, dengan bukti ringkas dan verifikasi yang efisien. Mekanisme ini menjadi dasar Groth16 yang digunakan dalam prototipe. Sifat keamanannya bergantung pada asumsi kriptografis, ketepatan rangkaian, serta penyiapan parameter. Penyebutan “bukti” dalam makalah ini mengikuti istilah implementasi; penerimaannya tidak dimaksudkan sebagai kepastian tanpa asumsi terhadap semua aspek sistem.

Bünz et al. (2018) mengusulkan Bulletproofs, yang tidak memerlukan *trusted setup*. Perbedaan tersebut memperlihatkan bahwa pilihan sistem pembuktian membawa konsekuensi desain. Penelitian ini tidak membandingkan kinerja Groth16 dengan Bulletproofs sehingga pemakaian Groth16 tidak menjadi dasar klaim bahwa protokol tersebut paling baik untuk seluruh kebutuhan verifikasi usia.

### 2.3. Penelitian terkait dan posisi penelitian

Patil et al. (2024) membahas verifikasi usia dengan ZKP dan kredensial dalam konteks pengemudi serta integrasi teknologi blockchain. Rosenberg et al. (2023) mengembangkan zk-creds untuk pernyataan identitas melalui kredensial anonim dan infrastruktur identitas yang sudah ada. Kedua karya tersebut mendukung pemisahan antara pemeriksaan atribut yang diperlukan dan pengungkapan identitas yang lebih luas. Konteks dan mekanismenya tidak identik dengan prototipe registrasi dalam penelitian ini.

Morozov dan Baskov (2025) membahas penerapan protokol tanpa pengungkapan untuk verifikasi usia serta menekankan pentingnya sumber data tepercaya. Masalah autentikasi masukan tidak terselesaikan hanya dengan menyembunyikannya. Temuan konseptual tersebut relevan bagi rancangan PrivAge: pemeriksaan usia dan pemeriksaan keaslian atribut harus menjadi bagian dari relasi pembuktian yang sama.

Posisi penelitian ini terletak pada pengaitan persoalan tersebut dengan pertanyaan epistemologis yang eksplisit. Pengujian diarahkan untuk menunjukkan apa yang benar-benar diperiksa perangkat lunak dan apa yang tetap menjadi asumsi. Hasil penelitian terdahulu tidak diperlakukan sebagai hasil kinerja PrivAge; semua angka kinerja prototipe harus berasal dari eksekusi artefak penelitian ini.

## 3. Kerangka analisis filsafat ilmu

### 3.1. Dimensi ontologis: objek yang dibuktikan

Makalah ini menggunakan ontologi sebagai sudut pandang untuk membedakan objek yang terlibat dalam verifikasi. Tanggal lahir merupakan atribut mengenai seseorang. Representasi tanggal di komputer merupakan pengodean atribut tersebut. Status memenuhi batas usia merupakan hasil evaluasi atribut terhadap kebijakan dan waktu pemeriksaan. Bukti kriptografis merupakan artefak yang memungkinkan pemeriksaan suatu relasi atas representasi itu.

Pembedaan ini mencegah penyamaan antara manusia dan kredensialnya. Prototipe dapat memeriksa bahwa pemegang bahan privat memiliki atribut bertanda tangan yang memenuhi syarat. Akan tetapi, penguasaan bahan privat belum membuktikan bahwa orang yang mengoperasikan perangkat adalah pemilik identitas yang dimaksud. Penyerahan kredensial kepada orang lain tetap merupakan persoalan yang memerlukan mekanisme pengikatan pemegang dalam sistem nyata.

Objek keputusan platform juga perlu dibatasi. Pada implementasi ini, hasil positif membuka tahap registrasi akun. Hasil tersebut tidak membuktikan kedewasaan psikologis, kemampuan menghadapi risiko daring, atau kesesuaian seluruh konten platform bagi pengguna. Perluasan kesimpulan ke aspek tersebut akan melampaui objek pembuktian.

### 3.2. Dimensi epistemologis: lapisan dasar penerimaan

Kerangka epistemologis yang digunakan membedakan tiga lapisan dasar penerimaan. Lapisan formal berkaitan dengan keterpenuhan relasi dalam rangkaian. Lapisan sumber berkaitan dengan keaslian serta ketepatan atribut penerbit. Lapisan operasional berkaitan dengan penggunaan bukti dalam konteks keputusan yang benar. Pembagian ini merupakan perangkat analisis makalah, bukan pengajuan teori pengetahuan baru.

Pada lapisan formal, pemeriksa menguji bukti terhadap rangkaian dan masukan publik. Pada lapisan sumber, tanda tangan menghubungkan atribut dengan penerbit yang dipercaya. Pada lapisan operasional, platform mencocokkan kunci penerbit, tanggal pemeriksaan, ambang, dan sesi registrasi. Kesalahan pada salah satu lapisan dapat memutus hubungan antara bukti yang diterima dan klaim usia yang sesungguhnya ingin diperiksa.

Dengan kerangka tersebut, penerimaan klaim dapat dipahami sebagai penalaran bersyarat. Apabila atribut berasal dari sumber yang benar, rangkaian merepresentasikan aturan yang dimaksud, parameter disiapkan secara semestinya, dan konteks sesuai, keberhasilan verifikasi mendukung keputusan kelayakan. Kebenaran masing-masing prasyarat memerlukan dasar pemeriksaan yang berbeda. Tidak semuanya dapat diperoleh dari persamaan verifikasi Groth16.

Pengujian perangkat lunak berperan dalam memeriksa konsekuensi yang dapat diamati dari rancangan. Kasus tanggal lahir yang diubah, misalnya, menguji apakah pemeriksaan tanda tangan benar-benar terhubung dengan nilai yang dipakai untuk menilai kelayakan. Lulusnya sejumlah kasus tersebut tidak menggantikan pembuktian keamanan matematis, tetapi memberikan bukti empiris terbatas mengenai implementasi yang diuji.

### 3.3. Dimensi aksiologis: tujuan dan tanggung jawab

Dimensi aksiologis digunakan untuk menilai tujuan pembatasan usia dan konsekuensi pengumpulan informasi. Penelitian ini menempatkan perlindungan anak dan pembatasan pengungkapan data sebagai dua kebutuhan desain. Platform sepatutnya memperoleh dasar keputusan yang memadai tanpa otomatis meminta seluruh informasi identitas yang tersedia.

Pembatasan informasi juga membatasi alasan yang boleh diberikan ketika registrasi gagal. Kegagalan dapat terjadi karena pengguna belum memenuhi usia, atribut rusak, konteks tidak cocok, atau gangguan perangkat. Platform tidak berhak menyimpulkan bahwa pengguna pasti belum cukup umur hanya dari kegagalan pembuktian. Umpan balik karena itu perlu menjelaskan status proses, sementara prosedur pemulihan harus mempertimbangkan penyebab yang mungkin berbeda.

Tanggung jawab juga tersebar di antara pihak yang terlibat. Penerbit bertanggung jawab atas dasar penerbitan atribut, pengembang atas implementasi relasi dan pengelolaan kunci, serta platform atas kebijakan pemeriksaan. ZKP membatasi pertukaran informasi tertentu, tetapi tidak menghapus kebutuhan terhadap tata kelola dan pertanggungjawaban manusia.

## 4. Metodologi

### 4.1. Desain penelitian dan bahan kajian

Penelitian memadukan analisis konseptual dengan pengembangan dan evaluasi prototipe. Analisis konseptual menelaah hubungan antara klaim usia, bukti, sumber kepercayaan, dan pembatasan informasi. Evaluasi prototipe memeriksa apakah hubungan tersebut diwujudkan oleh perangkat lunak yang dijalankan. Kajian pustaka bersifat terarah pada sumber dalam draf awal dan kebutuhan implementasi; penelitian ini tidak menggunakan prosedur tinjauan sistematis.

Bahan perancangan terdiri atas draf awal makalah dan *Product Requirements Document* (PRD) PrivAge yang tersedia dalam workspace. Literatur kriptografi digunakan untuk menjelaskan mekanisme dan asumsi pembuktian. Sumber regulasi digunakan sebagai konteks kebutuhan, sedangkan artikel contoh penulisan digunakan hanya untuk menata struktur. Data wawancara, hasil penelitian, dan kesimpulan artikel contoh tidak menjadi data penelitian ini.

Artefak penelitian terdiri atas rangkaian `circuits/age.circom`, layanan penerbit pada `Issuer/`, platform registrasi pada `Anstigram/`, dan skrip pembangunan serta evaluasi pada `scripts/`. Versi dependensi dikunci dalam `package-lock.json`. Hash artefak pembuktian dicatat agar pembaca dapat membedakan pengujian terhadap rangkaian yang sama dari pengujian terhadap hasil build yang sudah berubah.

### 4.2. Data sintetis dan konteks pengujian

Data uji utama mengikuti skenario PRD. Tanggal pemeriksaan ditetapkan pada 1 Desember 2026 dengan ambang inklusif 16 tahun. Identitas sintetis memiliki tanggal lahir 2 Desember 2010, 1 Desember 2010, dan 30 November 2010. Ketiganya mewakili kondisi di bawah batas, tepat pada batas, dan di atas batas. Data tersebut tidak merujuk pada penduduk atau responden nyata.

Penerbit simulasi memvalidasi bentuk tanggal kalender, lalu menandatangani atribut dengan kunci yang dibuat ketika layanan dinyalakan. Validasi ini hanya menyatakan bahwa data berasal dari daftar uji dan berbentuk tanggal yang sah. Tidak ada pemeriksaan dokumen pemerintah, wawancara, biometrik, atau integrasi registrasi kependudukan. Istilah “penerbit tepercaya” menunjuk peran dalam model, bukan status verifikasi suatu lembaga identitas nyata.

Aturan tambahan untuk kelahiran 29 Februari ditetapkan secara eksplisit: pada tahun bukan kabisat, pemenuhan ulang tahun dihitung mulai 1 Maret. Aturan ini merupakan keputusan operasional prototipe dan tidak diajukan sebagai penafsiran hukum yang berlaku umum. Skenario tersebut diuji terpisah dari kebijakan utama 16 tahun pada 1 Desember 2026.

### 4.3. Prosedur pengembangan dan evaluasi

Pengembangan dimulai dari perumusan relasi pembuktian dan pemisahan data publik serta privat. Rangkaian kemudian dikompilasi dengan Circom, parameter Groth16 disiapkan, dan kunci verifikasi diekspor. Penerbit dan verifier dijalankan pada alamat loopback dengan port berbeda. Antarmuka browser mengakses penerbit untuk memperoleh atribut, menghasilkan bukti secara lokal, kemudian mengirim hasil pembuktian ke verifier.

Pengujian fungsional meliputi penerimaan atribut yang memenuhi syarat dan penolakan masukan atau konteks yang tidak sah. Pengujian negatif sengaja mencakup perubahan tanggal lahir, tanda tangan, rahasia pemegang, kunci penerbit, bukti, parameter kebijakan, dan sesi. Penolakan diuji pada lapisan yang sesuai: sebagian masukan gagal membentuk *witness*, sedangkan bukti lain ditolak ketika konteksnya diperiksa platform.

Pengukuran kinerja dilakukan berurutan pada satu komputer. Satu putaran pemanasan khusus dikecualikan dari sepuluh pengukuran yang dicatat; pengukuran juga berlangsung setelah pengujian fungsional. Waktu pembuatan bukti menggunakan durasi `fullProve`, yang mencakup pemuatan berkas lokal WebAssembly (WASM) dan kunci, perhitungan *witness*, serta pembuatan bukti. Penerbitan atribut, *trusted setup*, dan komunikasi melalui *Hypertext Transfer Protocol* (HTTP) tidak termasuk dalam durasi tersebut.

Waktu verifikasi diukur di server tepat di sekitar pemanggilan `groth16.verify`. Kunci verifikasi telah berada di memori; durasi jaringan dan pemeriksaan kebijakan tidak disertakan. Ukuran bukti dihitung dari panjang serialisasi *JavaScript Object Notation* (JSON) dengan pengodean UTF-8 objek `proof`. Ukuran seluruh badan permintaan, yang juga memuat masukan publik, dilaporkan terpisah. Definisi ini diperlukan karena ukuran JSON berbeda dari ukuran representasi matematis atau serialisasi biner bukti.

Pengujian browser memeriksa alur antarmuka dari penerbitan atribut hingga pembuatan akun. Durasi pada browser dicatat sebagai observasi tersendiri yang memasukkan pemuatan artefak melalui HTTP lokal. Satu observasi tersebut tidak digabungkan dengan distribusi pengukuran Node.js. Pemeriksaan privasi mengamati field dan nilai privat dalam permintaan verifikasi, respons, serta log aplikasi. Pemeriksaan ini tidak mencakup semua saluran samping ataupun membuktikan anonimitas jaringan.

### 4.4. Keterlacakan dan batas inferensi

Hasil mentah disimpan sebagai JSON dan *comma-separated values* (CSV), disertai rincian lingkungan, versi dependensi, metode pengukuran, dan hash artefak. Skrip evaluasi menggunakan pemeriksaan kondisi yang menghasilkan status lulus atau gagal. Ringkasan statistik dihitung dari nilai mentah, bukan dimasukkan secara manual. Pengujian browser juga menyimpan transkrip permintaan ke platform dan tangkapan layar alur berhasil.

Hasil ini merupakan pengamatan terhadap satu implementasi dan satu lingkungan eksekusi. Tidak ada sampel pengguna, pembanding protokol, atau pengukuran beban serentak. Karena itu, analisis kinerja dibatasi pada biaya komputasi prototipe lokal. Keberhasilan demonstrasi tidak digunakan untuk menyimpulkan efektivitas perlindungan anak, penerimaan pengguna, atau kesiapan penerapan pada platform komersial.

## 5. Implementasi prototipe PrivAge

### 5.1. Arsitektur dan pemisahan peran

Prototipe memiliki tiga peran: penerbit simulasi, pengguna sebagai pembukti, dan Anstigram sebagai pemeriksa. Penerbit menyimpan kunci penandatanganan di memori proses. Verifier menerima kunci publik penerbit dan kunci verifikasi rangkaian. Browser menerima atribut privat dari penerbit dan menggunakan snarkjs untuk menghasilkan bukti. Kedua layanan backend berjalan dalam satu proses penelitian sehingga pemisahan peran ini belum merupakan isolasi infrastruktur antarorganisasi.

| Peran | Informasi yang diproses | Keluaran |
| --- | --- | --- |
| Penerbit simulasi | Tanggal lahir sintetis, rahasia pemegang, kunci penandatanganan | Atribut bertanda tangan dan bahan privat untuk pembuktian |
| Browser pengguna | Atribut, rahasia, tanda tangan, parameter kebijakan, tantangan sesi | Bukti Groth16 dan sinyal publik |
| Verifier Anstigram | Bukti, sinyal publik, kunci verifikasi, kebijakan, status sesi | Izin melanjutkan registrasi atau penolakan |

Penerbit pada prototipe juga menghasilkan rahasia pemegang dan menyerahkannya kepada browser. Konsekuensinya, penerbit mengetahui rahasia tersebut dan secara prinsip dapat membentuk bukti. Implementasi ini menguji autentikasi atribut dan pembatasan pengungkapan kepada platform; implementasi belum menjamin bahwa hanya pemilik identitas dunia nyata yang dapat mengoperasikan kredensialnya.

Alur pada Gambar 1 menunjukkan implementasi CLI setelah perubahan antarmuka. Uraian tentang browser dan satu proses pada paragraf sebelumnya merujuk versi web yang digunakan dalam eksperimen awal; uraian itu belum berlaku untuk versi CLI. Pada versi CLI, issuer dan verifier berjalan sebagai dua proses terpisah. Pengguna memindahkan parameter sesi serta paket bukti secara manual, baik dengan menempel JSON maupun memberikan lokasi berkas. Atribut privat dan kunci penandatanganan tetap berada dalam memori issuer.

```mermaid
flowchart TD
    A[Issuer: terbitkan atribut privat] --> B[Verifier: buat sesi dan parameter publik]
    B --> C[Pengguna memasukkan parameter ke issuer]
    C --> D[Issuer: buat proof Groth16]
    D --> E[Pengguna memasukkan proof ke verifier]
    E --> F{Proof dan kebijakan sah?}
    F -- Ya --> G[Verifier: izinkan registrasi]
    F -- Tidak --> H[Registrasi ditolak]
```

**Gambar 1.** Alur penerbitan atribut, pembentukan bukti, verifikasi, dan registrasi pada prototipe CLI. Berkas `request.json` dan `proof.json` hanya menjadi sarana pemindahan data publik yang dipilih pengguna; verifier tidak menerima atribut privat.

### 5.2. Relasi yang diwujudkan dalam rangkaian

Tanggal lahir dikodekan sebagai bilangan `YYYYMMDD`. Pengodean ini mempertahankan urutan kronologis untuk tanggal sah. Server menghitung tanggal lahir paling akhir yang memenuhi syarat, disebut tanggal batas. Ketepatan kalender diperiksa penerbit saat penerbitan dan server saat menetapkan kebijakan; rangkaian memeriksa batas bit dan perbandingan terhadap tanggal batas.

Secara skematis, relasi pembuktian dapat ditulis sebagai berikut:

\[
\begin{aligned}
h &= H(s),\\
m &= H(d,h),\\
\operatorname{VerifySig}(pk_I,m,\sigma) &= 1,\\
d &\leq c,\\
b &= H(s,n,t,a,c).
\end{aligned}
\]

Dalam relasi tersebut, \(d\) adalah tanggal lahir terkode, \(s\) rahasia pemegang, \(\sigma\) tanda tangan, \(pk_I\) kunci publik penerbit, dan \(c\) tanggal batas. Parameter \(n\) merupakan tantangan sesi, \(t\) tanggal pemeriksaan, \(a\) ambang usia, serta \(b\) keluaran pengikat sesi. Fungsi \(H\) menggunakan Poseidon dari circomlib, sedangkan autentikasi atribut menggunakan komponen `EdDSAPoseidonVerifier`.

Rangkaian memiliki lima masukan privat: tanggal lahir, rahasia, dan tiga komponen tanda tangan. Enam masukan publik mencakup dua koordinat kunci penerbit, tanggal batas, tanggal pemeriksaan, ambang usia, dan tantangan sesi. Keluaran pengikat sesi ikut menjadi sinyal publik sehingga verifier menerima tujuh sinyal. Tanggal lahir tidak ditempatkan sebagai keluaran atau masukan publik.

Perhitungan hubungan kalender antara \(t\), \(a\), dan \(c\) berada di server. Rangkaian mengikat parameter itu ke bukti, tetapi tidak menghitung seluruh aturan kalender. Oleh sebab itu, keberhasilan verifikasi kriptografis harus disertai pencocokan seluruh parameter terhadap kebijakan server. Pemisahan tersebut merupakan bagian dari spesifikasi keamanan prototipe dan diuji melalui bukti yang memakai konteks berbeda.

### 5.3. Sesi, verifikasi, dan kendali registrasi

Setiap sesi memperoleh tantangan acak dan cookie sesi. Server memeriksa kesesuaian sinyal publik sebelum memverifikasi bukti. Bukti yang sah untuk penerbit lain, ambang lain, atau tanggal lain ditolak. Setelah verifikasi berhasil, sesi memperoleh izin untuk membuat satu akun demo. Status registrasi diperiksa di backend sehingga membuka tombol melalui manipulasi antarmuka tidak cukup untuk melewati pemeriksaan.

Pengikat sesi menghubungkan bahan privat dengan tantangan dan parameter kebijakan. Pemakaian bukti pada sesi lain menghasilkan ketidakcocokan konteks. Mengganti tantangan pada sinyal publik tanpa membuat bukti baru juga harus gagal dalam pemeriksaan kriptografis. Sesi yang sudah menerima bukti tidak menerima pembuktian ulang, dan sesi yang sudah membuat akun tidak dapat membuat akun kedua.

Mekanisme ini membatasi pemakaian ulang bukti untuk sesi yang diuji. Mekanisme tersebut tidak mencegah satu kredensial digunakan untuk menghasilkan bukti baru pada sesi baru. Pembatasan satu akun per orang, pencabutan kredensial, dan pengikatan kredensial pada perangkat atau identitas pemegang belum diterapkan.

### 5.4. Penyiapan parameter dan lingkungan eksekusi

Pembangunan menggunakan paket circom2 0.2.23 yang menjalankan compiler Circom 2.2.3, circomlib 2.0.5, circomlibjs 0.1.7, serta snarkjs 0.7.6. Kompilasi dengan optimasi `O2` menghasilkan 5.117 kendala nonlinier dan 5.120 *wires*. Pembungkus compiler disesuaikan untuk penanganan path Windows; sumber rangkaian tetap disimpan terpisah dari dependensi.

Parameter pembuktian disiapkan melalui rangkaian *Powers of Tau*, kontribusi entropi lokal, persiapan fase kedua, dan penyiapan kunci khusus rangkaian Groth16. Kunci akhir diverifikasi terhadap rangkaian sebelum dipakai. Seluruh proses dilakukan oleh satu operator pada satu komputer. Ini merupakan penyiapan eksperimental, bukan upacara multipihak independen yang membenarkan asumsi kepercayaan produksi.

Komputer pengujian menggunakan Intel Core i5-10300H, delapan prosesor logis, arsitektur x64, dan Windows dengan kernel 10.0.26300. Kapasitas memori yang dilaporkan sistem adalah 17.007.882.240 byte. Eksekusi backend menggunakan Node.js v24.18.0. Aplikasi tidak dipublikasikan ke internet; layanan dibatasi pada `127.0.0.1` dan menggunakan HTTP lokal.

## 6. Hasil dan pembahasan

### 6.1. Hasil pengujian fungsional

Evaluasi akhir menghasilkan 23 pemeriksaan lulus dari 23 pemeriksaan. Tabel berikut merangkum hasil yang dicatat skrip; status lulus berarti keluaran sesuai dengan kondisi yang diperiksa, termasuk penolakan yang memang diharapkan pada kasus negatif.

| No. | Pemeriksaan dan hasil yang diamati | Status |
| --- | --- | --- |
| 1 | Registrasi tanpa bukti ditolak | Lulus |
| 2 | Permintaan verifikasi tanpa bukti ditolak | Lulus |
| 3 | Di bawah batas: witness gagal dan registrasi terkunci | Lulus |
| 4 | Tepat pada batas: bukti diterima dan akun dibuat | Lulus |
| 5 | Di atas batas: bukti diterima | Lulus |
| 6 | Tanggal lahir diubah tanpa tanda tangan baru: witness gagal | Lulus |
| 7 | Tanda tangan diubah: witness gagal | Lulus |
| 8 | Rahasia pemegang diubah: witness gagal | Lulus |
| 9 | Atribut tanpa tanda tangan penerbit: witness gagal | Lulus |
| 10 | Bukti sah dari penerbit asing ditolak platform | Lulus |
| 11 | Bukti rusak ditolak oleh verifikasi kriptografis | Lulus |
| 12 | Bukti tidak lengkap ditolak | Lulus |
| 13 | Bukti tidak dapat dipakai ulang pada sesi sama | Lulus |
| 14 | Bukti tidak dapat dipakai pada sesi lain | Lulus |
| 15 | Challenge publik dimodifikasi: bukti gagal kriptografis | Lulus |
| 16 | Ambang usia berbeda: bukti ditolak platform | Lulus |
| 17 | Tanggal pemeriksaan berbeda: bukti ditolak platform | Lulus |
| 18 | Tanggal batas berbeda: bukti ditolak platform | Lulus |
| 19 | Kunci publik penerbit pada witness diganti: tanda tangan gagal | Lulus |
| 20 | Field privat tidak diterima endpoint verifier | Lulus |
| 21 | Tanggal tidak valid ditolak penerbit | Lulus |
| 22 | Batas ulang tahun kabisat mengikuti aturan 1 Maret | Lulus |
| 23 | Tanggal lahir, rahasia, dan tanda tangan tidak ada di transkrip verifier | Lulus |

Kasus tepat pada batas berhasil menghasilkan bukti, memperoleh izin registrasi, dan membuat akun demo. Kasus di bawah batas gagal memenuhi kendala rangkaian dan tidak membuka registrasi. Perubahan atribut tanpa tanda tangan baru juga gagal membentuk witness yang sah. Hasil tersebut mendukung klaim fungsional untuk skenario yang diuji, tanpa menyatakan bahwa seluruh kemungkinan serangan telah dicakup.

Pengujian konteks memperlihatkan bahwa bukti yang dapat dibentuk dengan parameter berbeda tetap ditolak oleh platform. Pembedaan ini penting: kesahihan bukti terhadap suatu relasi belum cukup jika relasi itu bukan kebijakan yang ditetapkan untuk sesi registrasi. Pemeriksaan ulang tahun kabisat menguji pembentukan witness pada dua tanggal batas; pengujian tersebut tidak diperlakukan sebagai pengujian seluruh kombinasi kalender.

### 6.2. Kinerja pembuktian dan verifikasi

Pengukuran akhir pada 6 Desember 2026 menghasilkan ringkasan berikut. Setiap metrik menggunakan sepuluh observasi dari eksekusi yang sama.

| Metrik | Rata-rata | Median | Minimum | Maksimum | Simpangan baku sampel |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pembuatan bukti (ms) | 505,25 | 507,16 | 491,02 | 517,47 | 8,98 |
| Verifikasi (ms) | 20,77 | 19,66 | 12,18 | 32,76 | 5,78 |
| Bukti JSON (byte) | 722,00 | 722,00 | 720,00 | 724,00 | 1,33 |
| Badan permintaan JSON (byte) | 1.057,40 | 1.057,00 | 1.055,00 | 1.059,00 | 1,51 |

Rata-rata durasi pembuktian lebih besar daripada verifikasi pada lingkungan uji ini. Pembentukan bukti mencakup pemuatan artefak dan perhitungan witness, sedangkan pengukuran verifikasi hanya mencakup pemeriksaan kriptografis dengan kunci yang telah dimuat. Perbedaan batas pengukuran itu harus diperhitungkan sebelum menghubungkan kedua angka dengan pengalaman pengguna.

Ukuran bukti berada pada rentang 720–724 byte karena angka koordinat diserialisasi sebagai string desimal yang panjangnya dapat berbeda. Ini bukan perubahan jumlah elemen matematis bukti Groth16. Badan permintaan lebih besar karena juga memuat tujuh sinyal publik dan struktur JSON. Angka tersebut belum mencakup header HTTP.

Sepuluh pengukuran pada satu perangkat cukup untuk mendeskripsikan eksekusi ini, tetapi belum mewakili populasi perangkat atau kondisi beban. Penelitian tidak menetapkan ambang performa penerimaan dan tidak menguji pembanding. Karena itu, hasil ini tidak digunakan untuk menyatakan bahwa Groth16 lebih cepat daripada seluruh metode verifikasi usia lain. Data tiap putaran tersedia pada [measurements.csv](results/measurements.csv).

### 6.3. Pengujian browser dan pengungkapan informasi

Pengujian otomatis menggunakan Microsoft Edge 158.0.4370.61 dalam mode headless melalui Playwright. Tiga pemeriksaan browser lulus: alur penerbitan hingga registrasi pada batas usia, penolakan pengguna di bawah batas, serta tidak adanya field witness privat dalam permintaan ke verifier.

Pada satu observasi alur berhasil, browser membentuk bukti dalam 758,30 ms, server memverifikasinya dalam 323,77 ms, dan ukuran bukti JSON adalah 721 byte. Durasi browser mencakup pemuatan artefak melalui HTTP lokal. Server pada pengujian browser merupakan proses baru, sedangkan pengukuran Node.js telah didahului pengujian fungsional serta pemanasan. Satu observasi ini tidak cukup untuk menyimpulkan perbandingan kinerja antarkondisi.

Permintaan ke endpoint verifier hanya membawa objek bukti dan sinyal publik. Pemeriksaan field tidak menemukan tanggal lahir, rahasia pemegang, ataupun komponen tanda tangan. Pemeriksaan nilai menggunakan kasus di atas ambang agar tanggal lahir privat berbeda dari tanggal batas publik. Pada kasus tepat di ambang, kedua tanggal secara numerik sama; kesamaan itu sendiri tidak menunjukkan aliran data privat ke platform.

Kegagalan pembentukan bukti untuk pengguna di bawah batas terjadi di browser dan tidak menghasilkan permintaan verifikasi tambahan. Tombol registrasi tetap terkunci. Temuan ini mendukung pembatasan pengungkapan pada alur yang diamati. Pemeriksaan tersebut tidak mencakup seluruh informasi yang mungkin disimpulkan dari kombinasi kebijakan, waktu interaksi, dan sumber data eksternal. Bukti alur tersedia pada [hasil browser](results/browser.json) dan [tangkapan layar](results/browser-success.png).

### 6.4. Makna epistemologis hasil implementasi

Keputusan registrasi dalam prototipe bergantung pada beberapa pemeriksaan yang berbeda. Bukti kriptografis berkaitan dengan relasi rangkaian, kunci penerbit berkaitan dengan sumber atribut, dan parameter sesi berkaitan dengan konteks keputusan. Ketiganya perlu dibaca bersama. Menyatakan bahwa ZKP menghilangkan kebutuhan terhadap kepercayaan akan mengaburkan peran sumber data serta penyiapan parameter.

Eksperimen dengan atribut yang diubah menguji hubungan antara nilai tanggal lahir dan autentikasinya. Eksperimen dengan parameter kebijakan berbeda menguji hubungan antara bukti dan keputusan yang dimaksud platform. Kedua jenis eksperimen itu mempunyai fungsi epistemik yang berlainan: yang pertama menyangkut integritas premis, sedangkan yang kedua menyangkut kesesuaian konteks inferensi.

Keberhasilan verifikasi tetap perlu ditafsirkan secara bersyarat. Dalam eksperimen ini, data sintetis ditentukan lebih dahulu dan penerbit mengesahkannya. Tidak ada pengamatan yang menunjukkan bahwa data kependudukan nyata telah diperiksa. Pengujian juga tidak membuktikan bahwa pemegang rahasia adalah orang yang dirujuk atribut. Kesimpulan yang dapat dipertahankan harus tetap menyebut keterbatasan asal-usul data dan pengikatan identitas tersebut.

Kegagalan verifikasi memberikan dasar untuk menahan registrasi, tetapi tidak selalu memberikan dasar untuk menyimpulkan usia aktual pengguna. Perbedaan ini diwujudkan pada antarmuka yang menjelaskan kegagalan proses tanpa memastikan bahwa pengguna berada di bawah batas. Sikap tersebut sejalan dengan pembatasan pengetahuan platform: suatu keputusan operasional dapat dibenarkan meskipun penyebab faktual kegagalan belum diketahui secara lengkap.

### 6.5. Privasi, kepercayaan, dan konsekuensi desain

Pengungkapan minimal menempatkan pertanyaan tentang kebutuhan informasi di awal perancangan. Pada PrivAge, tanggal lahir diperlukan untuk pembentukan bukti, tetapi keputusan platform dirancang menggunakan pernyataan kelayakan. Pemisahan ini memberi wujud teknis pada pembatasan tujuan pengumpulan data yang dibahas sebelumnya. Penerbit dan perangkat pengguna tetap memproses tanggal lahir sehingga kerahasiaannya tidak boleh diklaim berlaku terhadap semua pihak.

Platform juga masih mengetahui nama akun, waktu interaksi, parameter kebijakan, dan metadata koneksi. Perangkat yang disusupi atau skrip browser yang diubah dapat mengakses bahan privat sebelum pembuktian. ZKP tidak otomatis melindungi seluruh bagian alur tersebut. Privasi protokol perlu dibedakan dari keamanan perangkat, perilaku aplikasi, dan tata kelola data.

Pembatasan parameter pemeriksaan turut menentukan pengungkapan. Apabila platform bebas meminta banyak ambang usia berbeda, hasil beberapa pemeriksaan dapat mempersempit perkiraan usia pengguna. Karena itu, prototipe memakai satu kebijakan tetap untuk skenario utama. Pengembangan ke sistem produksi perlu membatasi tujuan dan frekuensi pemeriksaan, bukan hanya memastikan bahwa setiap bukti secara individual valid.

Tanggung jawab penerbit menjadi lebih terlihat ketika platform tidak memperoleh tanggal lahir. Pengguna membutuhkan mekanisme koreksi bila atribut salah, sedangkan platform membutuhkan dasar pemilihan dan pencabutan kepercayaan terhadap penerbit. Penghematan informasi pada satu pihak dengan demikian menimbulkan kebutuhan tata kelola yang jelas pada pihak lain.

## 7. Simpulan, implikasi, keterbatasan, dan penelitian lanjutan

### 7.1. Simpulan

Verifikasi usia tanpa pengungkapan tanggal lahir dapat dipahami sebagai penerimaan pernyataan yang dibatasi oleh relasi formal, sumber atribut, dan konteks penggunaan. Platform tidak harus mengetahui tanggal lahir untuk memeriksa pemenuhan ambang, tetapi tetap bergantung pada ketepatan atribut penerbit dan implementasi pemeriksaan. Pengetahuan yang diperoleh bersifat khusus terhadap klaim yang dibuktikan.

Prototipe PrivAge mewujudkan hubungan tersebut melalui autentikasi atribut dalam rangkaian, pembandingan tanggal batas, pengikatan sesi, dan kendali registrasi di backend. Seluruh 23 pemeriksaan otomatis dan tiga pemeriksaan browser lulus. Pada sepuluh pengukuran lokal, rata-rata pembuatan bukti adalah 505,25 ms dan verifikasi 20,77 ms. Angka ini menunjukkan biaya komputasi pada lingkungan penelitian, tanpa membuktikan kesiapan penerapan pada layanan berskala luas. Kontribusi filosofis dan teknisnya bertemu pada tuntutan yang sama: setiap klaim tentang apa yang diketahui sistem harus sesuai dengan apa yang benar-benar diperiksa.

### 7.2. Implikasi

Pengembang perlu merumuskan klaim yang akan dibuktikan sebelum menentukan data yang dikumpulkan. Platform perlu memeriksa konteks kebijakan selain keabsahan bukti, sedangkan penerbit perlu menyediakan dasar autentikasi dan koreksi atribut. Bagi penelitian informatika, pencatatan batas pengukuran, hasil mentah, dan asumsi kepercayaan memungkinkan pembaca menilai kekuatan kesimpulan tanpa bergantung pada demonstrasi antarmuka saja.

### 7.3. Keterbatasan dan penelitian lanjutan

Penelitian ini menggunakan penerbit simulasi, data sintetis, penyiapan parameter oleh satu operator, serta satu lingkungan komputer. Kedua layanan backend berada dalam satu proses dan belum memiliki isolasi operasional. Penerbit mengetahui rahasia pemegang; kredensial belum memiliki masa berlaku atau mekanisme pencabutan. Akun demo hanya tersimpan di memori selama server berjalan. Seluruh batas ini membatasi kesimpulan pada prototipe penelitian.

Pengujian berikutnya perlu mengintegrasikan sumber atribut yang benar-benar memvalidasi identitas dan mekanisme kepemilikan yang tidak bergantung pada pembagian rahasia oleh penerbit. Evaluasi harus mencakup penggantian dan pencabutan kunci, pemulihan kredensial, serta pencegahan penyalahgunaan kredensial antarorang. Proses penyiapan parameter perlu diperluas menjadi prosedur yang kepercayaannya dapat ditinjau secara independen.

Pengukuran pada perangkat bergerak, beberapa browser, dan beban pengguna serentak diperlukan sebelum membahas kelayakan penerapan yang lebih luas. Kajian pengguna juga diperlukan untuk menilai keterpahaman kegagalan, aksesibilitas, dan hambatan memperoleh atribut. Pengaruh verifikasi terhadap keselamatan anak memerlukan desain penelitian tersendiri dan tidak dapat diturunkan hanya dari keberhasilan verifikasi kriptografis.

## Ketersediaan artefak

Sumber prototipe, langkah reproduksi, serta lokasi hasil mentah dijelaskan dalam [README.md](README.md). Hasil otomatis tersedia pada [evaluation.json](results/evaluation.json), yang mencatat metode, lingkungan, kasus uji, pengukuran individual, ringkasan statistik, dan hash sumber. Catatan perubahan serta pemeriksaan rujukan tersedia pada [catatan penyusunan](catatan_penyusunan_makalah.md).

## Pernyataan penggunaan AI

Penyusunan naskah ini dibantu perangkat kecerdasan buatan (*artificial intelligence*, AI), yaitu Codex, untuk mengembangkan kerangka dan substansi pembahasan, memeriksa keterlacakan sumber, membangun prototipe, menjalankan skrip pengujian, serta menyajikan hasilnya. Penggunaan tersebut melampaui penyuntingan bahasa. Penilaian atas ketepatan argumen, kelayakan metode, isi sumber, dan kesesuaian dengan kebijakan mata kuliah tetap menjadi tanggung jawab penulis.

## Referensi

Bünz, B., Bootle, J., Boneh, D., Poelstra, A., Wuille, P. dan Maxwell, G. (2018), “Bulletproofs: Short proofs for confidential transactions and more”, *2018 IEEE Symposium on Security and Privacy (SP)*, hlm. 315–334, doi: [10.1109/SP.2018.00020](https://doi.org/10.1109/SP.2018.00020).

eSafety Commissioner (t.t.), “Social media age restrictions”, tersedia pada: [laman eSafety Commissioner](https://www.esafety.gov.au/about-us/industry-regulation/social-media-age-restrictions) (diakses 6 Desember 2026).

Goldwasser, S., Micali, S. dan Rackoff, C. (1989), “The knowledge complexity of interactive proof systems”, *SIAM Journal on Computing*, Vol. 18 No. 1, hlm. 186–208, doi: [10.1137/0218012](https://doi.org/10.1137/0218012).

Groth, J. (2016), “On the size of pairing-based non-interactive arguments”, dalam Fischlin, M. dan Coron, J.-S. (Ed.), *Advances in Cryptology – EUROCRYPT 2016*, Lecture Notes in Computer Science, Vol. 9666, Springer, hlm. 305–326, doi: [10.1007/978-3-662-49896-5_11](https://doi.org/10.1007/978-3-662-49896-5_11).

Kaplan, A.M. dan Haenlein, M. (2010), “Users of the world, unite! The challenges and opportunities of social media”, *Business Horizons*, Vol. 53 No. 1, hlm. 59–68, doi: [10.1016/j.bushor.2009.09.003](https://doi.org/10.1016/j.bushor.2009.09.003).

Kementerian Komunikasi dan Digital Republik Indonesia (2026), *Peraturan Menteri Komunikasi dan Digital Nomor 9 Tahun 2026 tentang Peraturan Pelaksanaan Peraturan Pemerintah Nomor 17 Tahun 2025 tentang Tata Kelola Penyelenggaraan Sistem Elektronik dalam Pelindungan Anak*, tersedia pada: [JDIH Kementerian Komunikasi dan Digital](https://jdih.komdigi.go.id/produk_hukum/view/id/1007/t/peraturan-menteri-komunikasi-dan-digital-nomor-9-tahun-2026).

Meta (2022), “Introducing new ways to verify age on Instagram”, 23 Juni, tersedia pada: [Meta Newsroom](https://about.fb.com/news/2022/06/new-ways-to-verify-age-on-instagram/).

Morozov, A.R. dan Baskov, I.O. (2025), “Development and study of a methodology for implementing a zero-knowledge cryptographic protocol to ensure privacy in age verification”, *Informatics. Culture. Technology*, Vol. 2 No. 2, hlm. 87–95, doi: [10.15276/ict.02.2025.12](https://doi.org/10.15276/ict.02.2025.12).

Patil, C., Jain, S., Khare, R.A. dan Lahire, S. (2024), “Age verification using zero-knowledge proof”, *2024 IEEE International Conference on Blockchain and Distributed Systems Security (ICBDS)*, hlm. 1–9, doi: [10.1109/ICBDS61829.2024.10837396](https://doi.org/10.1109/ICBDS61829.2024.10837396).

Republik Indonesia (2022), *Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi*, tersedia pada: [JDIH Kementerian Komunikasi dan Digital](https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undangundang%2Bnomor%2B27%2Btahun%2B2022).

Republik Indonesia (2025), *Peraturan Pemerintah Republik Indonesia Nomor 17 Tahun 2025 tentang Tata Kelola Penyelenggaraan Sistem Elektronik dalam Pelindungan Anak*, tersedia pada: [JDIH BPK](https://peraturan.bpk.go.id/Details/316698/pp-no-17-tahun-2025).

Rosenberg, M., White, J., Garman, C. dan Miers, I. (2023), “zk-creds: Flexible anonymous credentials from zkSNARKs and existing identity infrastructure”, *2023 IEEE Symposium on Security and Privacy (SP)*, hlm. 790–808, doi: [10.1109/SP46215.2023.10179430](https://doi.org/10.1109/SP46215.2023.10179430).

Shaffique, M.R. dan van der Hof, S. (2024), *Research report: Mapping age assurance typologies and requirements*, Publications Office of the European Union, doi: [10.2759/455338](https://doi.org/10.2759/455338).
