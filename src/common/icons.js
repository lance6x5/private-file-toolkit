/**
 * Interface icons: inline SVG on a 24 px grid, 2 px square-capped strokes,
 * drawn with currentColor so they follow the button they sit in.
 */
const PATHS = {
  up: 'M12 19V5m-6 6 6-6 6 6',
  down: 'M12 5v14m-6-6 6 6 6-6',
  left: 'M19 12H5m6-6-6 6 6 6',
  right: 'M5 12h14m-6-6 6 6-6 6',
  close: 'M6 6l12 12M18 6 6 18',
  grip: 'M5 8h14M5 12h14M5 16h14',
  'rotate-left': 'M4 4v6h6M4.9 10A8 8 0 1 1 6 16.5',
  'rotate-right': 'M20 4v6h-6M19.1 10A8 8 0 1 0 18 16.5',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  restore: 'M4 4v6h6M4.9 10A8 8 0 1 1 6 16.5M12 8v4l3 2',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  stop: 'M7 7h10v10H7z'
};

/**
 * Build an icon element.
 * @param {keyof typeof PATHS} name
 * @param {number} [size]
 */
export function icon(name, size = 20) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', PATHS[name]);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('stroke-linecap', 'square');
  path.setAttribute('stroke-linejoin', 'miter');
  svg.append(path);
  return svg;
}
