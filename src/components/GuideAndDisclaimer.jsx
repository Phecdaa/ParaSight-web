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
      <footer className="border-t border-black/[0.09] bg-[#F5F5F2] text-[#6E7178]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <ShieldAlert
              className="h-4 w-4 shrink-0 text-amber-700"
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
            className="btn-tool !rounded-full shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Panduan</span>
          </button>
        </div>
      </footer>

      <dialog
        ref={dialogRef}
        data-lenis-prevent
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
        className="gallery-dialog m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-black/[0.08] bg-white p-0 text-[#0B0C0E] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-black/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[#0B0C0E]" strokeWidth={1.75} aria-hidden="true" />
            <h2
              id="guide-dialog-title"
              className="font-display text-lg font-medium tracking-[-0.02em] text-[#0B0C0E]"
            >
              Panduan Interpretasi
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/[0.09] bg-[#F5F5F2] text-[#6E7178] transition-colors duration-150 hover:border-black/[0.2] hover:text-[#0B0C0E]"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-5 overflow-y-auto px-5 py-5 text-sm leading-relaxed text-[#3A3D42]">
          <section>
            <h3 className="font-display text-sm font-medium text-[#0B0C0E]">
              Grad-CAM Fokus Parasit
            </h3>
            <p className="mt-1.5">
              Peta panas selalu memetakan aktivasi fitur ke arah kelas{' '}
              <strong className="font-semibold text-[#0B0C0E]">Parasitized</strong>. Area merah atau
              kuning menandai lokasi kandidat parasit atau cincin kromatin di dalam sel, sedangkan
              biru merata menandakan sitoplasma bersih.
            </p>
          </section>

          <section className="border-t border-black/[0.08] pt-4">
            <h3 className="font-display text-sm font-medium text-[#0B0C0E]">Mode Sel Tunggal</h3>
            <p className="mt-1.5">
              Memeriksa satu potongan eritrosit dengan MobileNetV2 terhadap ambang{' '}
              <strong className="font-semibold text-[#0B0C0E]">Sigmoid 0,50</strong>. Gunakan tab{' '}
              <strong className="font-semibold text-[#0B0C0E]">Bandingkan</strong> untuk menggeser
              batas citra asli vs Grad-CAM, atau{' '}
              <strong className="font-semibold text-[#0B0C0E]">Lapisan</strong> untuk mengatur
              opasitas peta panas.
            </p>
          </section>

          <section className="border-t border-black/[0.08] pt-4">
            <h3 className="font-display text-sm font-medium text-[#0B0C0E]">
              Mode Apusan Multi-Sel
            </h3>
            <p className="mt-1.5">
              Mendeteksi seluruh eritrosit pada bidang pandang apusan darah tipis menggunakan{' '}
              <strong className="font-semibold text-[#0B0C0E]">YOLOv8n (LiteRT)</strong> yang
              disinergikan dengan analisis kromatin Giemsa &amp; verifikasi{' '}
              <strong className="font-semibold text-[#0B0C0E]">MobileNetV2</strong>, menghasilkan{' '}
              Grad-CAM per sel prioritas serta estimasi{' '}
              <strong className="font-semibold text-[#0B0C0E]">Parasitemia (%)</strong> (dilengkapi
              cadangan <em>Marker-Controlled Watershed</em>). Gunakan citra area <em>monolayer</em>{' '}
              (sel tersebar jelas) untuk hasil optimal.
            </p>
          </section>

          <section className="rounded-xl border border-amber-600/25 bg-amber-500/10 p-3.5 text-amber-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" strokeWidth={1.85} aria-hidden="true" />
              <span>Batasan Penggunaan Klinis</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-800">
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
