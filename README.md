# Seven Pixel — Class Profile

## Struktur Folder
```text
seven_pixel/
├── index.html          # Struktur utama halaman HTML
├── assets/
│   ├── css/
│   │   └── style.css   # Styling kustom (glass, gradient, animasi, tilt, logo/banner)
│   ├── image/
│   │   ├── logo.png    # Banner logo horizontal Seven Pixel
│   │   └── logo2.png   # Logo utama web & favicon
│   └── js/
│       └── main.js     # Logika pemuatan JSON, render kartu, pencarian, dan efek
├── data/
│   └── students.json   # Sumber data kelas, statistik, siswa, dan aktivitas
└── README.md
```

## Menjalankan
Buka folder `seven_pixel` menggunakan Visual Studio Code dan jalankan `index.html` dengan ekstensi **Live Server**.

Alternatif menggunakan terminal dari dalam folder proyek:
```bash
python -m http.server 8000
```
Lalu buka `http://localhost:8000` di browser.

> **Catatan:** `fetch()` membutuhkan local server karena browser umumnya memblokir pembacaan file JSON lokal jika `index.html` dibuka langsung melalui `file://`. Jika halaman tetap dibuka melalui `file://`, tombol **Pilih file students.json** akan muncul agar data tetap bisa dimuat secara manual.

## Mengubah Data
Edit `data/students.json`:
- `class`: identitas kelas (`name`, `tagline`, `grade`, `major`, `school_year`, `description`).
- `stats`: statistik jumlah siswa dan motto kelas.
- `students`: daftar anggota kelas (jumlah kartu dan counter diperbarui otomatis).
- `activities`: daftar aktivitas kelas.

Tailwind CSS dan Google Fonts dimuat melalui CDN, sehingga styling dan font eksternal membutuhkan koneksi internet.
