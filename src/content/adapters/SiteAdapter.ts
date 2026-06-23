export interface SiteProfile {
  name: string;
  extraSelectors: string[];
  matches(): boolean;
  onBeforeCheck?(el: HTMLElement): boolean; 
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
      return !el.closest('.gmail_signature');
    },
  },
  {
    name: 'ChatGPT',
    extraSelectors: [
      '#prompt-textarea',
      'div[contenteditable][data-id]', 
      'p[data-placeholder]',
    ],
    matches: () => /chat\.openai\.com|chatgpt\.com/.test(location.hostname),
    onBeforeCheck: (el) => {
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
      return el.getAttribute('contenteditable') !== 'false';
    },
  },
];
export function getActiveSiteProfile(): SiteProfile | undefined {
  return SITE_PROFILES.find((p) => p.matches());
}
export function getSiteExtraSelectors(): string[] {
  return getActiveSiteProfile()?.extraSelectors ?? [];
}
export function shouldCheckElement(el: HTMLElement): boolean {
  const profile = getActiveSiteProfile();
  if (profile?.onBeforeCheck) return profile.onBeforeCheck(el);
  return true;
}
