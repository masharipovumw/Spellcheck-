import type { DictionaryData } from '@/types';

let cached: DictionaryData | null = null;
let loadingPromise: Promise<DictionaryData> | null = null;

export async function loadDictionary(): Promise<DictionaryData> {
  if (cached) return cached;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    const base = chrome.runtime.getURL('dictionaries/');
    const [affRes, dicRes] = await Promise.all([
      fetch(base + 'en_US.aff'),
      fetch(base + 'en_US.dic'),
    ]);

    if (!affRes.ok || !dicRes.ok) {
      throw new Error(`Dictionary fetch failed: ${affRes.status} / ${dicRes.status}`);
    }

    const [aff, dic] = await Promise.all([affRes.text(), dicRes.text()]);
    cached = { aff, dic };
    return cached;
  })();

  return loadingPromise;
}
