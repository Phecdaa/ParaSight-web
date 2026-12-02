import { useEffect, useRef } from 'react';
import { BookOpen, ShieldAlert, X } from 'lucide-react';

export default function GuideAndDisclaimer({ open, onOpen, onClose }) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      closeBtnRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <>
      <footer className="border-t border-[#0F1D22]/[0.07] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs sm:px-6">
          <div className="flex min-w-0 items-start gap-2.5 text-[#445860]">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <p className="max-w-[68ch] leading-relaxed">
              <strong className="font-semibold text-[#0F1D22]">Bukan alat diagnosis medis:</strong>{' '}
              Prototipe riset &amp; edukasi AI (SDG-3). Konfirmasi klinis tetap oleh analis
              laboratorium atau dokter.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpen}
            className="btn-secondary shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
            <span>Panduan Interpretasi</span>
          </button>
        </div>
      </footer>

      <dialog
        ref={dialogRef}
        aria-labelledby="guide-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          onClose?.();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            onClose?.();
          }
        }}
        className="clinical-dialog m-auto w-[calc(100%-2rem)] max-w-lg rounded-lg border border-[#DCE4E8] bg-white p-0 text-[#0F1D22] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#DCE4E8] px-5 py-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#0E7490]" strokeWidth={1.85} aria-hidden="true" />
            <h2 id="guide-dialog-title" className="font-display text-base font-bold text-[#0F1D22]">
              Panduan Interpretasi &amp; Grad-CAM
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#DCE4E8] bg-[#F7F9FA] text-[#445860] transition-colors duration-150 hover:bg-[#EBF1F4] hover:text-[#0F1D22]"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-5 overflow-y-auto px-5 py-5 text-sm leading-relaxed text-[#445860]">
          <section>
            <h3 className="font-display text-sm font-bold text-[#0F1D22]">
              Grad-CAM Fokus Parasit
            </h3>
            <p className="mt-1.5">
              Peta panas selalu memetakan aktivasi fitur ke arah kelas{' '}
              <strong className="font-semibold text-[#0F1D22]">Parasitized</strong>. Area merah atau
              kuning menandai lokasi kandidat parasit atau cincin kromatin di dalam sel, sedangkan
              biru merata menandakan sitoplasma bersih.
            </p>
          </section>

          <section className="border-t border-[#DCE4E8] pt-4">
            <h3 className="font-display text-sm font-bold text-[#0F1D22]">Mode Sel Tunggal</h3>
            <p className="mt-1.5">
              Dirancang untuk memeriksa satu potongan eritrosit dengan MobileNetV2 terhadap ambang{' '}
              <strong className="font-semibold text-[#0F1D22]">Sigmoid 0,50</strong>. Gunakan tab{' '}
              <strong className="font-semibold text-[#0F1D22]">Bandingkan</strong> untuk menggeser
              batas citra asli vs Grad-CAM, atau{' '}
              <strong className="font-semibold text-[#0F1D22]">Lapisan</strong> untuk mengatur
              opasitas peta panas.
            </p>
          </section>

          <section className="border-t border-[#DCE4E8] pt-4">
            <h3 className="font-display text-sm font-bold text-[#0F1D22]">
              Mode Apusan Multi-Sel
            </h3>
            <p className="mt-1.5">
              Memisahkan sel pada bidang pandang apusan darah tipis dengan{' '}
              <em>Marker-Controlled Watershed</em>, mengklasifikasikan setiap sel, lalu menghitung
              estimasi <strong className="font-semibold text-[#0F1D22]">Parasitemia (%)</strong>.
              Gunakan citra area <em>monolayer</em> (sel tersebar jelas) untuk hasil optimal.
            </p>
          </section>

          <section className="rounded-md border border-[#FDE68A] bg-[#FEF3C7] p-3.5 text-[#92400E]">
            <div className="flex items-center gap-2 font-display text-xs font-bold text-[#92400E]">
              <ShieldAlert className="h-4 w-4 shrink-0 text-[#B45309]" strokeWidth={1.85} aria-hidden="true" />
              <span>Batasan Penggunaan Klinis</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              ParaSight adalah prototipe riset dan edukasi berbasis AI (SDG-3). Keputusan klinis
              tetap harus dikonfirmasi melalui pemeriksaan mikroskopis oleh analis laboratorium atau
              dokter.
            </p>
          </section>
        </div>
      </dialog>
    </>
  );
}
