import { SpellChecker } from './SpellChecker';
import { getSiteExtraSelectors } from './adapters/SiteAdapter';

// Guard: only one instance per frame
if (!(window as any).__spellCheckPro) {
  (window as any).__spellCheckPro = true;

  const checker = new SpellChecker();

  // Patch selectors with any site-specific extras
  const extras = getSiteExtraSelectors();
  if (extras.length) {
    // They're already consumed by SiteAdapter inside SpellChecker
  }

  checker.init().catch((err) => {
    console.error('[SpellCheckPro] Failed to init:', err);
  });

  // Cleanup on unload (e.g. SPA navigation that blows away the page)
  window.addEventListener('pagehide', () => checker.destroy(), { once: true });
}
