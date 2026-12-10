import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { getHealth, predict } from './services/api.js';
import Header from './components/Header.jsx';
import LandingPage from './components/LandingPage.jsx';
import UploadPanel from './components/UploadPanel.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import GradcamInspector from './components/GradcamInspector.jsx';
import SessionQueue from './components/SessionQueue.jsx';
import GuideAndDisclaimer from './components/GuideAndDisclaimer.jsx';
import ViewTransitionWipe from './components/ViewTransitionWipe.jsx';

export const SPECIMEN_SAMPLES = {
  single: [
    {
      id: 'sample-parasitized',
      label: 'Eritrosit Parasitized #1',
      meta: 'Cincin kromatin Giemsa',
      filename: 'parasitized.png',
      url: '/samples/parasitized.png',
      tag: 'Referensi Positif',
    },
    {
      id: 'sample-uninfected',
      label: 'Eritrosit Uninfected #1',
      meta: 'Sitoplasma bersih',
      filename: 'uninfected.png',
      url: '/samples/uninfected.png',
      tag: 'Referensi Negatif',
    },
    {
      id: 'sample-parasitized-2',
      label: 'Eritrosit Parasitized #2',
      meta: 'Trofozoit Giemsa · 224×224 px',
      filename: 'single_parasitized_2.png',
      url: '/samples/single_parasitized_2.png',
      tag: 'Referensi Positif',
    },
    {
      id: 'sample-uninfected-2',
      label: 'Eritrosit Uninfected #2',
      meta: 'Sitoplasma bersih · 224×224 px',
      filename: 'single_uninfected_2.png',
      url: '/samples/single_uninfected_2.png',
      tag: 'Referensi Negatif',
    },
    {
      id: 'sample-uninfected-3',
      label: 'Eritrosit Uninfected #3',
      meta: 'Sitoplasma bersih · 224×224 px',
      filename: 'single_uninfected_3.png',
      url: '/samples/single_uninfected_3.png',
      tag: 'Referensi Negatif',
    },
    {
      id: 'sample-parasitized-3',
      label: 'Eritrosit Parasitized #3',
      meta: 'Cincin kromatin · 224×224 px',
      filename: 'single_parasitized_3.png',
      url: '/samples/single_parasitized_3.png',
      tag: 'Referensi Positif',
    },
    {
      id: 'sample-parasitized-4',
      label: 'Eritrosit Parasitized #4',
      meta: 'Titik kromatin · 224×224 px',
      filename: 'single_parasitized_4.png',
      url: '/samples/single_parasitized_4.png',
      tag: 'Referensi Positif',
    },
    {
      id: 'sample-parasitized-5',
      label: 'Eritrosit Parasitized #5',
      meta: 'Kromatin tepi · 224×224 px',
      filename: 'single_parasitized_5.png',
      url: '/samples/single_parasitized_5.png',
      tag: 'Referensi Positif',
    },
  ],
  smear: [
    {
      id: 'sample-smear',
      label: 'Apusan Darah Tipis #1',
      meta: 'Monolayer · 507×397 px',
      filename: 'smear_sample.jpg',
      url: '/samples/smear_sample.jpg',
      tag: 'Referensi Apusan',
    },
    {
      id: 'sample-smear-2',
      label: 'Apusan Darah Tipis #2',
      meta: 'Ring-form P. falciparum · 640×480 px',
      filename: 'smear_sample_2.jpg',
      url: '/samples/smear_sample_2.jpg',
      tag: 'Referensi Apusan',
    },
    {
      id: 'sample-smear-3',
      label: 'Apusan Darah Tipis #3',
      meta: 'Trofozoit & skizon · 640×480 px',
      filename: 'smear_sample_3.jpg',
      url: '/samples/smear_sample_3.jpg',
      tag: 'Referensi Apusan',
    },
  ],
};

const ACCEPT = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;
const VIEW_EASE = [0.16, 1, 0.3, 1];

function getViewFromHash() {
  if (typeof window === 'undefined') return 'landing';
  return window.location.hash === '#skrining' ? 'workspace' : 'landing';
}

