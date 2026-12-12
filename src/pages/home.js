/** Home and 404 pages: shared header/footer behaviour, plus recently used tools on home. */
import '../common/boot.js';
import { $, h } from '../common/ui.js';
import { loadRecent, clearRecent } from '../lib/prefs.js';
import { TOOLS, pagePath, toolBySlug } from '../site/pages.js';
import { art } from '../site/art.js';

const section = $('#recent');
if (section) {
  const list = $('#recent-list');
  const render = () => {
    const recent = loadRecent(undefined, TOOLS.map((t) => t.slug));
    list.replaceChildren(
      ...recent.map((slug) => {
        const t = toolBySlug(slug);
        const a = h('a', { href: pagePath(slug) }, t.nav);
        a.insertAdjacentHTML('afterbegin', art(slug));
        return h('li', {}, a);
      })
    );
    section.hidden = !recent.length;
  };
  render();
  $('#recent-clear').addEventListener('click', () => {
    clearRecent();
    render();
    $('#pdf-tools')?.closest('section')?.querySelector('a')?.focus();
  });
}
