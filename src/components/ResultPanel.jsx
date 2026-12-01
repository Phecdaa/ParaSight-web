import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { toDataUrl } from '../services/api.js';
import { downloadAnnotatedSmear } from '../utils/export.js';

export default function ResultPanel({ item, selectedCellIndex, onSelectCell }) {
  const box = useRef(null);
  const id = item?.id;
  const isSmear = item?.result?.mode === 'smear';

  useLayoutEffect(() => {
    if (!id || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-swap]',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' }
      );
      if (!isSmear && item?.result?.raw_sigmoid !== undefined) {
        gsap.fromTo(
          '[data-marker]',
          { left: '50%' },
          { left: `${item.result.raw_sigmoid * 100}%`, duration: 0.9, ease: 'power3.out' }
        );
      }
    }, box);
    return () => ctx.revert();
  }, [id, isSmear]);

  if (!item) {
    return (
      <section className="glass grid min-h-[200px] place-items-center rounded-[2rem] p-8 text-center text-slate-500">
        <p>Belum ada hasil. Pilih mode (Sel Tunggal atau Multi-Sel), lalu unggah citra atau klik sampel.</p>
      </section>
    );
  }

  if (isSmear) {
    const {
      total_cells = 0,
      parasitized_count = 0,
      uninfected_count = 0,
      parasitemia_rate = 0,
      annotated_image_base64,
      image_width = 1,
      image_height = 1,
      cells = [],
      message,
    } = item.result;

    const hasParasite = parasitized_count > 0;
    const annotatedUrl = toDataUrl(annotated_image_base64, 'image/jpeg');

    return (
      <section ref={box} className="glass rounded-[2rem] p-6">
        <div data-swap className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="break-words text-sm text-slate-500">Analisis Apusan Multi-Sel · {item.name}</p>
            <h2 className="text-2xl font-extrabold">
              {total_cells === 0
                ? 'Tidak ada sel terdeteksi'
                : hasParasite
                  ? `Terdeteksi ${parasitized_count} sel terinfeksi`
                  : 'Tidak ditemukan parasit'}
            </h2>
          </div>
          <span
            className={`rounded-full px-5 py-2 text-sm font-bold text-white ${
              total_cells === 0 ? 'bg-amber-500' : hasParasite ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          >
            {total_cells === 0 ? 'No Cells' : `Parasitemia ${Number(parasitemia_rate).toFixed(1)}%`}
          </span>
        </div>

        <div data-swap className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Total Sel" value={total_cells} />
          <Stat label="Parasitized" value={parasitized_count} tone="text-rose-600" />
          <Stat label="Uninfected" value={uninfected_count} tone="text-emerald-600" />
          <Stat label="Parasitemia" value={`${Number(parasitemia_rate).toFixed(1)}%`} />
        </div>

        {message && (
          <p data-swap className="mt-4 rounded-2xl bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
            {message}
          </p>
        )}

        {annotatedUrl && (
          <div data-swap className="tile mt-4 p-3">
            <div className="relative mx-auto overflow-hidden rounded-2xl">
              <img
                src={annotatedUrl}
                alt="Citra apusan darah dengan anotasi kotak sel"
                className="block h-auto w-full rounded-2xl"
              />
              {cells.length > 0 && (
                <svg
                  viewBox={`0 0 ${image_width} ${image_height}`}
                  className="absolute inset-0 h-full w-full"
                  aria-label="Pilih sel pada gambar"
                >
                  {cells.map((c) => {
                    const [x1, y1, x2, y2] = c.bbox;
                    const active = c.index === selectedCellIndex;
                    return (
                      <rect
                        key={c.index}
                        x={x1}
                        y={y1}
                        width={Math.max(1, x2 - x1)}
                        height={Math.max(1, y2 - y1)}
                        fill={active ? 'rgba(91, 79, 224, 0.18)' : 'transparent'}
                        stroke={active ? '#4f46e5' : 'transparent'}
                        strokeWidth={Math.max(2, Math.round(Math.max(image_width, image_height) / 220))}
                        className="cursor-pointer transition hover:fill-indigo-500/15"
                        onClick={() => onSelectCell?.(c.index)}
                      >
                        <title>{`Sel #${c.index}: ${c.prediction} (${Number(c.confidence).toFixed(1)}%)`}</title>
                      </rect>
                    );
                  })}
                </svg>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Kotak merah = Parasitized · Kotak hijau = Uninfected (klik sel untuk inspeksi Grad-CAM)</span>
              <button type="button" className="btn !px-3 !py-1.5 text-xs" onClick={() => downloadAnnotatedSmear(item)}>
                Download Anotasi (JPG)
              </button>
            </div>
          </div>
        )}

        {cells.length > 0 && (
          <div data-swap className="mt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              Daftar Sel Terdeteksi ({cells.length})
            </p>
            <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto pr-1">
              {cells.map((c) => {
                const isPara = c.prediction === 'Parasitized';
                const active = c.index === selectedCellIndex;
                return (
                  <button
                    type="button"
                    key={c.index}
                    onClick={() => onSelectCell?.(c.index)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow'
                        : isPara
                          ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    #{c.index} {c.prediction} ({Number(c.confidence).toFixed(0)}%)
                    {c.gradcam_base64 ? ' · CAM' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    );
  }

  const { prediction, confidence, raw_sigmoid, threshold = 0.5 } = item.result;
  const bad = prediction === 'Parasitized';
  const pct = Math.min(100, Math.max(0, raw_sigmoid * 100));

  return (
    <section ref={box} className="glass rounded-[2rem] p-6">
      <div data-swap className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-sm text-slate-500">Hasil klasifikasi sel tunggal · {item.name}</p>
          <h2 className="text-2xl font-extrabold">{bad ? 'Terdeteksi parasit' : 'Tidak terinfeksi'}</h2>
        </div>
        <span className={`rounded-full px-5 py-2 text-sm font-bold text-white ${bad ? 'bg-rose-500' : 'bg-emerald-500'}`}>
          {prediction}
        </span>
      </div>

      <div data-swap className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Confidence" value={`${Number(confidence).toFixed(1)}%`} />
        <Stat label="Raw sigmoid" value={Number(raw_sigmoid).toFixed(3)} />
        <Stat label="Threshold" value={Number(threshold).toFixed(2)} />
      </div>

      <div data-swap className="tile mt-4 p-5">
        <div className="relative h-3 rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-400">
          <span
            className="absolute -top-1 h-5 w-0.5 bg-slate-800"
            style={{ left: `${threshold * 100}%` }}
            title="Threshold"
          />
          <span
            data-marker
            className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white shadow ${
              bad ? 'bg-rose-600' : 'bg-emerald-600'
            }`}
            style={{ left: `${pct}%` }}
          />
        </div>
        <div className="mt-3 flex justify-between text-xs text-slate-500">
          <span>0.0 Parasitized</span>
          <span>Threshold {Number(threshold).toFixed(2)}</span>
          <span>1.0 Uninfected</span>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Nilai sigmoid {Number(raw_sigmoid).toFixed(3)} berada{' '}
          {raw_sigmoid < threshold ? 'di bawah' : 'di atas atau sama dengan'} threshold, sehingga diklasifikasikan{' '}
          <b>{prediction}</b>.
        </p>
      </div>
    </section>
  );
}

const Stat = ({ label, value, tone = '' }) => (
  <div className="tile p-4">
    <p className="text-xs text-slate-500">{label}</p>
    <p className={`mt-1 text-2xl font-extrabold ${tone}`}>{value}</p>
  </div>
);
