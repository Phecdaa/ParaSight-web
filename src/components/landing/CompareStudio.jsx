import RevealLine from './RevealLine.jsx';
import WipeCompare from './WipeCompare.jsx';

export default function CompareStudio() {
  return (
    <section
      id="bandingkan"
      data-sample="true"
      className="bg-white py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
        <h2 className="font-display text-[clamp(2.75rem,7vw,6.5rem)] font-light leading-[0.94] tracking-[-0.04em] text-[#0B0C0E]">
          <RevealLine>Lihat bedanya.</RevealLine>
        </h2>

        <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.35fr_1fr]">
          <figure className="flex flex-col items-center">
            <WipeCompare
              leftSrc="/samples/smear_sample.jpg"
              rightSrc="/samples/smear_annotated.jpg"
              leftAlt="Apusan darah tipis asli"
              rightAlt="Hasil segmentasi Watershed 28 sel"
              leftLabel="Asli"
              rightLabel="Watershed"
              sliderId="studio-watershed-wipe"
              initialPosition={44}
              maxWidthClass="max-w-[684px]"
            />
            <figcaption className="mt-3 text-center font-mono text-[11px] text-[#6E7178]">
              Marker-Controlled Watershed memisahkan setiap sel.
            </figcaption>
          </figure>

          <figure className="flex flex-col items-center">
            <WipeCompare
              leftSrc="/samples/parasitized.png"
              rightSrc="/samples/parasitized_gradcam.png"
              leftAlt="Citra eritrosit asli"
              rightAlt="Peta panas Grad-CAM"
              leftLabel="Asli"
              rightLabel="Grad-CAM"
              sliderId="studio-gradcam-wipe"
              circular
              initialPosition={48}
              maxWidthClass="max-w-[360px]"
            />
            <figcaption className="mt-3 text-center font-mono text-[11px] text-[#6E7178]">
              Merah = fokus model pada parasit.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
