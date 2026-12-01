import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { getHealth, predict } from './services/api.js';
import Header from './components/Header.jsx';
import UploadPanel from './components/UploadPanel.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import GradcamInspector from './components/GradcamInspector.jsx';
import SessionQueue from './components/SessionQueue.jsx';
import GuideAndDisclaimer from './components/GuideAndDisclaimer.jsx';

export default function App() {
  const root = useRef(null);
  const [health, setHealth] = useState({ state: 'checking' });
  const [mode, setMode] = useState('single');
  const [items, setItems] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [selectedCellIndex, setSelectedCellIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-enter]', {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'all',
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const checkHealth = useCallback(async () => {
    setHealth({ state: 'checking' });
    try {
      const h = await getHealth();
      setHealth({ state: h.model_loaded ? 'ready' : 'no-model' });
    } catch {
      setHealth({ state: 'down' });
    }
  }, []);

  // Cek kesehatan server saat halaman dibuka; ulangi otomatis hanya bila server sedang bangun dari sleep
  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    let timer = null;

    const wakeLoop = async () => {
      if (cancelled) return;
      if (attempts === 0) setHealth({ state: 'checking' });
      try {
        const h = await getHealth();
        if (cancelled) return;
        if (h.model_loaded) {
          setHealth({ state: 'ready' });
          return; // Berhenti total begitu siap agar tidak menguras kuota server!
        }
        setHealth({ state: 'no-model' });
      } catch {
        if (cancelled) return;
        setHealth({ state: attempts < 10 ? 'checking' : 'down' });
      }
      attempts += 1;
      if (attempts < 12 && !cancelled) {
        timer = setTimeout(wakeLoop, 6000);
      }
    };

    wakeLoop();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const pickDefaultCell = (result) => {
    if (result?.mode !== 'smear' || !result.cells?.length) return null;
    const withCam = result.cells.find((c) => c.gradcam_base64);
    return (withCam || result.cells[0]).index;
  };

  const analyze = useCallback(async (file, targetMode = 'single') => {
    setLoading(true);
    setError('');
    try {
      const result = await predict(file, targetMode);
      setHealth({ state: 'ready' });
      const item = {
        id: crypto.randomUUID(),
        name: file.name,
        previewUrl: URL.createObjectURL(file),
        result,
        time: new Date(),
      };
      setItems((prev) => [item, ...prev]);
      setActiveId(item.id);
      setSelectedCellIndex(pickDefaultCell(result));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelectItem = useCallback(
    (id) => {
      setActiveId(id);
      const found = items.find((i) => i.id === id);
      setSelectedCellIndex(pickDefaultCell(found?.result));
    },
    [items]
  );

  const active = items.find((i) => i.id === activeId) || null;

  return (
    <div ref={root} className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
      <div data-enter>
        <Header health={health} onRecheck={checkHealth} />
      </div>
      <div className="space-y-5 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-5 lg:space-y-0">
        <div className="space-y-5">
          <div data-enter>
            <UploadPanel
              mode={mode}
              setMode={setMode}
              onAnalyze={analyze}
              loading={loading}
              error={error}
              setError={setError}
              sleeping={health.state === 'down'}
            />
          </div>
          <div data-enter>
            <SessionQueue items={items} activeId={activeId} onSelect={handleSelectItem} />
          </div>
        </div>
        <div className="space-y-5">
          <div data-enter>
            <ResultPanel
              item={active}
              selectedCellIndex={selectedCellIndex}
              onSelectCell={setSelectedCellIndex}
            />
          </div>
          <div data-enter>
            <GradcamInspector
              item={active}
              selectedCellIndex={selectedCellIndex}
              onSelectCell={setSelectedCellIndex}
            />
          </div>
        </div>
      </div>
      <div data-enter>
        <GuideAndDisclaimer disclaimer={active?.result?.disclaimer} />
      </div>
    </div>
  );
}
