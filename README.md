# Serat Sandi Kas Nagari

Cerita interaktif pilihan sendiri berlatar Ngayogyakarta, Maret 1912, pada masa Sri Sultan Hamengku Buwono VII. Uang f 125.000 lenyap dari brankas Kas Cagar Pangan di Gedhong Kuning. Seorang carik, Raden Mas Wira, diminta menemukannya sebelum Garebeg tanpa membangunkan Belanda.

## Fitur

- 4 babak, 32 adegan (termasuk 7 cerita sela dan 2 putaran bantahan di sidang), 14 jenis bukti, dan 11 akhir.
- Cerita sela menjaga latar sejarah: Sekaten, Pasar Gedhe, Tamansari, dan kehidupan abdi dalem.
- Sidang akhir dengan dua putaran bantahan: ajukan bukti yang dimiliki untuk memengaruhi kepercayaan Sinuhun.
- Pilihan bercabang dengan syarat bukti, kepercayaan Sinuhun, dan ikatan dengan Ayu.
- Berkas perkara, simpan otomatis di peramban, arsip akhir, dan tombol kembali ke persidangan.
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

## Catatan

Semua tokoh utama dan kasus pencurian adalah fiksi. Latar sejarah, jabatan, tempat, dan tokoh sejarah nyata hanya menjadi konteks cerita.

![Ilustrasi Serat Sandi Kas Nagari](public/images/hero.png)
