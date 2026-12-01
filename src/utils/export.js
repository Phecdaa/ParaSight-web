import { toDataUrl } from '../services/api.js';

function save(href, filename) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const base = (name) => name.replace(/\.[^.]+$/, '');

export function downloadGradcam(item, cell = null) {
  if (cell?.gradcam_base64) {
    save(toDataUrl(cell.gradcam_base64), `${base(item.name)}_sel_${cell.index}_gradcam.png`);
    return;
  }
  if (item?.result?.gradcam_base64) {
    save(toDataUrl(item.result.gradcam_base64), `${base(item.name)}_gradcam.png`);
  }
}

export function downloadAnnotatedSmear(item) {
  if (!item?.result?.annotated_image_base64) return;
  save(
    toDataUrl(item.result.annotated_image_base64, 'image/jpeg'),
    `${base(item.name)}_annotated_smear.jpg`
  );
}

export function exportJson(item) {
  if (!item?.result) return;
  let payload;
  if (item.result.mode === 'smear') {
    const { annotated_image_base64, cells = [], ...rest } = item.result;
    const cleanCells = cells.map(({ gradcam_base64, ...c }) => ({
      ...c,
      has_gradcam: Boolean(gradcam_base64),
    }));
    payload = {
      file: item.name,
      analyzed_at: item.time.toISOString(),
      ...rest,
      cells: cleanCells,
      images_omitted: true,
    };
  } else {
    const { gradcam_base64, ...rest } = item.result;
    payload = {
      file: item.name,
      analyzed_at: item.time.toISOString(),
      ...rest,
      gradcam_included: false,
    };
  }

  const url = URL.createObjectURL(
    new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  );
  save(url, `${base(item.name)}_result.json`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
