# Aplikasi Pengatur Jadwal (To-Do List)

Aplikasi web pengatur jadwal (*To-Do List*) berbasis Client-Side yang memungkinkan pengguna mengelola daftar tugas harian secara praktis menggunakan operasi **CRUD** (*Create, Read, Update, Delete*) dengan penyimpanan lokal (`localStorage`).

## Fitur Utama

- **Create (Tambah Tugas):** Menambahkan tugas baru lengkap dengan judul, tanggal tenggat, dan tingkat prioritas (*Rendah*, *Sedang*, *Tinggi*) beserta validasi input.
- **Read (Daftar & Ringkasan Tugas):** Menampilkan daftar tugas secara real-time, ringkasan statistik (*Total*, *Aktif*, *Selesai*), pencarian tugas, filter status (*Semua*, *Belum Selesai*, *Selesai*), serta tampilan *empty state*.
- **Update (Edit & Tandai Selesai):** Menandai tugas sebagai sudah dikerjakan melalui checkbox dan mengubah detail tugas (nama, tenggat, prioritas) melalui modal edit.
- **Delete (Hapus Tugas):** Menghapus tugas satu per satu atau menghapus seluruh tugas yang sudah selesai sekaligus.
- **Penyimpanan Lokal (`localStorage`):** Data tugas dan preferensi tema tersimpan otomatis di browser sehingga tidak hilang saat halaman dimuat ulang.
- **Mode Terang & Gelap (Light / Dark Mode):** Mendukung pergantian tema secara langsung dan sinkronisasi otomatis dengan preferensi sistem perangkat.
- **Responsif (Desktop & Mobile):** Tata letak, ukuran tombol ramah sentuh, format tanggal, dan interaksi fokus input/keyboard menyesuaikan ukuran layar serta jenis perangkat.

## Desain & Teknologi

- **Frontend:** HTML5, CSS3 (Custom Properties & Responsive Media Queries), Vanilla JavaScript
- **Tipografi:** [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans) (Google Fonts)
- **Ikon & Ilustrasi:** Material Symbols Rounded & [unDraw](https://undraw.co/)
- **Palet Warna:**
  - **Light Mode:** `#8B9A6E`, `#F7F2EB`, `#EAE2D6`, `#EEEEEE`
  - **Dark Mode:** `#121358`, `#232F72`, `#2F578A`, `#36ADA3`

## Struktur Proyek

```text
.
├── asset/
│   ├── pavicon.svg                 # Favicon aplikasi
│   └── undraw_checklist_6ity.svg   # Ilustrasi empty state
├── css/
│   └── style.css                   # Styling, tema Light/Dark, dan layout responsif
├── js/
│   ├── storage.js                  # Abstraksi penyimpanan data & tema (localStorage)
│   └── app.js                      # Logika CRUD, filter, pencarian, tema, dan interaksi UI
├── index.html                      # Halaman utama aplikasi
└── README.md                       # Dokumentasi proyek
```

## Cara Menjalankan

Aplikasi ini berjalan sepenuhnya di sisi klien (*Client-Side*) tanpa perlu instalasi dependensi tambahan:

1. Clone atau unduh repositori proyek ini.
2. Buka file `index.html` langsung di browser (Chrome, Edge, Firefox, atau Safari), **atau** jalankan menggunakan ekstensi *Live Server* di VS Code untuk pengalaman pengembangan yang lebih nyaman.

## Pintasan Keyboard (Desktop)

- `/` : Fokus cepat ke kolom pencarian tugas.
- `Esc` : Menutup modal edit tugas atau mengosongkan kolom pencarian saat sedang aktif.
