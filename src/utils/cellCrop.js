const imageCache = new Map();

function loadImage(src) {
  if (!src) return Promise.reject(new Error('Missing source'));
  if (imageCache.has(src)) return imageCache.get(src);

  const promise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      imageCache.delete(src);
      reject(err);
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

/**
 * Extract an elliptical cell crop from the original un-annotated smear image,
 * matching backend `_make_elliptical_nih_crop` (bbox in imageWidth x imageHeight,
 * resized to outSize x outSize with a 0.48 elliptical aperture on black).
 */
export async function extractSmearCellCrop(
  previewUrl,
  bbox,
  imageWidth,
  imageHeight,
  outSize = 224
) {
  if (!previewUrl || !Array.isArray(bbox) || bbox.length !== 4) return '';

  const img = await loadImage(previewUrl);
  const natW = img.naturalWidth || imageWidth || 1;
  const natH = img.naturalHeight || imageHeight || 1;
  const refW = Math.max(1, Number(imageWidth) || natW);
  const refH = Math.max(1, Number(imageHeight) || natH);

  const [x1, y1, x2, y2] = bbox;
  const sx = Math.max(0, (x1 / refW) * natW);
  const sy = Math.max(0, (y1 / refH) * natH);
  const sw = Math.max(1, Math.min(natW - sx, ((x2 - x1) / refW) * natW));
  const sh = Math.max(1, Math.min(natH - sy, ((y2 - y1) / refH) * natH));

  const canvas = document.createElement('canvas');
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, outSize, outSize);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(outSize / 2, outSize / 2, outSize * 0.48, outSize * 0.48, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outSize, outSize);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
