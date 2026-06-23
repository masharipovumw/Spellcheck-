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
  node?: Node;     
  element?: HTMLElement; 
}
export interface DictionaryData {
  aff: string;
  dic: string;
}
export interface ElementAdapter {
  update(text: string, errors: SpellError[]): void;
  getClickedError(e: MouseEvent): { error: SpellError; rect: DOMRect } | null;
  destroy(): void;
}
export type CheckMode = 'spell' | 'grammar' | 'ai';
export type Locale = 'en_US' | 'en_GB' | 'de_DE' | 'fr_FR';
export interface ExtensionSettings {
  enabled: boolean;
  locale: Locale;
  mode: CheckMode;
  isPremium: boolean;
}
export type MessageType = 'TOGGLE' | 'SETTINGS_UPDATE' | 'PREMIUM_CHECK';
export interface ExtensionMessage {
  type: MessageType;
  payload?: unknown;
}
