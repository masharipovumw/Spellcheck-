import { initChecker, isCorrect, suggest, addWord } from '@/dictionary/HunspellChecker';
import { extractWords } from '@/utils/domUtils';
import { debounce } from '@/utils/debounce';
import { PopupManager } from '@/utils/shadowHost';
import { TextareaAdapter } from './adapters/TextareaAdapter';
import { ContentEditableAdapter } from './adapters/ContentEditableAdapter';
import { shouldCheckElement } from './adapters/SiteAdapter';
import type { SpellError } from '@/types';

// Generic selectors for text inputs
const INPUT_SELECTORS = [
  'textarea',
  'input[type="text"]',
  'input[type="search"]',
  'input[type="email"]',
  'input:not([type])',
  '[contenteditable="true"]',
  '[contenteditable=""]',
].join(',');

type AdapterEntry =
  | { kind: 'textarea'; adapter: TextareaAdapter; el: HTMLTextAreaElement | HTMLInputElement }
  | { kind: 'content'; adapter: ContentEditableAdapter; el: HTMLElement };

interface PendingReplace {
  error: SpellError;
  node: Text | null;
  entry: AdapterEntry;
}

export class SpellChecker {
  private entries = new Map<HTMLElement, AdapterEntry>();
  private popup = new PopupManager();
  private ready = false;
  private mutObs!: MutationObserver;
  private pending: PendingReplace | null = null;

  async init(): Promise<void> {
    await initChecker();
    this.ready = true;

    this.observeDOM();
    this.scanAndAttach(document.body);
  }

  private observeDOM(): void {
    this.mutObs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node instanceof HTMLElement) this.scanAndAttach(node);
        }
        for (const node of m.removedNodes) {
          if (node instanceof HTMLElement) this.detachSubtree(node);
        }
      }
    });
    this.mutObs.observe(document.body, { childList: true, subtree: true });
  }

  private scanAndAttach(root: HTMLElement): void {
    const candidates: HTMLElement[] = [];
    if (root.matches(INPUT_SELECTORS)) candidates.push(root);
    root.querySelectorAll<HTMLElement>(INPUT_SELECTORS).forEach((el) => candidates.push(el));

    for (const el of candidates) {
      if (this.entries.has(el) || !shouldCheckElement(el)) continue;
      this.attach(el);
    }
  }

  private attach(el: HTMLElement): void {
    const tag = el.tagName.toLowerCase();
    const isInput = tag === 'input' || tag === 'textarea';

    if (isInput) {
      const typed = el as HTMLTextAreaElement | HTMLInputElement;
      const entry: AdapterEntry = {
        kind: 'textarea',
        el: typed,
        adapter: new TextareaAdapter(typed, (err, rect) => {
          this.showPopup(err, rect, null, entry);
        }),
      };
      const check = debounce(() => this.checkInput(entry), 320);
      typed.addEventListener('input', check);
      typed.addEventListener('focus', check);

      this.entries.set(el, entry);
    } else {
      const entry: AdapterEntry = {
        kind: 'content',
        el,
        adapter: new ContentEditableAdapter(el, (err, node, rect) => {
          this.showPopup(err, rect, node, entry);
        }),
      };
      const check = debounce(() => this.checkContentEditable(entry), 350);
      el.addEventListener('input', check);
      el.addEventListener('focus', check);

      this.entries.set(el, entry);
    }
  }

  private checkInput(entry: Extract<AdapterEntry, { kind: 'textarea' }>): void {
    if (!this.ready) return;
    const text = entry.el.value;
    entry.adapter.update(text, this.findErrors(text));
  }

  private checkContentEditable(entry: Extract<AdapterEntry, { kind: 'content' }>): void {
    if (!this.ready) return;
    // Concatenate all text nodes for a flat text view
    const text = entry.el.innerText ?? entry.el.textContent ?? '';
    entry.adapter.update(text, this.findErrors(text));
  }

  private findErrors(text: string): SpellError[] {
    return extractWords(text)
      .filter(({ word }) => !isCorrect(word))
      .map(({ word, start, end }) => ({ word, start, end, suggestions: suggest(word) }));
  }

  private showPopup(
    err: SpellError,
    rect: DOMRect,
    node: Text | null,
    entry: AdapterEntry,
  ): void {
    this.pending = { error: err, node, entry };

    this.popup.show({
      error: err,
      anchorRect: rect,
      onSelect: (replacement) => this.applyReplacement(replacement),
      onAddToDictionary: () => {
        addWord(err.word);
        this.recheckEntry(entry);
      },
    });
  }

  private applyReplacement(replacement: string): void {
    const p = this.pending;
    if (!p) return;
    this.pending = null;

    if (p.entry.kind === 'textarea') {
      // Re-focus the input before replacing so execCommand works
      p.entry.el.focus();
      (p.entry.adapter as TextareaAdapter).replaceWord(p.error, replacement);
      setTimeout(() => this.checkInput(p.entry as Extract<AdapterEntry, { kind: 'textarea' }>), 0);
    } else if (p.entry.kind === 'content' && p.node) {
      // Re-focus the contenteditable before replacing
      p.entry.el.focus();
      (p.entry.adapter as ContentEditableAdapter).replaceWord(p.error, p.node, replacement);
      setTimeout(() => this.checkContentEditable(p.entry as Extract<AdapterEntry, { kind: 'content' }>), 0);
    }
  }

  private recheckEntry(entry: AdapterEntry): void {
    if (entry.kind === 'textarea') this.checkInput(entry);
    else this.checkContentEditable(entry);
  }

  private detachSubtree(root: HTMLElement): void {
    for (const [el, entry] of this.entries) {
      if (root === el || root.contains(el)) {
        entry.adapter.destroy();
        this.entries.delete(el);
      }
    }
  }

  destroy(): void {
    this.mutObs?.disconnect();
    this.popup.dismiss();
    for (const entry of this.entries.values()) entry.adapter.destroy();
    this.entries.clear();
  }
}
