# AGENTS.md - Panduan & Aturan Pengembangan UI/UX

Dokumen ini berisi aturan wajib bagi AI agent / pengembang saat melakukan perubahan pada antarmuka (UI/UX) di proyek ini.

## Aturan Wajib UI/UX

1. **Standar Desain Hallmark**
   - Selalu baca dan terapkan penuh standar desain dari skill `hallmark` (terdapat di `.agents/skills/hallmark/SKILL.md`) sebelum menulis atau mengubah kode frontend.
   - Hindari gaya generik ("slop"); pastikan setiap komponen memiliki hierarki visual yang jelas, berkarakter, dan fungsional.

2. **Teknologi & Aset Visual Wajib**
   - **Tailwind CSS via CDN**: Gunakan skrip Tailwind CSS standar melalui CDN (`https://cdn.tailwindcss.com`) pada halaman HTML/entry.
   - **Google Fonts**: Gunakan `Plus Jakarta Sans` untuk heading/judul dan `Inter` untuk body text.
     - Contoh import:
       ```html
       <link rel="preconnect" href="https://fonts.googleapis.com">
       <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
       <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
       ```
     - Atur font-family di CSS: Heading menggunakan `'Plus Jakarta Sans', sans-serif`, Body menggunakan `'Inter', sans-serif`.
   - **Lucide Icons**: Gunakan Lucide Icons via unpkg (`https://unpkg.com/lucide@latest`) atau pustaka icon terkait yang konsisten.

3. **Prinsip Desain Modern**
   - **Hierarki Tipografi Tegas**: Perbedaan ukuran, bobot (font-weight), dan warna teks antara judul, sub-judul, dan isi harus kontras dan mudah dibaca.
   - **Whitespace & Padding Lega**: Gunakan jarak (padding/margin) yang luas dan konsisten agar tampilan terasa lapang (tidak padat/sumpek).
   - **Palet Warna Harmonis & Berkontras**: DILARANG menggunakan kombinasi putih/abu-abu polos yang membosankan. Gunakan palet warna yang kaya namun selaras (misalnya kombinasi slate/indigo/emerald dengan aksen hangat).
   - **Shadow Halus & Transisi Mulus**: Terapkan efek bayangan (`shadow-sm`, `shadow-md`, `shadow-lg`) yang lembut serta transisi hover yang halus (`transition-all duration-200 ease-in-out`).

4. **Integritas Sistem & Backend**
   - **DILARANG** menghapus atau merusak logic backend, variabel state utama, fungsi pemanggilan API, form action, atau `id`/`name` input yang sudah ada.
   - Perubahan hanya berfokus pada peningkatan visual, tata letak, dan pengalaman pengguna (UX) tanpa memutuskan koneksi data atau fungsionalitas yang ada.
