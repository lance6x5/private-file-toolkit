/**
 * "Fit under a size": find the best quality (and, if needed, a smaller
 * scale) that brings an encoded image under a byte limit, such as the
 * 200 KB cap on many upload forms. Pure logic; the caller supplies the
 * encoder, so this works with canvas in the browser and fakes in tests.
 */

/** Size targets offered in the Compress tool (bytes). 0 = no target. */
export const SIZE_TARGETS = [0, 100 * 1024, 200 * 1024, 500 * 1024, 1024 * 1024, 2 * 1024 * 1024];

/**
 * @template T
 * @param {(quality: number, scale: number) => Promise<T & {blob: {size: number}}>} encodeAt
 * @param {number} targetBytes
 * @param {{minQ?: number, maxQ?: number, steps?: number, scales?: number[]}} [opts]
 * @returns {Promise<{result: T & {blob: {size: number}}, quality: number, scale: number, fits: boolean, tries: number}>}
 */
export async function fitToSize(encodeAt, targetBytes, { minQ = 0.3, maxQ = 0.92, steps = 6, scales = [1, 0.8, 0.64, 0.5, 0.36, 0.25] } = {}) {
  if (!(targetBytes > 0)) throw new Error('Choose a size to aim for.');
  let tries = 0;
  let smallest = null;
  const run = async (q, s) => {
    tries++;
    const r = await encodeAt(q, s);
    const pick = { result: r, quality: q, scale: s, fits: r.blob.size <= targetBytes };
    if (!smallest || r.blob.size < smallest.result.blob.size) smallest = pick;
    return pick;
  };
  for (const scale of scales) {
    const top = await run(maxQ, scale);
    if (top.fits) return { ...top, tries };
    const bottom = await run(minQ, scale);
    if (!bottom.fits) continue; // even the lowest quality is too big: try a smaller scale
    // Binary search for the highest quality that still fits.
    let best = bottom;
    let lo = minQ;
    let hi = maxQ;
    for (let i = 0; i < steps; i++) {
      const mid = Math.round(((lo + hi) / 2) * 100) / 100;
      if (mid <= lo || mid >= hi) break;
      const t = await run(mid, scale);
      if (t.fits) {
        best = t;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return { ...best, tries };
  }
  return { ...smallest, fits: false, tries };
}

/** Label for a size target, e.g. 204800 -> "200 KB". */
export function targetLabel(bytes) {
  if (!bytes) return 'No size limit';
  return bytes >= 1024 * 1024 ? `${bytes / (1024 * 1024)} MB` : `${bytes / 1024} KB`;
}
