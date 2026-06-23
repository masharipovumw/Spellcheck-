import type { ElementAdapter, SpellError } from '@/types';
import { syncMirrorStyles, escapeHtml, replaceInInput } from '@/utils/domUtils';

/** CSS for misspelled spans inside the mirror div */
const MIRROR_STYLE = `
  position:absolute;top:0;left:0;width:100%;height:100%;
  pointer-events:none;overflow:hidden;
  white-space:pre-wrap;word-break:break-word;word-wrap:break-word;
  background:transparent;border-color:transparent;
  color:transparent;
`;

const SPAN_STYLE = `
  color:transparent;
  text-decoration-line:underline;
  text-decoration-style:wavy;
  text-decoration-color:#e53935;
  text-decoration-skip-ink:none;
`;

export class TextareaAdapter implements ElementAdapter {
  private mirror: HTMLDivElement;
  private host: HTMLDivElement;
  private errors: SpellError[] = [];
  private resizeObserver: ResizeObserver;

  constructor(
    private readonly el: HTMLTextAreaElement | HTMLInputElement,
    private readonly onWordClick: (err: SpellError, rect: DOMRect) => void,
  ) {
    this.host = this.createHost();
    this.mirror = this.createMirror();
    this.host.appendChild(this.mirror);
    document.documentElement.appendChild(this.host);

    this.el.addEventListener('click', this.handleClick);
    this.el.addEventListener('scroll', this.syncScroll);
    this.el.addEventListener('focus', this.syncPos);

    this.resizeObserver = new ResizeObserver(this.syncPos);
    this.resizeObserver.observe(this.el);

    window.addEventListener('scroll', this.syncPos, { passive: true });
    window.addEventListener('resize', this.syncPos, { passive: true });

    this.syncPos();
  }

  private createHost(): HTMLDivElement {
    const host = document.createElement('div');
    host.setAttribute('data-spell-overlay', '');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = `
      position:fixed;z-index:2147483646;
      pointer-events:none;overflow:hidden;
    `;
    return host;
  }

  private createMirror(): HTMLDivElement {
    const m = document.createElement('div');
    m.style.cssText = MIRROR_STYLE;
    return m;
  }

  private syncPos = (): void => {
    const r = this.el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) {
      this.host.style.display = 'none';
      return;
    }
    this.host.style.display = '';
    this.host.style.top = `${r.top}px`;
    this.host.style.left = `${r.left}px`;
    this.host.style.width = `${r.width}px`;
    this.host.style.height = `${r.height}px`;

    syncMirrorStyles(this.el, this.mirror);
    this.mirror.style.width = `${r.width}px`;
    this.mirror.style.height = `${r.height}px`;
    this.syncScroll();
  };

  private syncScroll = (): void => {
    this.mirror.scrollTop = this.el.scrollTop;
    this.mirror.scrollLeft = this.el.scrollLeft;
  };

  update(text: string, errors: SpellError[]): void {
    this.errors = errors;
    this.syncPos();

    // Build mirror HTML: same text, error words wrapped in styled spans
    let html = '';
    let pos = 0;
    for (const err of errors) {
      html += escapeHtml(text.slice(pos, err.start));
      html += `<span data-s="${err.start}" data-e="${err.end}" style="${SPAN_STYLE}">${escapeHtml(err.word)}</span>`;
      pos = err.end;
    }
    html += escapeHtml(text.slice(pos));
    this.mirror.innerHTML = html;
    this.syncScroll();
  }

  getClickedError(e: MouseEvent): { error: SpellError; rect: DOMRect } | null {
    const caret = (this.el as HTMLInputElement).selectionStart ?? 0;
    const err = this.errors.find((er) => caret >= er.start && caret <= er.end);
    if (!err) return null;

    const span = this.mirror.querySelector<HTMLElement>(`[data-s="${err.start}"]`);
    if (!span) return null;

    // Convert span rect from fixed-positioned mirror to viewport coords
    const mRect = this.host.getBoundingClientRect();
    const sRect = span.getBoundingClientRect();
    const rect = new DOMRect(
      mRect.left + (sRect.left - this.mirror.getBoundingClientRect().left),
      mRect.top + (sRect.top - this.mirror.getBoundingClientRect().top),
      sRect.width,
      sRect.height,
    );

    return { error: err, rect: sRect };
  }

  handleClick = (e: Event): void => {
    const result = this.getClickedError(e as MouseEvent);
    if (result) {
      e.stopPropagation();
      this.onWordClick(result.error, result.rect);
    }
  };

  replaceWord(err: SpellError, replacement: string): void {
    replaceInInput(
      this.el as HTMLInputElement,
      err.start,
      err.end,
      replacement,
    );
  }

  destroy(): void {
    this.el.removeEventListener('click', this.handleClick);
    this.el.removeEventListener('scroll', this.syncScroll);
    this.el.removeEventListener('focus', this.syncPos);
    window.removeEventListener('scroll', this.syncPos);
    window.removeEventListener('resize', this.syncPos);
    this.resizeObserver.disconnect();
    this.host.remove();
  }
}
