<p align="center">
  <h1 align="center">Tau Clipboard Manager</h1>
</p>

<p align="center">
  <strong>A powerful, modern, and lightweight clipboard manager designed specifically for Linux.</strong>
</p>

<p align="center">
  Built with <b>Tauri</b>, <b>React</b>, and <b>TypeScript</b>.
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License"></a>
  <img src="https://img.shields.io/badge/Platform-Linux-blue" alt="Platform">
  <img src="https://img.shields.io/badge/Built%20With-Tauri-orange" alt="Tauri">
</p>

---

---

## 📸 Demo & Screenshots

| 📋 Clipboard History |
| :---: |
| <img src="./assets/st-main.png" alt="Main Interface" width="100%"> |
| *Clean history view with thumbnails* |

<br>

| Settings & Themes |
| :---: |
| <img src="./assets/st-settings.png" alt="Settings Interface" width="100%"> |
| *Fully customizable theming engine* |

<br>

| ✨ Minimal Interface |
| :---: |
| <img src="./assets/st-main-clean.png" alt="Clean Interface" width="100%"> |
| *Modern and unobtrusive design* |

---

<br>

| ✏️ Text editor support|
| :---: |
| <img src="./assets/st-main-text-editor.png" alt="Clean Interface" width="100%"> |
| *Utils features * |

---

<br>

| 🌎 Multi languages support|
| :---: |
| <img src="./assets/st-main-languagues.png" alt="Clean Interface" width="100%"> |
| *Support multi languages* |

---

<br>

## 🚀 Features

### 📋 Clipboard History
- **Text Support**: Automatically captures plain text exactly, including accents and surrounding whitespace. Includes a built-in editor to modify content before pasting.
- **Screenshot Support**: Captures copied images, displays thumbnails in the history, and allows copying them back to the clipboard.
- **Search**: Instantly find items in your history with a real-time search bar.
- **Pinning**: Pin important snippets to prevent them from being auto-deleted.
- **Sorting**: Order items by date (ascending or descending).

### 🎨 Customization & Themes
- **Theming Engine**: Choose from pre-installed themes or **create your own**.
  - Customize primary, secondary, and tertiary colors.
  - Adjust border widths, colors, and font sizes.
- **UI Tweaks**: Toggle rounded window corners for a distinct look.
- **Dark/Light Mode**: Fully supports system preferences or manual toggling.

### ⚙️ Advanced Settings
- **History Limits**: Set a maximum number of items to keep (e.g., 50, 100, or unlimited).
- **Auto-Cleanup**: Configure auto-deletion of items after a specific time (e.g., 24 hours).
- **Global Shortcuts**: Customizable keyboard shortcut.
- **Localization**: Available in **English**, **Spanish**, **Portuguese**, and **German**.

### 🐧 Linux Optimized
- **Tray Icon**: Runs quietly in the background for quick access.
- **Performance**: Built with **Rust (Tauri)**, ensuring minimal resource usage (RAM/CPU) compared to traditional Electron apps.

## 📦 Installation & Dependencies

To ensure Tau runs correctly on your Linux distribution, make sure you have the required system dependencies installed. Tauri apps rely on **WebKit** for rendering and **AppIndicator** for the system tray icon.

### Ubuntu / Debian / Mint
If you encounter missing dependencies when installing the `.deb` file, run the following command:

```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-0 libappindicator3-1
