/** Regex matching words (letters + apostrophes), minimum 2 chars */
const WORD_RE = /[a-zA-Z][a-zA-Z''\-]*[a-zA-Z]|[a-zA-Z]/g;

export interface WordBoundary {
  word: string;
  start: number;
  end: number;
}

export function extractWords(text: string): WordBoundary[] {
  const results: WordBoundary[] = [];
  let m: RegExpExecArray | null;
  WORD_RE.lastIndex = 0;
  while ((m = WORD_RE.exec(text)) !== null) {
    // Skip words that are all-caps abbreviations (NASA, HTML…)
    if (m[0].length > 1 && m[0] === m[0].toUpperCase()) continue;
    results.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  }
  return results;
}

/** Copy key computed CSS properties from source to target element */
export function syncMirrorStyles(
  source: HTMLTextAreaElement | HTMLInputElement,
  target: HTMLElement,
): void {
  const cs = window.getComputedStyle(source);
  const props = [
    'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontVariant',
    'letterSpacing', 'lineHeight', 'textTransform', 'textIndent',
    'wordBreak', 'overflowWrap', 'whiteSpace',
    'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
    'boxSizing', 'tabSize',
  ] as const;

  for (const p of props) {
    (target.style as any)[p] = cs[p] as string;
  }
}

/** Absolute viewport rect of an element, accounting for scroll */
export function getAbsoluteRect(el: Element): DOMRect {
  const r = el.getBoundingClientRect();
  return new DOMRect(r.left + window.scrollX, r.top + window.scrollY, r.width, r.height);
}

/** Get DOMRects for a text node substring */
export function getTextNodeRects(node: Text, start: number, end: number): DOMRect[] {
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  return Array.from(range.getClientRects());
}

/** Find word boundaries around caret offset in a text string */
export function wordAtOffset(text: string, offset: number): WordBoundary | null {
  let s = offset, e = offset;
  while (s > 0 && /[a-zA-Z'\-]/.test(text[s - 1])) s--;
  while (e < text.length && /[a-zA-Z'\-]/.test(text[e])) e++;
  if (s === e) return null;
  const word = text.slice(s, e);
  if (word.length < 2) return null;
  return { word, start: s, end: e };
}

/** Replace text in a textarea/input between start and end indices */
export function replaceInInput(
  el: HTMLInputElement | HTMLTextAreaElement,
  start: number,
  end: number,
  replacement: string,
): void {
  el.focus();
  el.setSelectionRange(start, end);
  
  // Use execCommand for better framework compatibility (triggers React/Vue events)
  const success = document.execCommand('insertText', false, replacement);
  
  if (!success) {
    // Fallback if execCommand fails
    const val = el.value;
    const newValue = val.slice(0, start) + replacement + val.slice(end);
    
    // Bypass React's value setter hijacking
    const prototype = Object.getPrototypeOf(el);
    const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
    
    if (setter) setter.call(el, newValue);
    else el.value = newValue;
    
    el.selectionStart = el.selectionEnd = start + replacement.length;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

/** Replace a text node substring in a contenteditable */
export function replaceInTextNode(
  node: Text,
  start: number,
  end: number,
  replacement: string,
): void {
  const sel = window.getSelection();
  
  if (sel) {
    const r = document.createRange();
    r.setStart(node, start);
    r.setEnd(node, end);
    sel.removeAllRanges();
    sel.addRange(r);
    
    // Use execCommand to preserve undo stack and trigger framework events
    if (document.execCommand('insertText', false, replacement)) {
      return;
    }
  }

  // Fallback
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  range.deleteContents();
  const textNode = document.createTextNode(replacement);
  range.insertNode(textNode);

  if (sel) {
    const r = document.createRange();
    r.setStartAfter(textNode);
    r.collapse(true);
    sel.removeAllRanges();
    sel.addRange(r);
  }
  
  node.parentElement?.dispatchEvent(new Event('input', { bubbles: true }));
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
