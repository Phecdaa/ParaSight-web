# ParaSight — Aplikasi Deteksi Malaria Berbasis AI & Grad-CAM

**ParaSight** adalah aplikasi web pendukung skrining mikroskopis penyakit malaria (**SDG-3: Good Health and Well-being**) yang mengombinasikan model *Deep Learning* **MobileNetV2** (akurasi validasi **94,57%**), **Explainable AI (Grad-CAM)**, serta segmentasi **Marker-Controlled Watershed** untuk analisis apusan darah multi-sel.

---

## Fitur Utama
1. **Mode Sel Tunggal (`single`):**
   - Klasifikasi sel darah merah tunggal (*Parasitized* vs *Uninfected*) beserta skor *confidence* dan visualisasi ambang *sigmoid*.
   - **Grad-CAM Inspector** interaktif (mode *Overlay* dengan pengatur opasitas, *Side-by-Side*, dan *Original Only*).
2. **Mode Apusan Multi-Sel (`smear`):**
   - Segmentasi otomatis puluhan sel eritrosit pada satu bidang pandang mikroskopis (*thin blood smear*).
   - Perhitungan statistik otomatis: **Total Sel**, **Jumlah Terinfeksi**, **Jumlah Sehat**, dan **Tingkat Parasitemia (%)**.
   - Citra anotasi *bounding box* interaktif (klik kotak sel pada gambar atau daftar sel untuk melihat **Grad-CAM masing-masing sel**).
3. ** Sampel Siap Uji & Ekspor Laporan:**
   - Tersedia tombol sampel cepat (*Sample Parasitized*, *Sample Uninfected*, dan *Sample Apusan Multi-Sel*).
   - Unduh visualisasi Grad-CAM (`.png`), citra anotasi apusan (`.jpg`), serta laporan hasil terstruktur (`.json`).

---

## Panduan Menjalankan Secara Lokal (*Instruction Manual*)

### Prasyarat
- **Node.js** `>= 18` dan `npm`
- Backend **ParaSight API** sudah berjalan (lokal di `http://localhost:8000` atau cloud di `https://parasight-api-13sk.ethiodeploy.app`)

### Langkah Instalasi & Menjalankan Frontend
```bash
cd ParaSight-web
cp .env.example .env
# Ubah VITE_API_BASE_URL di dalam .env jika menjalankan backend secara lokal (mis. http://localhost:8000)

npm install
npm run dev
```
Buka browser di `http://localhost:5173`.

---

## Deploy Gratis ke Vercel
1. *Push* repositori ini ke GitHub.
2. Buka [vercel.com](https://vercel.com) -> **Add New Project** -> pilih repositori **`ParaSight-web`**.
3. Pada bagian **Environment Variables** (opsional karena nilai default sudah mengarah ke server produksi):
   - Key: `VITE_API_BASE_URL`
   - Value: `https://parasight-api-13sk.ethiodeploy.app`
4. Klik **Deploy**.

---

## Panduan Penggunaan Aplikasi
1. Pada beranda (`#beranda`), jelajahi pratinjau spesimen referensi atau klik **Buka Ruang Skrining** (`#skrining`).
2. Pilih mode **Sel Tunggal** atau **Apusan Multi-Sel** pada bilah atas.
3. Seret/pilih citra sel darah (`.png`, `.jpg`, `.jpeg`, `.webp` maks. 5 MB) **atau** pilih **Spesimen Referensi** di panel kiri.
4. Klik **Analisis Sel Tunggal** / **Analisis Apusan Multi-Sel**.
   - *Catatan:* Jika server cloud sedang dalam mode tidur, permintaan pertama membutuhkan ~30–60 detik untuk bangun (tersedia tombol **Bangunkan** dan **Coba Analisis Lagi**).
5. Periksa hasil klasifikasi, tingkat parasitemia, serta peta fokus pada **Inspektor Optik Grad-CAM** (`Bandingkan`, `Lapisan`, `Berdampingan`, `Citra Asli`) dan unduh hasil PNG/JPG/JSON.

> **Disclaimer Medis:** Aplikasi ini adalah prototipe riset dan edukasi, bukan pengganti diagnosis laboratorium atau tenaga medis profesional.
