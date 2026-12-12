/**
 * Showroom art: one abstract geometric composition per tool, drawn as inline
 * SVG at build time (render.js). Shapes use classes, not colours, so the
 * palette comes from CSS custom properties and follows light and dark mode.
 *
 * Every composition sits on a 240 x 180 grid and is drawn so it can be
 * scaled to fit (preserveAspectRatio "meet") into tall tiles,
 * wide banners or a thin strip on phones; the ground rectangle reaches
 * far past the grid so the colour field always fills the frame. Shapes with a "mv-*" class move a
 * little when the tile is hovered, acting out what the tool does.
 */

const f = (cls) => `class="${cls}"`;

/** Ground colour per composition (the colour field the shapes sit on). */
export const GROUNDS = {
  home: 'red',
  'merge-pdf': 'sky',
  'split-pdf': 'cream',
  'organize-pdf': 'red',
  'redact-pdf': 'ink',
  'compress-image': 'sky',
  'resize-image': 'cream',
  'heic-to-jpg': 'red',
  'remove-photo-metadata': 'cream',
  'how-do-i-know': 'sky',
  '404': 'cream'
};

const SHAPES = {
  // A poster: a black sun rising behind a cream page, a sky half-disc and a bar.
  home: `
    <circle ${f('s-ink')} cx="168" cy="70" r="62"/>
    <rect ${f('s-cream mv-up')} x="48" y="46" width="70" height="96"/>
    <path ${f('s-sky')} d="M118 142a42 42 0 0 1 84 0z"/>
    <rect ${f('s-ink')} x="30" y="152" width="180" height="6"/>
    <circle ${f('s-red-on')} cx="83" cy="80" r="9"/>`,
  // Two half-discs that close into one circle.
  'merge-pdf': `
    <path ${f('s-red mv-right')} d="M112 40a50 50 0 0 0 0 100z"/>
    <path ${f('s-ink mv-left')} d="M128 40a50 50 0 0 1 0 100z"/>
    <rect ${f('s-cream')} x="40" y="150" width="160" height="8"/>`,
  // A black block cut in two, the right half sliding away.
  'split-pdf': `
    <rect ${f('s-ink')} x="58" y="40" width="56" height="100"/>
    <rect ${f('s-ink mv-split')} x="122" y="52" width="56" height="100"/>
    <circle ${f('s-red')} cx="114" cy="34" r="12"/>
    <rect ${f('s-sky')} x="40" y="160" width="76" height="6"/>`,
  // Three pages in a row; one turned on its side.
  'organize-pdf': `
    <rect ${f('s-cream')} x="40" y="56" width="44" height="64"/>
    <rect ${f('s-cream mv-turn')} x="98" y="66" width="44" height="64" style="transform-origin:120px 98px"/>
    <rect ${f('s-cream')} x="156" y="56" width="44" height="64"/>
    <circle ${f('s-ink')} cx="62" cy="140" r="5"/>
    <circle ${f('s-ink')} cx="120" cy="150" r="5"/>
    <circle ${f('s-ink')} cx="178" cy="140" r="5"/>`,
  // A page whose lines are blacked out by heavy bars.
  'redact-pdf': `
    <rect ${f('s-cream')} x="72" y="24" width="96" height="132"/>
    <rect ${f('s-sky')} x="86" y="44" width="68" height="5"/>
    <rect ${f('s-ink-on mv-grow')} x="86" y="60" width="44" height="14" style="transform-origin:86px 67px"/>
    <rect ${f('s-sky')} x="86" y="86" width="56" height="5"/>
    <rect ${f('s-ink-on')} x="86" y="100" width="68" height="14"/>
    <rect ${f('s-sky')} x="86" y="126" width="40" height="5"/>
    <circle ${f('s-red')} cx="168" cy="24" r="16"/>`,
  // A red sun squeezed flat between two bars.
  'compress-image': `
    <rect ${f('s-ink mv-down')} x="44" y="32" width="152" height="10"/>
    <ellipse ${f('s-red mv-squash')} cx="120" cy="90" rx="62" ry="38" style="transform-origin:120px 90px"/>
    <rect ${f('s-ink mv-up')} x="44" y="138" width="152" height="10"/>
    <circle ${f('s-cream')} cx="196" cy="160" r="8"/>`,
  // Squares of three sizes from one corner.
  'resize-image': `
    <rect ${f('s-sky')} x="52" y="28" width="124" height="124"/>
    <rect ${f('s-red mv-scale')} x="52" y="80" width="72" height="72" style="transform-origin:52px 152px"/>
    <rect ${f('s-ink')} x="52" y="120" width="32" height="32"/>
    <rect ${f('s-ink')} x="186" y="28" width="6" height="124"/>`,
  // A circle turning into a square.
  'heic-to-jpg': `
    <circle ${f('s-cream')} cx="86" cy="90" r="44"/>
    <rect ${f('s-ink mv-left')} x="120" y="46" width="88" height="88"/>
    <rect ${f('s-sky')} x="32" y="150" width="54" height="6"/>`,
  // A photo (sun over horizon) losing its location pin.
  'remove-photo-metadata': `
    <rect ${f('s-sky')} x="40" y="40" width="112" height="100"/>
    <circle ${f('s-red')} cx="96" cy="96" r="30"/>
    <rect ${f('s-ink')} x="40" y="118" width="112" height="22"/>
    <g ${f('mv-away')}>
      <path ${f('s-ink')} d="M188 36a18 18 0 0 1 18 18c0 14-18 34-18 34s-18-20-18-34a18 18 0 0 1 18-18z"/>
      <circle ${f('s-cream')} cx="188" cy="54" r="6"/>
    </g>
    <rect ${f('s-red')} x="160" y="64" width="58" height="7" transform="rotate(-35 189 67)"/>`,
  // A keyhole: the lock on the door.
  'how-do-i-know': `
    <rect ${f('s-cream')} x="70" y="28" width="100" height="124"/>
    <circle ${f('s-ink')} cx="120" cy="76" r="20"/>
    <path ${f('s-ink')} d="M110 86h20l8 44h-36z"/>
    <circle ${f('s-red')} cx="186" cy="40" r="14"/>`,
  // A circle with a missing quarter: the page that is not there.
  '404': `
    <path ${f('s-red')} d="M120 40a50 50 0 1 0 50 50h-50z"/>
    <rect ${f('s-sky')} x="132" y="32" width="46" height="46"/>`
};

/**
 * Inline SVG for a page's composition.
 * @param {string} id page id (tool slug, 'home', 'how-do-i-know', '404')
 * @param {string} [cls] extra class names for the <svg>
 */
export function art(id, cls = '') {
  const shapes = SHAPES[id] ?? SHAPES['404'];
  const ground = GROUNDS[id] ?? 'cream';
  return `<svg class="art art-${ground}${cls ? ` ${cls}` : ''}" viewBox="0 0 240 180" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><rect class="g-${ground}" x="-720" y="-540" width="1680" height="1260"/>${shapes.replace(/\s*\n\s*/g, '')}</svg>`;
}
