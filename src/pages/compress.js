import '../common/boot.js';
import { $, limits } from '../common/ui.js';
import { createBatchTool } from '../common/image-batch.js';
import { encode, imageWorker } from './image-encoder.js';
import { FORMATS, formatOf, qualityFromPercent } from '../lib/image-size.js';
import { renameExt } from '../lib/format.js';
import { loadPrefs, savePrefs } from '../lib/prefs.js';
import { fitToSize, targetLabel } from '../lib/fit-size.js';

const prefs = loadPrefs();
const quality = $('#quality');
const qualityOut = $('#quality-out');
const qualityHint = $('#quality-hint');
const maxDim = $('#max-dim');
const format = $('#format');
const keepSmaller = $('#keep-smaller');
const target = $('#target');

quality.value = prefs.compressQuality;
maxDim.value = String(prefs.compressMaxDim);
if (![...maxDim.options].some((o) => o.value === maxDim.value)) maxDim.value = '0';
format.value = prefs.compressFormat;
target.value = String(prefs.compressTarget);
if (![...target.options].some((o) => o.value === target.value)) target.value = '0';
const showQ = () => (qualityOut.textContent = Number(target.value) ? 'auto' : `${quality.value}%`);
const syncTarget = () => {
  const on = Number(target.value) > 0;
  quality.disabled = on;
  qualityHint.hidden = !on;
  showQ();
};
syncTarget();
quality.addEventListener('input', showQ);
target.addEventListener('change', syncTarget);
const persist = () =>
  savePrefs({
    compressQuality: Number(quality.value),
    compressMaxDim: Number(maxDim.value),
    compressFormat: format.value,
    compressTarget: Number(target.value)
  });
[quality, maxDim, format, target].forEach((el) => el.addEventListener('change', persist));

const srcFormat = (f) => formatOf(f.type || f.name);

createBatchTool({
  accept: (f) => ['jpeg', 'png', 'webp'].includes(srcFormat(f)),
  paste: true,
  runLabel: 'Compress',
  zipName: 'compressed-images.zip',
  zipper: imageWorker,
  async process(file) {
    const src = srcFormat(file);
    const key = format.value === 'same' ? src : format.value;
    const fmt = FORMATS[key];
    const dim = Number(maxDim.value);
    const goal = Number(target.value);
    if (goal && keepSmaller.checked && key === src && !dim && file.size <= goal) {
      return { blob: file, name: file.name, keptOriginal: true, note: `already under ${targetLabel(goal)}, metadata unchanged` };
    }

    // Encode at a quality and a scale of the first result's size (1 = the chosen maximum size).
    let base = null;
    const encodeAt = async (q, scale) => {
      const longest = base ? Math.max(base.width, base.height) : 0;
      const resize =
        scale < 1 && longest ? { mode: 'max', maxDim: Math.max(1, Math.round(longest * scale)) } : dim ? { mode: 'max', maxDim: dim } : {};
      const r = await encode(file, { mime: fmt.mime, quality: q, resize, maxPixels: limits.maxMegapixels * 1e6 });
      if (r.type !== fmt.mime) throw new Error(`Your browser cannot save ${fmt.label} images.`);
      base ??= r;
      return r;
    };

    if (goal) {
      // PNG has no quality setting, so only the scale can change.
      const fit = await fitToSize(encodeAt, goal, fmt.lossy ? {} : { minQ: 1, maxQ: 1 });
      const r = fit.result;
      const how = [fmt.lossy ? `${Math.round(fit.quality * 100)}% quality` : '', fit.scale < 1 ? 'resized to fit' : ''].filter(Boolean).join(', ');
      return {
        blob: r.blob,
        name: renameExt(file.name, fmt.ext, '-compressed'),
        width: r.width,
        height: r.height,
        note: fit.fits ? `under ${targetLabel(goal)}${how ? ` at ${how}` : ''}` : `could not get under ${targetLabel(goal)}; this is the smallest version`
      };
    }

    const res = await encodeAt(qualityFromPercent(quality.value), 1);
    if (keepSmaller.checked && key === src && !dim && !res.capped && res.blob.size >= file.size) {
      return { blob: file, name: file.name, keptOriginal: true, width: res.srcWidth, height: res.srcHeight, note: 'metadata unchanged' };
    }
    return {
      blob: res.blob,
      name: renameExt(file.name, fmt.ext, '-compressed'),
      width: res.width,
      height: res.height,
      note: res.capped ? 'reduced to fit this device’s memory' : ''
    };
  }
});
