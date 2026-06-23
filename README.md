# Spell Check Pro

A production-ready **Chrome Extension** (Manifest V3) that provides Microsoft Edge-like **inline spell correction** for every text field on the web — including Gmail, ChatGPT, and Notion.

## Features

- 🔴 Red wavy underlines on misspelled words
- 💬 Floating suggestion popup (click any underlined word)
- ⌨️ Keyboard navigation (↑ ↓ Enter Esc)
- 🌙 Automatic dark mode
- ➕ "Add to dictionary" per user session
- ⚡ Debounced, cached — lightweight on CPU
- 🛡️ Shadow DOM isolation — zero CSS conflicts
- ✉️ Works in Gmail, ChatGPT, Notion, and all standard inputs

## Stack

| Layer | Technology |
|---|---|
| Build | Vite 5 + @crxjs/vite-plugin |
| Language | TypeScript (strict) |
| UI | React 18 + Shadow DOM |
| Spell engine | nspell (Hunspell JS port) |
| Dictionary | Hunspell en_US |

## Development

```bash
npm install       # installs deps + copies dictionary files
npm run dev       # watch mode → dist/
```

Load the `dist/` folder as an unpacked extension at `chrome://extensions`.

## Production Build

```bash
npm run build
```

Then load `dist/` in Chrome.

## Architecture

```
src/
├── background/          # MV3 service worker
├── content/
│   ├── adapters/        # TextareaAdapter, ContentEditableAdapter, SiteAdapter
│   ├── SpellChecker.ts  # Orchestrator
│   └── index.ts         # Entry point
├── components/
│   └── SuggestionPopup.tsx
├── dictionary/
│   ├── DictionaryLoader.ts
│   ├── HunspellChecker.ts
│   └── LRUCache.ts
├── popup/               # Extension toolbar popup
├── types/
└── utils/
    ├── debounce.ts
    ├── domUtils.ts
    ├── levenshtein.ts
    └── shadowHost.ts    # PopupManager (Shadow DOM rendering)
```

## Future Roadmap

- [ ] Grammar correction (LanguageTool API)
- [ ] AI suggestions (OpenAI GPT-4o-mini)
- [ ] Multi-language support (de_DE, fr_FR, es_ES)
- [ ] Persistent custom dictionary via `chrome.storage`
- [ ] Premium tier gating
