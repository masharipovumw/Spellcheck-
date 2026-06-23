export interface WordMatch {
  word: string;
  start: number;
  end: number;
}

export interface SpellError {
  word: string;
  start: number;
  end: number;
  suggestions: string[];
}

export interface PopupState {
  error: SpellError;
  anchorRect: DOMRect;
  node?: Node;     // text node for contenteditable replacement
  element?: HTMLElement; // textarea/input for value replacement
}

export interface DictionaryData {
  aff: string;
  dic: string;
}

// Adapter interface every element type must implement
export interface ElementAdapter {
  update(text: string, errors: SpellError[]): void;
  getClickedError(e: MouseEvent): { error: SpellError; rect: DOMRect } | null;
  destroy(): void;
}

// Extension points for future modes
export type CheckMode = 'spell' | 'grammar' | 'ai';
export type Locale = 'en_US' | 'en_GB' | 'de_DE' | 'fr_FR';

export interface ExtensionSettings {
  enabled: boolean;
  locale: Locale;
  mode: CheckMode;
  isPremium: boolean;
}

// Message types for background ↔ content communication
export type MessageType = 'TOGGLE' | 'SETTINGS_UPDATE' | 'PREMIUM_CHECK';

export interface ExtensionMessage {
  type: MessageType;
  payload?: unknown;
}
