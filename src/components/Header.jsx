const STATUS = {
  checking: { dot: 'bg-amber-400 animate-pulse', text: 'Memeriksa / membangunkan server…' },
  ready: { dot: 'bg-emerald-500', text: 'Backend siap · model aktif' },
  'no-model': { dot: 'bg-amber-500', text: 'Backend aktif · model belum siap' },
  down: { dot: 'bg-slate-400', text: 'Server mode hemat (klik Cek / Run untuk membangunkan)' },
};

export default function Header({ health, onRecheck }) {
  const s = STATUS[health.state] || STATUS.checking;
  return (
    <header className="glass flex flex-wrap items-center justify-between gap-4 rounded-[2rem] px-6 py-5">
      <div className="flex items-center gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-rose-400 to-indigo-500 text-xl font-extrabold text-white shadow">
          P
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">ParaSight</h1>
          <p className="text-sm text-slate-500">
            Deteksi malaria sel tunggal &amp; apusan darah multi-sel berbasis AI + Grad-CAM
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div role="status" className="tile flex items-center gap-2 px-4 py-2 text-sm font-medium">
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${s.dot}`} />
          <span>{s.text}</span>
        </div>
        {health.state !== 'checking' && onRecheck && (
          <button
            type="button"
            onClick={onRecheck}
            className="btn !px-3 !py-2 text-xs"
            title="Periksa ulang status backend"
          >
            Cek status
          </button>
        )}
      </div>
    </header>
  );
}
