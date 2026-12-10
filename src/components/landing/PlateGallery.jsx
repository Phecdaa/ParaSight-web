import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';

const EASE_OUT_EXPO = [0.23, 1, 0.32, 1];

export default function PlateGallery({ onLaunchSpecimen }) {
  const reduced = useReducedMotion();
  const endemicRef = useRef(null);
  const spreadRef = useRef(null);

  const { scrollYProgress: endemicScroll } = useScroll({
    target: endemicRef,
    offset: ['start end', 'end start'],
  });
  const endemicImgY = useTransform(endemicScroll, [0, 1], ['-7%', '7%']);

  const { scrollYProgress: spreadScroll } = useScroll({
    target: spreadRef,
    offset: ['start end', 'end start'],
  });
  const leftPlateY = useTransform(spreadScroll, [0, 1], ['2%', '-4%']);
  const rightPlateY = useTransform(spreadScroll, [0, 1], ['-3%', '5%']);

  return (
    <section id="dokumentasi" aria-label="Realita endemik dan alur mikroskopi ParaSight" className="relative">
      {/* ACT II: Full-Bleed Obsidian Dark Documentary (seamless continuation from Hero Color-Melt) */}
      <div data-header-theme="dark" className="bg-[#0B0C0E] text-porcelain">
        {/* Scene 1: Full-Bleed Edge-to-Edge Endemic Clinic Photograph */}
        <div
          ref={endemicRef}
          className="relative flex min-h-[92svh] w-full items-end overflow-hidden bg-[#0B0C0E]"
        >
          <motion.div
            style={reduced ? undefined : { y: endemicImgY }}
            className="absolute inset-0 scale-110"
          >
            <img
              src="/visuals/doc-04-clinic.jpg"
              alt="Antrean pasien di klinik pemeriksaan malaria wilayah endemik"
              width={1280}
              height={853}
              loading="lazy"
              draggable={false}
              className="h-full w-full select-none object-cover object-center grayscale-[42%] contrast-[1.12] brightness-[0.52]"
            />
          </motion.div>

          {/* Atmospheric obsidian top/bottom vignettes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #0B0C0E 0%, rgba(11,12,14,0.16) 24%, rgba(11,12,14,0.42) 64%, #0B0C0E 100%)',
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-16 pt-36 sm:px-10 sm:pb-24">
            <div className="mb-8 flex items-center justify-between border-b border-white/[0.12] pb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
              <span>01 — REALITA ENDEMIK</span>
              <span className="hidden sm:inline">RASIO ANALIS : SEDIAAN HARIAN</span>
            </div>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <p className="tabular-metric font-condensed text-[clamp(5rem,14vw,11.5rem)] font-bold leading-[0.82] tracking-[-0.03em] text-porcelain">
                  1 : 100<span className="text-giemsa">+</span>
                </p>
              </div>
              <div className="lg:col-span-5 lg:pb-3">
                <h2 className="font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-light leading-[1.16] tracking-[-0.025em] text-white">
                  Satu analis mikroskop untuk ratusan sediaan darah setiap hari di wilayah endemik.
                </h2>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scene 2: Lando Norris-Inspired Asymmetric Dual-Speed Parallax Lookbook Spread */}
        <div ref={spreadRef} className="mx-auto max-w-[1440px] px-5 py-24 sm:px-10 sm:py-36">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Primary large unboxed documentary frame (7 cols) */}
            <motion.div
              style={reduced ? undefined : { y: leftPlateY }}
              className="lg:col-span-7"
            >
              <div className="overflow-hidden bg-[#14161A]">
                <img
                  src="/visuals/doc-02-microscopist.jpg"
                  alt="Analis laboratorium memeriksa sediaan darah di depan mikroskop optik"
                  width={1200}
                  height={900}
                  loading="lazy"
                  draggable={false}
                  className="aspect-[4/3] w-full select-none object-cover contrast-[1.06]"
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                <span>MIKROSKOPI MANUAL · APUSAN DARAH TIPIS</span>
                <span>1000× GIEMSA</span>
              </div>
            </motion.div>

            {/* Editorial Typography + Secondary Offset Field Plate (5 cols) */}
            <motion.div
              style={reduced ? undefined : { y: rightPlateY }}
              className="flex flex-col justify-between gap-12 lg:col-span-5 lg:pt-12"
            >
              <div>
                <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                  02 — BEBAN MIKROSKOPI
                </p>
                <h3 className="font-condensed text-[clamp(2.75rem,5.4vw,4.75rem)] font-bold uppercase leading-[0.88] tracking-[-0.02em] text-white">
                  DETEKSI MANUAL.
                  <span className="block text-white/45">BEBAN KONSTAN.</span>
                </h3>
                <p className="mt-5 max-w-[40ch] text-sm leading-relaxed text-white/70 sm:text-[15px]">
                  Identifikasi cincin kromatin <em>Plasmodium</em> di antara ribuan eritrosit
                  menuntut ketelitian konstan di bawah beban antrean lapangan.
                </p>
              </div>

              <div>
                <div className="overflow-hidden bg-[#14161A]">
                  <img
                    src="/visuals/doc-01-endemic.jpg"
                    alt="Pengambilan sampel darah kapiler di fasilitas kesehatan daerah endemik"
                    width={1280}
                    height={853}
                    loading="lazy"
                    draggable={false}
                    className="aspect-[16/10] w-full select-none object-cover grayscale-[30%] contrast-[1.08] brightness-[0.86]"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                  <span>SAMPEL LAPANGAN · FASILITAS PRIMER</span>
                  <span>SDG-3</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scene 3: Real Clinical Microscopy Proof on Obsidian */}
        <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-4 sm:px-10 sm:pb-28">
          <div className="mb-10 flex items-center justify-between border-t border-white/[0.1] pt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
            <span>03 — VERIFIKASI OPTIK</span>
            <span className="hidden sm:inline">YOLOv8n · MOBILENETV2 · GRAD-CAM</span>
          </div>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="font-display text-[clamp(2rem,3.4vw,3.15rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">
                Deteksi sel dan verifikasi visual dalam satu alur.
              </h3>
              <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-white/70">
                YOLOv8n memetakan eritrosit pada apusan. MobileNetV2 mengklasifikasi tiap sel.
                Grad-CAM menandai area yang mendasari prediksi.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onLaunchSpecimen('smear', 'sample-smear')}
                  className="group inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full bg-porcelain px-6 font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.97]"
                >
                  <span>Uji apusan referensi</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Balanced, Uncropped Real Clinical Microscopy Pair */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              <figure>
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-white/[0.1] bg-[#121418] p-3">
                  <img
                    src="/samples/smear_annotated.jpg"
                    alt="Hasil deteksi YOLOv8n pada apusan darah tipis"
                    width={507}
                    height={397}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full select-none rounded-md object-contain"
                  />
                </div>
                <figcaption className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                  YOLOv8n · DETEKSI APUSAN
                </figcaption>
              </figure>
              <figure>
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-white/[0.1] bg-[#121418] p-4">
                  <div className="aspect-square h-full max-h-[210px] overflow-hidden rounded-full border border-white/[0.14] bg-[#07080A] p-1">
                    <img
                      src="/samples/parasitized_gradcam.png"
                      alt="Peta aktivasi Grad-CAM pada sel eritrosit terinfeksi"
                      width={224}
                      height={224}
                      loading="lazy"
                      draggable={false}
                      className="h-full w-full select-none rounded-full object-contain"
                    />
                  </div>
                </div>
                <figcaption className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#E3407B]">
                  GRAD-CAM · AKTIVASI PARASIT
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
