import { useEffect, useRef } from 'react';
import { BookOpen, ShieldAlert, X } from 'lucide-react';

export default function GuideAndDisclaimer({ open, showFooter = true, onOpen, onClose }) {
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
      {showFooter && (
        <footer
          data-header-theme="dark"
          className="border-t border-white/[0.08] bg-[#0B0C0E] text-white/50"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-5 text-xs sm:px-10">
            <div className="flex min-w-0 items-center gap-2.5">
              <ShieldAlert
                className="h-4 w-4 shrink-0 text-amber-400/80"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="font-mono text-[11px] leading-relaxed">
                Prototipe riset SDG-3 — bukan alat diagnosis medis. · Foto dokumenter: Wikimedia
                Commons (CC BY).
              </p>
            </div>

            <button
              type="button"
              onClick={onOpen}
              className="btn-lab-tool shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Panduan</span>
            </button>
          </div>
        </footer>
      )}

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
        className="darkroom-dialog m-auto w-[calc(100%-2rem)] max-w-lg border border-white/[0.14] bg-[#0B0C0E] p-0 text-porcelain shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-porcelain" strokeWidth={1.75} aria-hidden="true" />
            <h2
              id="guide-dialog-title"
              className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-porcelain"
            >
              Panduan Interpretasi
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/[0.12] bg-[#121418] text-white/60 transition-colors duration-150 hover:border-white/[0.28] hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="lab-scroll max-h-[75vh] space-y-5 overflow-y-auto overscroll-contain px-5 py-5 text-sm leading-relaxed text-white/70">
          <section>
            <h3 className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-porcelain">
              Grad-CAM Fokus Parasit
            </h3>
            <p className="mt-1.5">
              Peta panas selalu memetakan aktivasi fitur ke arah kelas{' '}
              <strong className="font-medium text-porcelain">Parasitized</strong>. Area merah atau
              kuning menandai lokasi kandidat parasit atau cincin kromatin di dalam sel, sedangkan
              biru merata menandakan sitoplasma bersih.
            </p>
          </section>

          <section className="border-t border-white/[0.08] pt-4">
            <h3 className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-porcelain">
              Mode Sel Tunggal
            </h3>
            <p className="mt-1.5">
              Memeriksa satu potongan eritrosit dengan MobileNetV2 terhadap ambang{' '}
              <strong className="font-medium text-porcelain">Sigmoid 0,50</strong>. Gunakan tab{' '}
              <strong className="font-medium text-porcelain">Bandingkan</strong> untuk menggeser
              batas citra asli vs Grad-CAM, atau{' '}
              <strong className="font-medium text-porcelain">Lapisan</strong> untuk mengatur
              opasitas peta panas.
            </p>
          </section>

          <section className="border-t border-white/[0.08] pt-4">
            <h3 className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-porcelain">
              Mode Apusan Multi-Sel
            </h3>
            <p className="mt-1.5">
              Mendeteksi seluruh eritrosit pada bidang pandang apusan darah tipis menggunakan{' '}
              <strong className="font-medium text-porcelain">YOLOv8n (LiteRT)</strong> dengan
              analisis kromatin Giemsa &amp; verifikasi{' '}
              <strong className="font-medium text-porcelain">MobileNetV2</strong>, menghasilkan{' '}
              Grad-CAM per sel prioritas serta estimasi{' '}
              <strong className="font-medium text-porcelain">Parasitemia (%)</strong>. Gunakan
              citra area <em>monolayer</em> (sel tersebar jelas) untuk hasil optimal.
            </p>
          </section>

          <section className="border border-amber-400/25 bg-amber-500/10 p-3.5 text-amber-200">
            <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-amber-300">
              <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>Batasan Penggunaan Klinis</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-200/85">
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
