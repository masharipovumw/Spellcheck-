/**
 * Site-specific selectors and quirks for Gmail, ChatGPT, and Notion.
 * The SpellChecker uses these to find editable regions reliably.
 */

export interface SiteProfile {
  name: string;
  /** Additional selectors beyond the generic ones */
  extraSelectors: string[];
  /** Returns true if this profile matches the current page */
  matches(): boolean;
  /** Optional hook called before checking begins on an element */
  onBeforeCheck?(el: HTMLElement): boolean; // return false to skip
}

export const SITE_PROFILES: SiteProfile[] = [
  {
    name: 'Gmail',
    extraSelectors: [
      'div[aria-label="Message Body"][contenteditable]',
      'div[aria-label*="Subject"][contenteditable]',
      'div[g_editable]',
    ],
    matches: () => location.hostname === 'mail.google.com',
    onBeforeCheck: (el) => {
      // Skip Gmail's signature separator lines
      return !el.closest('.gmail_signature');
    },
  },
  {
    name: 'ChatGPT',
    extraSelectors: [
      '#prompt-textarea',
      'div[contenteditable][data-id]', // older ChatGPT builds
      'p[data-placeholder]',
    ],
    matches: () => /chat\.openai\.com|chatgpt\.com/.test(location.hostname),
    onBeforeCheck: (el) => {
      // Skip the hidden div ChatGPT uses internally
      return el.getAttribute('aria-hidden') !== 'true';
    },
  },
  {
    name: 'Notion',
    extraSelectors: [
      '.notion-page-content [contenteditable]',
      '[data-content-editable-leaf]',
      '.notion-focusable [contenteditable]',
    ],
    matches: () => location.hostname === 'www.notion.so' || location.hostname === 'notion.so',
    onBeforeCheck: (el) => {
      // Skip Notion's read-only rendered blocks
      return el.getAttribute('contenteditable') !== 'false';
    },
  },
];

export function getActiveSiteProfile(): SiteProfile | undefined {
  return SITE_PROFILES.find((p) => p.matches());
}

/** Collect all extra selectors from the active profile */
export function getSiteExtraSelectors(): string[] {
  return getActiveSiteProfile()?.extraSelectors ?? [];
}

/** Run site-specific pre-check hook */
export function shouldCheckElement(el: HTMLElement): boolean {
  const profile = getActiveSiteProfile();
  if (profile?.onBeforeCheck) return profile.onBeforeCheck(el);
  return true;
}
