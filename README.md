# Serat Sandi Kas Nagari

Cerita interaktif pilihan sendiri berlatar Ngayogyakarta, Maret 1912, pada masa Sri Sultan Hamengku Buwono VII. Uang f 125.000 lenyap dari brankas Kas Cagar Pangan di Gedhong Kuning. Seorang carik, Raden Mas Wira, diminta menemukannya sebelum Garebeg tanpa membangunkan Belanda.

![Ilustrasi Serat Sandi Kas Nagari](public/images/hero.png)

## Fitur

- 4 babak, 36 adegan (termasuk 11 cerita sela dan 2 putaran bantahan di sidang), 14 jenis bukti, dan 14 akhir.
- Enam akhir tambahan di luar delapan akhir lama: IX Suara dari Pasar, X Tiga Ratus Gulden, XI Jalan Kembali ke Imogiri, XII Tangan Kanan Dalem, XIII Nama Pertama di Daftar, dan XIV Buku Kedua Tuan Van Loenen.
- Tiga akhir terakhir adalah plot twist. Di Akhir XII, surat bercap merah ternyata ditulis Wirakusuma sendiri atas perintah rahasia Sinuhun, dan brankas kosong itu umpan untuk Loji Kebon. Di Akhir XIII, nama pertama di daftar 127 nama adalah nama ibu Wira, Nyai Martorejo, pemilik sawah Imogiri yang dirampas pada 1879. Di Akhir XIV, dana gelap tidak pernah sampai ke Batavia; buku rekening pribadi Van Loenen di De Javasche Bank membuktikan ia mencuri dari kantornya sendiri.
- Cerita sela menjaga latar sejarah: Sekaten dan Garebeg Mulud, Pasar Gedhe, Tamansari, Kauman, Loji Kebon, Imogiri, kehidupan abdi dalem, dan peti keluarga Wira.
- Setiap cerita sela meninggalkan akibat nyata: menambah kalimat di dialog sidang, membuka pilihan putusan baru, dan mengubah varian epilog. Contohnya, kepercayaan Rara Warni membuka jalan membongkar buku kedua Van Loenen tanpa slip setoran, dan menjelajah pasar atau surau di sekitar Loji membuka jalan menyerahkan daftar nama kepada jaringan Pasar Gedhe dan Kauman.
- Peran f 50.000: dari f 125.000 yang hilang, f 75.000 sudah dibagikan kepada 127 keluarga di Imogiri dan f 50.000 masih tersimpan di gudang beras Beringharjo. Mengamankan f 50.000 membuka pilihan untuk membawanya langsung ke Imogiri (Akhir XI).
- Sidang akhir dengan dua putaran bantahan: ajukan bukti yang dimiliki untuk memengaruhi kepercayaan Sinuhun.
- Pilihan bercabang dengan syarat bukti, kepercayaan Sinuhun, dan ikatan dengan Ayu.
- Berkas perkara, simpan otomatis di peramban, arsip akhir, dan tombol kembali ke persidangan.
- Peta petunjuk di Arsip Akhir: setelah tiga akhir terbuka, setiap kartu akhir yang masih tersegel menampilkan teka-teki samar tentang arah mencapainya.
- Catatan latar sejarah dan sumber.
- Tampilan responsif untuk desktop dan ponsel.

## Teknologi

React 18, TypeScript, Vite, dan lucide-react.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Build produksi memakai `npm run build`. Tes cerita memakai `npm test`.

## Struktur

- `src/story.ts` — naskah, pilihan, bukti, dan akhir.
- `src/rules.ts` — logika pilihan terkunci dan pilihan tersembunyi.
- `src/App.tsx` — antarmuka dan alur permainan.
- `src/styles.css` — tata visual.
- `tests/story.test.ts` — tes otomatis untuk adegan, pilihan terkunci, bukti, dan akhir.
- `public/images` — ilustrasi dan motif.

## Latar sejarah

Cerita mengambil latar Ngayogyakarta pada Maret 1912, tiga hari menjelang Garebeg Mulud. Pasar Gedhe di ujung selatan Malioboro sudah dibuka untuk berdagang sejak 1758 pada masa Hamengku Buwono I. Pada 1912 bangunannya masih sederhana: los-los bertiang kayu beratap welit, dan pasar ini buka setiap hari, berbeda dari pasar lain yang mengikuti hari pasaran. Nama Pasar Beringharjo baru dipakai kemudian pada masa Hamengku Buwono VIII. Di cerita, Pasar Gedhe menjadi tempat salinan daftar 127 nama menyebar dalam Akhir IX dan tempat gudang beras berisi f 50.000.

Di kaki lereng Gunung Merak, Bantul, berdiri Makam Pajimatan Imogiri yang dibangun Sultan Agung sekitar 1632–1640. Makam ini menjadi tempat peristirahatan raja-raja Mataram dan Sultan Ngayogyakarta. Dalam cerita, f 50.000 dari gudang Beringharjo dibawa pulang ke Imogiri dan dibagikan kepada 127 keluarga pemilik tanah. Angka, nama keluarga, dan perampasan tanah 1879 adalah rekaan.

Akhir X menyentuh peristiwa sejarah setelah 1912: reorganisasi agraria 1920, Hamengku Buwono VII turun takhta pada Januari 1921, dan Hamengku Buwono VIII dinobatkan pada 8 Februari 1921.

Akhir XIII memakai Undang-undang Agraria 1870 sebagai latar perampasan sawah dengan konsesi tebu. Sarekat Dagang Islam berganti nama menjadi Sarekat Islam pada 1911 dan disahkan pemerintah pada 14 September 1912. Muhammadiyah didirikan di Kauman pada 18 November 1912 oleh K.H. Ahmad Dahlan. De Javasche Bank, bank sirkulasi Hindia Belanda yang berdiri pada 1828, menjadi tempat rekening pribadi Van Loenen dalam Akhir XIV. Perintah rahasia Sinuhun, nama keluarga Wira di daftar Imogiri, dan buku rekening pribadi Van Loenen adalah rekaan cerita.

## Catatan

Semua tokoh utama dan kasus pencurian adalah fiksi. Latar sejarah, jabatan, tempat, dan tokoh sejarah nyata hanya menjadi konteks cerita.

## DONASI
- untuk donasi via transfer
    - Bank BCA Digital (Blu) (501) 000 576 776 186
    - Bank Jago (542) 5003 5796 1022
    - Bank Sinarmas (153) 005 462 4719
    - Bank Syariah Indonesia (BSI) 821-342-5550
- untuk donasi via PayPal [https://paypal.me/cahyadwiana]
- untuk donasi via QRIS CAHYADSN ID1022183125288 :

![screenshot](https://github.com/cahyadsn/wilayah/blob/master/docs/qr_code.cahyadsn.png?raw=true 'Donasi via QRIS CAHYADSN')

