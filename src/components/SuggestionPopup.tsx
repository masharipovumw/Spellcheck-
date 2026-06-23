import React, { useEffect, useRef, useState } from 'react';

interface Props {
  suggestions: string[];
  onSelect: (word: string) => void;
  onDismiss: () => void;
  onAddToDictionary: () => void;
}

const CSS = /* css */`
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :host {
    --bg: #ffffff;
    --bg-hover: #f2f2f7;
    --bg-divider: rgba(0,0,0,0.06);
    --text-primary: #1c1c1e;
    --text-secondary: #8e8e93;
    --accent: #d62828;
    --border: rgba(0,0,0,0.09);
    --shadow: 0 4px 6px -1px rgba(0,0,0,0.12), 0 16px 40px -4px rgba(0,0,0,0.14);
    --radius: 11px;
    --font: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    --duration: 140ms;
    --ease: cubic-bezier(0.22, 1, 0.36, 1);
  }

  @media (prefers-color-scheme: dark) {
    :host {
      --bg: #2c2c2e;
      --bg-hover: #3a3a3c;
      --bg-divider: rgba(255,255,255,0.07);
      --text-primary: #f2f2f7;
      --text-secondary: #8e8e93;
      --border: rgba(255,255,255,0.1);
      --shadow: 0 4px 6px -1px rgba(0,0,0,0.4), 0 16px 40px -4px rgba(0,0,0,0.5);
    }
  }

  .popup {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
    font-family: var(--font);
    font-size: 13.5px;
    line-height: 1;
    min-width: 150px;
    max-width: 230px;
    overflow: hidden;
    animation: popIn var(--duration) var(--ease) both;
    transform-origin: top left;
    outline: none;
    -webkit-font-smoothing: antialiased;
  }

  @keyframes popIn {
    from { opacity: 0; transform: scale(0.88) translateY(-6px); }
    to   { opacity: 1; transform: scale(1)    translateY(0);     }
  }

  .list { padding: 5px 0; }

  .item {
    display: flex;
    align-items: center;
    padding: 8px 14px;
    cursor: pointer;
    color: var(--text-primary);
    user-select: none;
    transition: background var(--duration) var(--ease);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    gap: 9px;
    position: relative;
  }

  .item:hover,
  .item.active {
    background: var(--bg-hover);
  }

  .item:first-child {
    font-weight: 600;
  }

  .item-badge {
    margin-left: auto;
    font-size: 10px;
    color: var(--text-secondary);
    opacity: 0;
    transition: opacity var(--duration);
  }

  .item:first-child .item-badge {
    opacity: 1;
    color: var(--accent);
    font-weight: 500;
  }

  .item:hover .item-badge { opacity: 0.7; }

  .divider { height: 1px; background: var(--bg-divider); margin: 3px 0; }

  .action {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    cursor: pointer;
    color: var(--text-secondary);
    font-size: 12.5px;
    user-select: none;
    transition: background var(--duration) var(--ease), color var(--duration);
  }

  .action:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }

  .action svg { flex-shrink: 0; }

  .empty {
    padding: 10px 14px;
    color: var(--text-secondary);
    font-size: 12.5px;
    font-style: italic;
  }
`;

export function SuggestionPopup({ suggestions, onSelect, onDismiss, onAddToDictionary }: Props) {
  const [activeIdx, setActiveIdx] = useState(-1);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onDismiss(); return; }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(i - 1, 0));
      }
      if (e.key === 'Enter' && activeIdx >= 0) {
        e.preventDefault();
        onSelect(suggestions[activeIdx]);
      }
    };

    const onOutside = (e: MouseEvent) => {
      // Use composedPath() to correctly pierce shadow DOM boundaries.
      // e.target is retargeted to the shadow host, so contains() always
      // returns false — composedPath() gives the real inner elements.
      const path = e.composedPath();
      const host = popupRef.current?.getRootNode() instanceof ShadowRoot
        ? (popupRef.current.getRootNode() as ShadowRoot).host
        : null;
      if (host && path.includes(host)) return; // click was inside popup
      onDismiss();
    };

    document.addEventListener('keydown', onKey, true);
    // Use bubble phase (false) so item onMouseDown fires before this check.
    // Slight delay so the triggering click doesn't immediately dismiss.
    const t = setTimeout(() => document.addEventListener('mousedown', onOutside, false), 50);

    return () => {
      document.removeEventListener('keydown', onKey, true);
      clearTimeout(t);
      document.removeEventListener('mousedown', onOutside, false);
    };
  }, [activeIdx, suggestions, onSelect, onDismiss]);

  return (
    <>
      <style>{CSS}</style>
      <div ref={popupRef} className="popup" role="listbox" tabIndex={-1}>
        <div className="list">
          {suggestions.length === 0 ? (
            <div className="empty">No suggestions found</div>
          ) : (
            suggestions.map((s, i) => (
              <div
                key={s + i}
                className={`item${activeIdx === i ? ' active' : ''}`}
                role="option"
                aria-selected={activeIdx === i}
                onMouseEnter={() => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(-1)}
                onMouseDown={(e) => { e.preventDefault(); onSelect(s); }}
              >
                {s}
                {i === 0 && <span className="item-badge">Best match</span>}
              </div>
            ))
          )}
        </div>
        <div className="divider" />
        <div
          className="action"
          onMouseDown={(e) => { e.preventDefault(); onAddToDictionary(); }}
          title="Always accept this spelling"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add to dictionary
        </div>
      </div>
    </>
  );
}
