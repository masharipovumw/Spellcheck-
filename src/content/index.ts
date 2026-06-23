import { SpellChecker } from './SpellChecker';
import { getSiteExtraSelectors } from './adapters/SiteAdapter';
if (!(window as any).__spellCheckPro) {
  (window as any).__spellCheckPro = true;
  const checker = new SpellChecker();
  const extras = getSiteExtraSelectors();
  if (extras.length) {
  }
  checker.init().catch((err) => {
    console.error('[SpellCheckPro] Failed to init:', err);
  });
  window.addEventListener('pagehide', () => checker.destroy(), { once: true });
}
