import nspell from 'nspell';
import { loadDictionary } from './DictionaryLoader';
import { LRUCache } from './LRUCache';
import { rankSuggestions } from '@/utils/levenshtein';

type NSpell = ReturnType<typeof nspell>;

let checker: NSpell | null = null;

const correctCache = new LRUCache<string, boolean>(3000);
const suggestCache = new LRUCache<string, string[]>(1000);

// Custom word list (added by user via "Add to dictionary")
const userWords = new Set<string>();

export async function initChecker(): Promise<void> {
  if (checker) return;
  const dict = await loadDictionary();
  checker = nspell(dict);
}

export function isReady(): boolean {
  return checker !== null;
}

export function isCorrect(word: string): boolean {
  if (!checker) return true; // fail-open before dictionary loads
  if (userWords.has(word.toLowerCase())) return true;

  const cacheKey = word.toLowerCase();
  const cached = correctCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const result = checker.correct(word);
  correctCache.set(cacheKey, result);
  return result;
}

export function suggest(word: string): string[] {
  if (!checker) return [];

  const cacheKey = word.toLowerCase();
  const cached = suggestCache.get(cacheKey);
  if (cached) return cached;

  const raw = checker.suggest(word);
  const ranked = rankSuggestions(word, raw, 5);
  suggestCache.set(cacheKey, ranked);
  return ranked;
}

export function addWord(word: string): void {
  userWords.add(word.toLowerCase());
  correctCache.clear(); // invalidate so re-checks pick up the new word
}

export function removeWord(word: string): void {
  userWords.delete(word.toLowerCase());
  correctCache.clear();
}
