# SOUNDPRINT — IEM Tonal Analyzer

Aplikasi SPA tanpa dependency. Jalankan `python -m http.server 8000` dari folder ini, lalu buka http://localhost:8000. Bisa juga memakai Live Server. `npm test` menjalankan pengujian algoritma (Node.js).

## Data
60 profil dan dua target bawaan sepenuhnya sintetis. Nama, harga dan driver adalah metadata simulasi, bukan rekomendasi pembelian. Tidak ada klaim bahwa target merupakan Harman atau JM-1. Ganti JSON dengan pengukuran berlisensi yang kompatibel dan dokumentasikan rig, sumber, tanggal, serta harga. CSV/TXT dua kolom Hz dan dB, desimal titik, delimiter koma, titik koma, tab atau spasi. Header nonnumerik diabaikan. Rentang minimal 20–16000 Hz; tidak ada ekstrapolasi. Contoh: data/example.csv.

## Metode
Normalisasi mengurangi nilai pada 1 kHz atau rata-rata sampel log-spaced 300–1000 Hz. Interpolasi linear pada log(f) memakai t = ln(f/f1)/ln(f2/f1), lalu y = y1 + t(y2-y1). Grid 48 titik per oktaf sampai 16 kHz membuat setiap oktaf memiliki bobot hampir sama, bukan membiarkan titik frekuensi tinggi mendominasi. Ini bukan model persepsi lengkap.

Zona dihitung sebagai rata-rata selisih dB terhadap target, bukan energi fisik. Klasifikasi adalah skor aturan heuristik, bukan probabilitas atau model terlatih. Radar menampilkan 50 + 5 × deviasi dB (dibatasi 0–100), bukan kualitas suara. RMSE = sqrt(mean((a-b)^2)); lebih kecil lebih dekat. Cosine = dot(a,b)/(norm(a)*norm(b)); lebih tinggi lebih searah, tetapi tidak menjamin amplitudo serupa. Vektor nol tidak memiliki cosine terdefinisi. Tidak ada persentase kemiripan yang dikalibrasi.

## Batasan
Bandingkan hanya data dari rig dan prosedur yang kompatibel. Treble tinggi tidak stabil. FR tidak menentukan soundstage, detail, kenyamanan atau distorsi. Data upload tetap lokal. Tidak ada integrasi API atau scraping. Browser/mobile belum diuji secara visual.
