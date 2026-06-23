import type { ElementAdapter, SpellError } from '@/types';
import { getTextNodeRects, replaceInTextNode } from '@/utils/domUtils';

interface ErrorMark {
  error: SpellError;
  node: Text;
  rects: DOMRect[];
  overlays: HTMLElement[];
}

/** Wavy red underline CSS injected once into the page */
const OVERLAY_BASE_CSS = `
  position:fixed;
  pointer-events:none;
  z-index:2147483646;
  height:2px;
  overflow:visible;
`;

const WAVY_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='3'%3E%3Cpath d='M0 2.5 Q1.5 0 3 2.5 Q4.5 5 6 2.5' stroke='%23e53935' stroke-width='1.3' fill='none'/%3E%3C/svg%3E";

export class ContentEditableAdapter implements ElementAdapter {
  private marks: ErrorMark[] = [];
  private overlays: HTMLElement[] = [];
  private resizeObserver: ResizeObserver;
  private scrollParents: Element[] = [];
  private pendingRedo = false;

  constructor(
    private readonly el: HTMLElement,
    private readonly onWordClick: (err: SpellError, node: Text, rect: DOMRect) => void,
  ) {
    this.resizeObserver = new ResizeObserver(this.rebuildOverlays);
    this.resizeObserver.observe(this.el);

    this.scrollParents = this.findScrollParents();
    for (const p of this.scrollParents) {
      p.addEventListener('scroll', this.rebuildOverlays, { passive: true });
    }

    window.addEventListener('scroll', this.rebuildOverlays, { passive: true });
    window.addEventListener('resize', this.rebuildOverlays, { passive: true });

    this.el.addEventListener('click', this.handleClick);
  }

  private findScrollParents(): Element[] {
    const parents: Element[] = [];
    let node: Element | null = this.el.parentElement;
    while (node && node !== document.documentElement) {
      const cs = window.getComputedStyle(node);
      if (/auto|scroll/.test(cs.overflow + cs.overflowY)) parents.push(node);
      node = node.parentElement;
    }
    return parents;
  }

  update(_text: string, errors: SpellError[]): void {
    this.clearOverlays();
    this.marks = [];

    // Walk text nodes to map SpellError offsets to actual DOM nodes
    const mapping = this.buildTextNodeMap();
    for (const err of errors) {
      const hit = mapping.find(
        (m) => m.globalStart <= err.start && m.globalEnd >= err.end,
      );
      if (!hit) continue;

      const localStart = err.start - hit.globalStart;
      const localEnd = err.end - hit.globalStart;
      const rects = getTextNodeRects(hit.node, localStart, localEnd);
      if (!rects.length) continue;

      const overlays = this.createUnderlines(rects);
      this.marks.push({ error: err, node: hit.node, rects, overlays });
      this.overlays.push(...overlays);
    }
  }

  private buildTextNodeMap(): Array<{ node: Text; globalStart: number; globalEnd: number }> {
    const result: Array<{ node: Text; globalStart: number; globalEnd: number }> = [];
    let offset = 0;
    const walker = document.createTreeWalker(this.el, NodeFilter.SHOW_TEXT);
    let node: Text | null;
    while ((node = walker.nextNode() as Text)) {
      const len = (node.textContent ?? '').length;
      result.push({ node, globalStart: offset, globalEnd: offset + len });
      offset += len;
    }
    return result;
  }

  private createUnderlines(rects: DOMRect[]): HTMLElement[] {
    return rects.map((r) => {
      const el = document.createElement('div');
      el.setAttribute('data-spell-underline', '');
      el.style.cssText = OVERLAY_BASE_CSS;
      el.style.top = `${r.bottom - 2}px`;
      el.style.left = `${r.left}px`;
      el.style.width = `${r.width}px`;
      el.style.backgroundImage = `url("${WAVY_DATA_URI}")`;
      el.style.backgroundRepeat = 'repeat-x';
      el.style.backgroundPosition = '0 bottom';
      document.documentElement.appendChild(el);
      return el;
    });
  }

  private rebuildOverlays = (): void => {
    if (this.pendingRedo) return;
    this.pendingRedo = true;
    requestAnimationFrame(() => {
      this.pendingRedo = false;
      // Rebuild rects for each mark and reposition overlays
      for (const mark of this.marks) {
        const freshRects = getTextNodeRects(
          mark.node,
          // re-derive from stored error positions relative to node start
          0,
          mark.node.textContent?.length ?? 0,
        );
        // Simpler: just remove and re-create
        for (const ov of mark.overlays) ov.remove();
        mark.rects = freshRects;
        mark.overlays = this.createUnderlines(freshRects);
      }
    });
  };

  private clearOverlays(): void {
    for (const ov of this.overlays) ov.remove();
    this.overlays = [];
    this.marks = [];
  }

  getClickedError(e: MouseEvent): { error: SpellError; rect: DOMRect } | null {
    const x = e.clientX, y = e.clientY;
    for (const mark of this.marks) {
      for (const r of mark.rects) {
        // Expand hitbox slightly for easier clicking
        if (x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 8 && y <= r.bottom + 4) {
          return { error: mark.error, rect: r };
        }
      }
    }
    return null;
  }

  handleClick = (e: MouseEvent): void => {
    const hit = this.getClickedError(e);
    if (!hit) return;
    const mark = this.marks.find((m) => m.error === hit.error);
    if (mark) this.onWordClick(hit.error, mark.node, hit.rect);
  };

  replaceWord(err: SpellError, node: Text, replacement: string): void {
    // Recalculate local offsets
    let globalOffset = 0;
    const walker = document.createTreeWalker(this.el, NodeFilter.SHOW_TEXT);
    let n: Text | null;
    while ((n = walker.nextNode() as Text)) {
      if (n === node) break;
      globalOffset += (n.textContent ?? '').length;
    }
    const localStart = err.start - globalOffset;
    const localEnd = err.end - globalOffset;
    replaceInTextNode(node, localStart, localEnd, replacement);
  }

  destroy(): void {
    this.clearOverlays();
    this.resizeObserver.disconnect();
    for (const p of this.scrollParents) {
      p.removeEventListener('scroll', this.rebuildOverlays);
    }
    window.removeEventListener('scroll', this.rebuildOverlays);
    window.removeEventListener('resize', this.rebuildOverlays);
    this.el.removeEventListener('click', this.handleClick);
  }
}
