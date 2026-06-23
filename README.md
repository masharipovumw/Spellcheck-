<div align="center">
  <img src="public/icons/icon128.png" alt="Spell Check Pro Logo" width="100"/>
  <h1>Spell Check Pro ✨</h1>
  <p><strong>A production-ready Chrome Extension providing Microsoft Edge-like inline spell correction for every text field on the web.</strong></p>

  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
  [![Vite](https://img.shields.io/badge/Vite-5.0-purple.svg)](https://vitejs.dev/)

  <img src="demo.gif" alt="Demo GIF" width="600" style="border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); margin: 20px 0;"/>
</div>

---

## ✨ Features

- 🔴 **Red wavy underlines** on misspelled words
- 💬 **Floating suggestion popup** (click any underlined word)
- ⌨️ **Keyboard navigation** (↑ ↓ Enter Esc)
- 🌙 **Automatic dark mode** support
- ➕ **Add to dictionary** feature per user session
- ⚡ **Debounced & cached** for lightweight CPU usage
- 🛡️ **Shadow DOM isolation** ensures zero CSS conflicts
- ✉️ **Works everywhere:** Gmail, ChatGPT, Notion, and all standard inputs

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Build** | Vite 5 + `@crxjs/vite-plugin` |
| **Language** | TypeScript (strict mode) |
| **UI** | React 18 + Shadow DOM |
| **Spell Engine** | `nspell` (Hunspell JS port) |
| **Dictionary** | Hunspell `en_US` |

## 🚀 Getting Started

### Development
1. Clone this repository.
2. Install dependencies (this also copies dictionary files):
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open Chrome and navigate to `chrome://extensions`.
5. Enable **Developer Mode** and click **Load unpacked**.
6. Select the `dist/` folder.

> [!TIP]
> Use the included `start-dev.bat` for a quick 1-click start!

### Production Build
To create an optimized production build:
```bash
npm run build
```
Load the `dist/` folder in Chrome to install the production version.

## 📁 Architecture

```text
src/
├── background/          # MV3 service worker
├── components/          # React UI components (Popup)
├── content/             # Content scripts & DOM adapters
│   ├── adapters/        # Textarea, ContentEditable, Site quirks
│   └── SpellChecker.ts  # Main orchestrator
├── dictionary/          # Loader & LRU cache logic
├── popup/               # Extension toolbar popup
├── types/               # TypeScript definitions
└── utils/               # Helpers (DOM, debounce, levenshtein)
```

## 🔮 Future Roadmap

- [ ] **Grammar correction** via LanguageTool API
- [ ] **AI suggestions** using OpenAI GPT-4o-mini
- [ ] **Multi-language support** (de_DE, fr_FR, es_ES)
- [ ] **Persistent custom dictionary** via `chrome.storage`
- [ ] **Premium tier gating**

---
<img src="https://media.tenor.com/i3lImBg2UEQAAAAM/scaler-create-impact.gif" alt="Animated Showcase" width="80%" />
---
<div align="center">
  <i>gitbub.com/masharipovumw</i>
</div>
