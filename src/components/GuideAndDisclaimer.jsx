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
      <footer className="border-t border-white/[0.08] bg-[#050607] text-[#9096A0]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <ShieldAlert
              className="h-4 w-4 shrink-0 text-amber-300"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              Prototipe riset SDG-3 — bukan alat diagnosis medis.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpen}
            className="btn-instrument !rounded-full shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Panduan</span>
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
        className="darkroom-dialog m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-white/[0.12] bg-[#0D0F12] p-0 text-[#FAFAF8] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[#FAFAF8]" strokeWidth={1.75} aria-hidden="true" />
            <h2 id="guide-dialog-title" className="font-serif text-xl font-normal text-[#FAFAF8]">
              Panduan Interpretasi
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/5 text-[#9096A0] transition-colors duration-150 hover:border-white/25 hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-5 overflow-y-auto px-5 py-5 text-sm leading-relaxed text-[#B4BAC4]">
          <section>
            <h3 className="text-sm font-semibold text-[#FAFAF8]">
              Grad-CAM Fokus Parasit
            </h3>
            <p className="mt-1.5">
              Peta panas selalu memetakan aktivasi fitur ke arah kelas{' '}
              <strong className="font-semibold text-[#FAFAF8]">Parasitized</strong>. Area merah atau
              kuning menandai lokasi kandidat parasit atau cincin kromatin di dalam sel, sedangkan
              biru merata menandakan sitoplasma bersih.
            </p>
          </section>

          <section className="border-t border-white/[0.08] pt-4">
            <h3 className="text-sm font-semibold text-[#FAFAF8]">Mode Sel Tunggal</h3>
            <p className="mt-1.5">
              Memeriksa satu potongan eritrosit dengan MobileNetV2 terhadap ambang{' '}
              <strong className="font-semibold text-[#FAFAF8]">Sigmoid 0,50</strong>. Gunakan tab{' '}
              <strong className="font-semibold text-[#FAFAF8]">Bandingkan</strong> untuk menggeser
              batas citra asli vs Grad-CAM, atau{' '}
              <strong className="font-semibold text-[#FAFAF8]">Lapisan</strong> untuk mengatur
              opasitas peta panas.
            </p>
          </section>

          <section className="border-t border-white/[0.08] pt-4">
            <h3 className="text-sm font-semibold text-[#FAFAF8]">
              Mode Apusan Multi-Sel
            </h3>
            <p className="mt-1.5">
              Memisahkan sel pada bidang pandang apusan darah tipis dengan{' '}
              <em>Marker-Controlled Watershed</em>, mengklasifikasikan setiap sel, lalu menghitung
              estimasi <strong className="font-semibold text-[#FAFAF8]">Parasitemia (%)</strong>.
              Gunakan citra area <em>monolayer</em> (sel tersebar jelas) untuk hasil optimal.
            </p>
          </section>

          <section className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-amber-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300" strokeWidth={1.85} aria-hidden="true" />
              <span>Batasan Penggunaan Klinis</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-100/90">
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
