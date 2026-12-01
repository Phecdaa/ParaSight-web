export default function GuideAndDisclaimer({ disclaimer }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <section className="glass rounded-[2rem] p-6">
        <h2 className="text-lg font-bold">Panduan membaca hasil &amp; Grad-CAM</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
          <li>
            <b>Grad-CAM (Warna Hangat):</b> Area merah/kuning menandai piksel yang paling kuat mendorong keputusan
            model (misalnya cincin parasit <i>Plasmodium</i> di dalam eritrosit).
          </li>
          <li>
            <b>Mode Sel Tunggal:</b> Cocok untuk memvalidasi satu sel darah merah secara spesifik dengan kontrol
            transparansi lapisan peta panas.
          </li>
          <li>
            <b>Mode Apusan Multi-Sel (Smear):</b> Memisahkan sel-sel pada bidang pandang apusan darah tipis
            menggunakan <i>Marker-Controlled Watershed</i>, mengklasifikasikan setiap sel, lalu menghitung estimasi{' '}
            <b>tingkat parasitemia (%)</b>. Gunakan foto area <i>monolayer</i> (sel tersebar jelas &amp; tidak menumpuk
            tebal) untuk hasil optimal.
          </li>
        </ul>
      </section>
      <section className="rounded-[2rem] border border-rose-200/80 bg-rose-50/70 p-6 backdrop-blur-lg">
        <h2 className="text-lg font-bold text-rose-800">Bukan diagnosis medis</h2>
        <p className="mt-2 text-sm leading-relaxed text-rose-900/80">
          ParaSight adalah prototipe pendukung skrining laboratorium dan edukasi berbasis kecerdasan buatan (SDG-3:
          Good Health and Well-being). Hasilnya tidak menggantikan pemeriksaan mikroskopis oleh tenaga medis
          profesional.
        </p>
        {disclaimer && (
          <p className="mt-3 border-t border-rose-200 pt-3 text-sm italic text-rose-900/80">{disclaimer}</p>
        )}
      </section>
    </div>
  );
}
