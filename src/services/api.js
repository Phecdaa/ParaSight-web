const BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  'https://parasight-api-13sk.ethiodeploy.app'
).replace(/\/$/, '');

const HEALTH_TIMEOUT_MS = 12000;
const PREDICT_TIMEOUT_MS = 90000;

export class ApiError extends Error {
  constructor(message, { status = null, code = null, isNetworkOrTimeout = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.isNetworkOrTimeout = isNetworkOrTimeout;
  }
}

export async function getHealth() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);

  try {
    const r = await fetch(`${BASE}/health`, { signal: controller.signal });
    if (!r.ok) {
      throw new ApiError(`HTTP ${r.status}`, { status: r.status });
    }
    return await r.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const isTimeout = err?.name === 'AbortError';
    throw new ApiError(
      isTimeout ? 'Pemeriksaan status server melebihi batas waktu.' : 'Server belum merespons.',
      { isNetworkOrTimeout: true }
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function predict(file, mode = 'single') {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('mode', mode);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PREDICT_TIMEOUT_MS);

  let r;
  try {
    r = await fetch(`${BASE}/predict`, {
      method: 'POST',
      body: fd,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    const isTimeout = err?.name === 'AbortError';
    throw new ApiError(
      isTimeout
        ? 'Permintaan analisis melebihi batas waktu (90 detik). Server cloud mungkin masih memuat model — silakan coba analisis lagi.'
        : `Tidak dapat terhubung ke server backend (${BASE}). Jika server baru bangun dari mode tidur (±30–60 detik), tunggu sebentar lalu coba lagi.`,
      { isNetworkOrTimeout: true }
    );
  } finally {
    clearTimeout(timer);
  }

  if (!r.ok) {
    let code = null;
    let detail = '';
    try {
      const j = await r.json();
      code = j?.error?.code || null;
      detail =
        j?.error?.message ||
        (typeof j?.detail === 'string' ? j.detail : JSON.stringify(j?.detail ?? j));
    } catch {
      // Ignore JSON parse errors on non-JSON HTTP error bodies
    }

    const kind =
      r.status === 503
        ? 'Model sedang dimuat di server'
        : r.status >= 500
          ? 'Terjadi kesalahan pada server'
          : 'Permintaan tidak dapat diproses';

    throw new ApiError(`${kind} (${r.status})${detail ? `: ${detail}` : '.'}`, {
      status: r.status,
      code,
      isNetworkOrTimeout: r.status === 503 || r.status === 502 || r.status === 504,
    });
  }

  return r.json();
}

export const toDataUrl = (b64, mime = 'image/png') =>
  !b64 ? '' : b64.startsWith('data:') ? b64 : `data:${mime};base64,${b64}`;
