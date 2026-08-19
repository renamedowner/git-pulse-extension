# Contributing to GitPulse

Thank you for your interest in contributing to **GitPulse**! 🎉

## How to Contribute

1. **Fork the Repository**
2. **Clone your fork**:
   ```bash
   git clone https://github.com/renamedowner/git-pulse-extension.git
   cd git-pulse-extension
   ```
3. **Load the unpacked extension in Chrome / Chromium**:
   - Open `chrome://extensions/`
   - Enable **Developer mode** (top-right toggle)
   - Click **Load unpacked** and select the repository root folder
4. **Make your changes**:
   - Keep the codebase lightweight, dependency-free (pure Vanilla JS & CSS) for maximum portability and speed.
5. **Test changes**:
   - Click the reload icon on the extension card in `chrome://extensions/`
6. **Submit a Pull Request**:
   - Create a feature branch (`git checkout -b feature/awesome-feature`)
   - Commit changes (`git commit -m 'feat: add awesome feature'`)
   - Push to branch (`git push origin feature/awesome-feature`)
   - Open a PR on GitHub!

## Code Guidelines
- Zero external runtime bundle dependencies (pure web standards).
- Follow Manifest V3 security best practices.
- Maintain responsive dark & light theme styles.
