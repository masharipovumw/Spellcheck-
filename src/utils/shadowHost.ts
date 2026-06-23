import React from 'react';
import { createRoot } from 'react-dom/client';
import { SuggestionPopup } from '@/components/SuggestionPopup';
import type { SpellError } from '@/types';

interface PopupOptions {
  error: SpellError;
  anchorRect: DOMRect;
  onSelect: (word: string) => void;
  onAddToDictionary: () => void;
}

const MARGIN = 6; // px gap between anchor and popup

export class PopupManager {
  private host: HTMLElement | null = null;
  private root: ReturnType<typeof createRoot> | null = null;

  show(opts: PopupOptions): void {
    this.dismiss();

    this.host = document.createElement('div');
    this.host.setAttribute('data-spell-popup', '');
    this.host.style.cssText = `
      position: fixed;
      z-index: 2147483647;
      pointer-events: auto;
    `;

    const shadow = this.host.attachShadow({ mode: 'open' });
    const container = document.createElement('div');
    shadow.appendChild(container);

    document.documentElement.appendChild(this.host);

    this.root = createRoot(container);
    this.root.render(
      React.createElement(SuggestionPopup, {
        suggestions: opts.error.suggestions,
        onSelect: (word) => {
          // Apply replacement BEFORE dismissing so the input retains
          // focus and execCommand has a valid selection to work with.
          opts.onSelect(word);
          requestAnimationFrame(() => this.dismiss());
        },
        onDismiss: () => this.dismiss(),
        onAddToDictionary: () => {
          opts.onAddToDictionary();
          requestAnimationFrame(() => this.dismiss());
        },
      }),
    );

    // Position after render so we know popup dimensions
    requestAnimationFrame(() => this.reposition(opts.anchorRect));
  }

  private reposition(anchor: DOMRect): void {
    if (!this.host) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const rect = this.host.getBoundingClientRect();
    const actualHeight = rect.height || 200;
    const actualWidth = rect.width || 200;

    // Default: below the word
    let top = anchor.bottom + MARGIN;
    let left = anchor.left;

    // Flip above if too close to bottom
    if (top + actualHeight > vh) {
      top = anchor.top - actualHeight - MARGIN;
    }

    // Clamp horizontally
    if (left + actualWidth > vw) left = vw - actualWidth - 8;
    if (left < 4) left = 4;

    this.host.style.top = `${Math.round(top)}px`;
    this.host.style.left = `${Math.round(left)}px`;
  }

  dismiss(): void {
    if (this.root) {
      this.root.unmount();
      this.root = null;
    }
    if (this.host) {
      this.host.remove();
      this.host = null;
    }
  }

  isOpen(): boolean {
    return this.host !== null;
  }
}
