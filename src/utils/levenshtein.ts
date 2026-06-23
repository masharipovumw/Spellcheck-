/** Standard DP Levenshtein edit distance */
export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const prev = Array.from({ length: n + 1 }, (_, j) => j);
  const curr = new Array<number>(n + 1);

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      curr[j] = a[i - 1] === b[j - 1]
        ? prev[j - 1]
        : 1 + Math.min(prev[j], curr[j - 1], prev[j - 1]);
    }
    prev.splice(0, n + 1, ...curr);
  }
  return prev[n];
}

/** Re-rank nspell suggestions by edit distance, return top N */
export function rankSuggestions(word: string, suggestions: string[], topN = 5): string[] {
  const lc = word.toLowerCase();
  return suggestions
    .map((s) => ({ s, d: levenshtein(lc, s.toLowerCase()) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, topN)
    .map((x) => x.s);
}