export default function App() {
  const reduced = useReducedMotion();
  const [activeView, setActiveView] = useState(getViewFromHash);
  const [health, setHealth] = useState({ state: 'checking' });
  const [mode, setMode] = useState('single');
  const [items, setItems] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [selectedCellIndex, setSelectedCellIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState('');
  const [canRetry, setCanRetry] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const [stagedFile, setStagedFile] = useState(null);
  const [stagedPreviewUrl, setStagedPreviewUrl] = useState('');
  const [selectedSample, setSelectedSample] = useState(SPECIMEN_SAMPLES.single[0]);
  const [wipePhase, setWipePhase] = useState('idle');

  const itemUrlsRef = useRef([]);
  const lastAttemptRef = useRef(null);
  const wipeTimersRef = useRef([]);

  useEffect(() => {
    return () => {
      itemUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      wipeTimersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(getViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!stagedFile) {
      setStagedPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(stagedFile);
    setStagedPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [stagedFile]);

  useEffect(() => {
    if (!loading) {
      setElapsedSeconds(0);
      return;
    }
    const startedAt = Date.now();
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [loading]);

  const checkHealth = useCallback(async () => {
    setHealth({ state: 'checking' });
    try {
      const h = await getHealth();
      setHealth({ state: h.model_loaded ? 'ready' : 'no-model' });
    } catch {
      setHealth({ state: 'down' });
    }
  }, []);

  // Background health warm-up on mount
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
          return;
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

  const navigateTo = useCallback(
    (view) => {
      if (view === activeView) {
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        return;
      }

      const targetHash = view === 'workspace' ? '#skrining' : '#beranda';

      if (reduced) {
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
        setActiveView(view);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      wipeTimersRef.current.forEach((id) => clearTimeout(id));
      wipeTimersRef.current = [];
      setWipePhase('covering');

      const swapTimer = setTimeout(() => {
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
        setActiveView(view);
        window.scrollTo({ top: 0, behavior: 'auto' });
        setWipePhase('revealing');
      }, 210);

      const doneTimer = setTimeout(() => {
        setWipePhase('idle');
      }, 450);

      wipeTimersRef.current = [swapTimer, doneTimer];
    },
    [activeView, reduced]
  );

  const scrollMobileToStage = useCallback(() => {
    if (typeof window === 'undefined' || window.innerWidth >= 1024) return;
    const stageEl = document.getElementById('optical-stage');
    if (!stageEl) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    stageEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }, []);

  const pickDefaultCell = (result) => {
    if (result?.mode !== 'smear' || !result.cells?.length) return null;
    const withCam = result.cells.find((c) => c.gradcam_base64);
    return (withCam || result.cells[0]).index;
  };

  const handleModeChange = useCallback((nextMode) => {
    setMode(nextMode);
    setError('');
    setCanRetry(false);
    setStagedFile(null);
    setStagedPreviewUrl('');
    setActiveId(null);
    setSelectedCellIndex(null);
    setSelectedSample(SPECIMEN_SAMPLES[nextMode][0]);
  }, []);

  const handleLaunchSpecimen = useCallback(
    (targetMode, sampleId) => {
      const list = SPECIMEN_SAMPLES[targetMode] || SPECIMEN_SAMPLES.single;
      const sample = list.find((s) => s.id === sampleId) || list[0];
      setMode(targetMode);
      setSelectedSample(sample);
      setStagedFile(null);
      setStagedPreviewUrl('');
      setActiveId(null);
      setSelectedCellIndex(null);
      setError('');
      setCanRetry(false);
      navigateTo('workspace');
    },
    [navigateTo]
  );

  const handleStageFile = useCallback((candidate) => {
    if (!candidate) return;
    if (!ACCEPT.includes(candidate.type)) {
      setError('Format berkas tidak didukung. Gunakan PNG, JPG, JPEG, atau WEBP.');
      setCanRetry(false);
      return;
    }
    if (candidate.size > MAX_BYTES) {
      setError(
        `Ukuran berkas ${(candidate.size / 1048576).toFixed(1)} MB melebihi batas maksimal 5 MB.`
      );
      setCanRetry(false);
      return;
    }
    setError('');
    setCanRetry(false);
    setActiveId(null);
    setStagedFile(candidate);
  }, []);

  const handleClearStaged = useCallback(() => {
    setStagedFile(null);
    setStagedPreviewUrl('');
    setError('');
    setCanRetry(false);
  }, []);

  const handleSelectSample = useCallback((sample) => {
    setError('');
    setCanRetry(false);
    setStagedFile(null);
    setStagedPreviewUrl('');
    setActiveId(null);
    setSelectedSample(sample);
  }, []);

  const analyze = useCallback(
    async (file, targetMode = 'single') => {
      lastAttemptRef.current = { file, mode: targetMode };
      setLoading(true);
      setError('');
      setCanRetry(false);
      scrollMobileToStage();

      try {
        const result = await predict(file, targetMode);
        setHealth({ state: 'ready' });
        const previewUrl = URL.createObjectURL(file);
        itemUrlsRef.current.push(previewUrl);
        const item = {
          id: crypto.randomUUID(),
          name: file.name,
          previewUrl,
          result,
          time: new Date(),
        };
        setItems((prev) => [item, ...prev]);
        setActiveId(item.id);
        setSelectedCellIndex(pickDefaultCell(result));
        scrollMobileToStage();
      } catch (e) {
        setError(e.message);
        setCanRetry(true);
        if (e?.isNetworkOrTimeout) {
          checkHealth();
        }
      } finally {
        setLoading(false);
      }
    },
    [checkHealth, scrollMobileToStage]
  );

  const runSampleAnalysis = useCallback(
    async (sample, targetMode) => {
      setError('');
      setCanRetry(false);
      setSelectedSample(sample);
      try {
        const res = await fetch(sample.url);
        const blob = await res.blob();
        if (!res.ok || !blob.type.startsWith('image/')) throw new Error('missing');
        const nextFile = new File([blob], sample.filename, { type: blob.type });
        setStagedFile(nextFile);
        analyze(nextFile, targetMode);
      } catch {
        setError(`Berkas sampel tidak ditemukan di public${sample.url}.`);
        setCanRetry(false);
      }
    },
    [analyze]
  );

  const handleAnalyzeActiveStage = useCallback(() => {
    if (stagedFile) {
      analyze(stagedFile, mode);
    } else if (selectedSample) {
      runSampleAnalysis(selectedSample, mode);
    }
  }, [stagedFile, selectedSample, mode, analyze, runSampleAnalysis]);

  const handleRetry = useCallback(() => {
    if (lastAttemptRef.current?.file) {
      analyze(lastAttemptRef.current.file, lastAttemptRef.current.mode);
    } else {
      handleAnalyzeActiveStage();
    }
  }, [analyze, handleAnalyzeActiveStage]);

  const handleSelectItem = useCallback(
    (id) => {
      setActiveId(id);
      const found = items.find((i) => i.id === id);
      if (found?.result?.mode) {
        setMode(found.result.mode);
      }
      setSelectedCellIndex(pickDefaultCell(found?.result));
      scrollMobileToStage();
    },
    [items, scrollMobileToStage]
  );

  const active = items.find((i) => i.id === activeId) || null;
  const stagePreview =
    stagedFile && stagedPreviewUrl
      ? {
          src: stagedPreviewUrl,
          name: stagedFile.name,
          meta: `${stagedFile.size < 1048576 ? `${(stagedFile.size / 1024).toFixed(0)} KB` : `${(stagedFile.size / 1048576).toFixed(2)} MB`} · Berkas lokal`,
          isReference: false,
        }
      : selectedSample
        ? {
            src: selectedSample.url,
            name: selectedSample.label,
            meta: selectedSample.meta,
            isReference: true,
          }
        : null;

  const isWorkspace = activeView === 'workspace';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`flex min-h-screen flex-col ${
          isWorkspace
            ? 'darkroom-surface bg-[#090A0C] text-porcelain lg:h-[100svh] lg:overflow-hidden'
            : 'bg-porcelain text-ink'
        }`}
      >
        <a
          href={isWorkspace ? '#optical-stage' : '#main-content'}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:bg-porcelain focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:uppercase focus:text-ink"
        >
          {isWorkspace ? 'Langsung ke ruang mikroskop' : 'Langsung ke konten utama'}
        </a>

        <Header
          activeView={activeView}
          onNavigate={navigateTo}
          mode={mode}
          onModeChange={handleModeChange}
          health={health}
          onRecheck={checkHealth}
          onOpenGuide={() => setGuideOpen(true)}
          onEnterWorkspace={() => navigateTo('workspace')}
        />

        <AnimatePresence mode="wait" initial={false}>
          {activeView === 'landing' ? (
            <motion.main
              key="landing"
              id="main-content"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{
                opacity: 1,
                y: 0,
                transitionEnd: { transform: 'none' },
              }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 0.28, ease: VIEW_EASE }
              }
              className="flex-1"
            >
              <LandingPage
                onEnterWorkspace={() => navigateTo('workspace')}
                onLaunchSpecimen={handleLaunchSpecimen}
              />
            </motion.main>
          ) : (
            <motion.main
              key="workspace"
              id="main-content"
              initial={reduced ? false : { opacity: 0 }}
              animate={{
                opacity: 1,
                transitionEnd: { transform: 'none' },
              }}
              exit={reduced ? undefined : { opacity: 0 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 0.22, ease: VIEW_EASE }
              }
              className="flex min-h-0 flex-1 flex-col bg-[#090A0C] lg:overflow-hidden"
            >
              <h1 className="sr-only">Laboratorium Skrining Malaria ParaSight</h1>

              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[316px_minmax(0,1fr)]">
                {/* Left Instrument Rail: Specimen Cassette + Session Log */}
                <aside className="lab-scroll order-1 flex flex-col border-b border-white/[0.08] bg-[#0B0C0E] lg:h-full lg:overflow-y-auto lg:border-b-0 lg:border-r">
                  <UploadPanel
                    mode={mode}
                    samples={SPECIMEN_SAMPLES[mode]}
                    selectedSample={selectedSample}
                    stagedFile={stagedFile}
                    stagedPreviewUrl={stagedPreviewUrl}
                    onStageFile={handleStageFile}
                    onClearStaged={handleClearStaged}
                    onSelectSample={handleSelectSample}
                    onAnalyze={handleAnalyzeActiveStage}
                    onRetry={handleRetry}
                    canRetry={canRetry}
                    loading={loading}
                    elapsedSeconds={elapsedSeconds}
                    error={error}
                    sleeping={health.state === 'down'}
                    onWakeServer={checkHealth}
                  />

                  <SessionQueue
                    items={items}
                    activeId={activeId}
                    onSelect={handleSelectItem}
                    className="border-t border-white/[0.08]"
                  />
                </aside>

                {/* Main Darkroom Optical Stage & Grad-CAM Inspector */}
                <section
                  id="optical-stage"
                  aria-label="Ruang mikroskop optik dan inspektor Grad-CAM"
                  aria-live="polite"
                  className="lab-scroll order-2 flex min-w-0 flex-1 scroll-mt-4 flex-col bg-[#07080A] lg:h-full lg:overflow-y-auto"
                >
                  <ResultPanel
                    mode={mode}
                    item={active}
                    stagePreview={stagePreview}
                    loading={loading}
                    elapsedSeconds={elapsedSeconds}
                    selectedCellIndex={selectedCellIndex}
                    onSelectCell={setSelectedCellIndex}
                    onDropFile={handleStageFile}
                  />
                  {active && (
                    <div className="border-t border-white/[0.08]">
                      <GradcamInspector
                        item={active}
                        selectedCellIndex={selectedCellIndex}
                        onSelectCell={setSelectedCellIndex}
                      />
                    </div>
                  )}
                </section>
              </div>

              {/* Quiet 1-Line Disclaimer Strip */}
              <div className="border-t border-white/[0.08] bg-[#0B0C0E] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/40 sm:px-6">
                <span>Prototipe riset SDG-3 · Bukan alat diagnosis klinis</span>
              </div>
            </motion.main>
          )}
        </AnimatePresence>

        <GuideAndDisclaimer
          open={guideOpen}
          showFooter={!isWorkspace}
          onOpen={() => setGuideOpen(true)}
          onClose={() => setGuideOpen(false)}
        />
        <ViewTransitionWipe phase={wipePhase} />
      </div>
    </MotionConfig>
  );
}
