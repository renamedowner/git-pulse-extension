# ⚡ GitPulse — Developer Companion & Dashboard

<p align="center">
  <img src="icons/icon128.png" width="96" height="96" alt="GitPulse Logo" />
</p>

<p align="center">
  <strong>A modern, high-performance browser extension (Manifest V3) for developers & GitHub power users.</strong>
</p>

<p align="center">
  <a href="#features"><img src="https://img.shields.io/badge/Manifest-V3-58a6ff?style=flat-square" alt="Manifest V3" /></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-MIT-3fb950?style=flat-square" alt="License: MIT" /></a>
  <a href="https://github.com/renamedowner/git-pulse-extension"><img src="https://img.shields.io/badge/Dependencies-0%20(Pure%20JS)-bc8cff?style=flat-square" alt="Zero Dependencies" /></a>
  <a href="https://github.com/renamedowner/git-pulse-extension"><img src="https://img.shields.io/badge/GitHub-Open%20Source-f0f6fc?style=flat-square&logo=github" alt="Open Source" /></a>
</p>

---

## 🚀 Overview / Обзор

**GitPulse** is an all-in-one developer productivity companion designed for Chrome, Brave, Edge, and any Chromium-based browser. Built using modern web standards with **zero external runtime dependencies**, it provides instant access to GitHub telemetry, a live markdown scratchpad, essential developer tools, and an integrated focus Pomodoro timer right from your browser toolbar.

**GitPulse** — это универсальное расширение для разработчиков под браузеры на базе Chromium. Без тяжёлых фреймворков и сторонних зависимостей (чистый Vanilla JS + CSS Glassmorphism UI), предоставляющее быстрый мониторинг GitHub-активности, Markdown-блокнот с автосохранением, швейцарский нож инструментов кодера и таймер концентрации Pomodoro со звуковым синтезатором.

---

## ✨ Features / Возможности

### 🐙 1. GitHub Pulse Tracker
- 📊 Instant profile metrics: Public Repositories, Total Stars, Followers, Gists count.
- ⭐ Top repositories showcase with quick star counters and direct links.
- ⚡ Live public activity stream (Push events, PRs, Issues, Starred repos).
- 🔑 Optional GitHub Personal Access Token support for extended 5,000 req/hr rate limits.

### 📝 2. Dev Scratchpad & Markdown Editor
- ⚡ Instant real-time autosave to local browser storage (`chrome.storage.local`).
- 👁️ Live Markdown preview renderer (Headings, bold/italic, code blocks, lists, blockquotes).
- 📊 Dynamic word and character metrics.
- 📋 One-click copy and instant export to `.md` files.

### 🛠️ 3. Developer Swiss Army Knife
- **JSON Formatter & Minifier**: Beautify JSON with 2-space indentation or compress it, with precise syntax error locating.
- **Base64 Encoder / Decoder**: UTF-8 safe encoding and decoding.
- **URL / URI Encoder**: Encode & decode complex query parameters and URIs.
- **UUID v4 Generator**: Generate single or batch cryptographic UUIDs with automatic clipboard copy.
- **Unix Timestamp / Epoch Converter**: Live epoch counter, converting seconds/milliseconds to UTC, Local, and relative human-readable time (e.g. *15 mins ago*).

### ⏱️ 4. Pomodoro Focus Engine
- 🎯 3 customizable modes: **Focus (25m)**, **Short Break (5m)**, **Long Break (15m)**.
- ⭕ Animated circular progress dial.
- 🔔 Built-in Web Audio API tone synthesizer (no external audio assets needed).
- 🔥 Daily session completion counter.

### 🎨 5. Modern Aesthetic & Theming
- 🌙 Sleek Cyberpunk / Dark Mode & Clean Light Mode toggle.
- 💎 Frosted Glassmorphism card interfaces, glowing accents, and smooth CSS transitions.

---

## 📥 Installation / Установка

### Manual / Developer Mode (Chrome, Edge, Brave, Opera)

1. Clone or download this repository:
   ```bash
   git clone https://github.com/renamedowner/git-pulse-extension.git
   ```
2. Open your Chromium browser and navigate to:
   - **Chrome / Brave**: `chrome://extensions/`
   - **Microsoft Edge**: `edge://extensions/`
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** (Загрузить распакованное расширение).
5. Select the `git-pulse-extension` directory.
6. Pin **GitPulse** to your browser toolbar and enjoy! 🎉

---

## 🛠️ Project Structure / Архитектура

```
git-pulse-extension/
├── manifest.json              # Chrome Extension Manifest V3 configuration
├── popup/
│   ├── popup.html             # Extension popup UI & layout
│   ├── popup.css              # Glassmorphism dark/light theme styles
│   └── popup.js               # Core app logic, GitHub API, tools & timer
├── background/
│   └── service-worker.js      # Background service worker & context menus
├── icons/
│   ├── icon.svg               # Vector brand logo
│   ├── icon16.png             # 16x16 extension icon
│   ├── icon32.png             # 32x32 icon
│   ├── icon48.png             # 48x48 icon
│   ├── icon128.png            # 128x128 store & toolbar icon
│   └── generate.js            # Pure Node.js PNG icon generator
├── .github/
│   └── workflows/
│       └── ci.yml             # Automated manifest validation CI
├── CONTRIBUTING.md            # Guidelines for open-source contributors
├── LICENSE                    # MIT License
└── README.md                  # Documentation
```

---

## ⌨️ Keyboard Shortcuts & Quick Tips

| Action | Shortcut / Trigger |
| :--- | :--- |
| **Search GitHub User** | Press <kbd>Enter</kbd> in user input |
| **Copy Scratchpad** | Click copy icon or use button |
| **Generate UUID** | Click `Generate UUID v4` (auto-copied) |
| **Toggle Dark / Light** | Top-right sun/moon icon |

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
Feel free to check the [issues page](https://github.com/renamedowner/git-pulse-extension/issues) or read [CONTRIBUTING.md](CONTRIBUTING.md).

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

<p align="center">Made with ❤️ for developers by <a href="https://github.com/renamedowner">@renamedowner</a></p>
