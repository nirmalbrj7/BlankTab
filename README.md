# BlankTab - Minimal Productive New Tab

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.1.0-blue.svg)](https://github.com/nirmalbrj7/BlankTab/releases)
[![Support](https://img.shields.io/badge/Support-Ko--fi-F16061?logo=ko-fi&logoColor=white)](https://ko-fi.com/nirmalbrj7)

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Available-4285F4?logo=google-chrome&logoColor=white)](https://chromewebstore.google.com/detail/blanktab/ckipjiilanlihnifdiffadaclhiblkog)
[![Microsoft Edge Addons](https://img.shields.io/badge/Edge_Addons-Available-0078D7?logo=microsoft-edge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/blanktab/lfjaoeebkgmdhjpijbnikccjimmmagmd)

**BlankTab** is a premium, privacy-focused browser dashboard designed to turn your "New Tab" page into a clean, minimal, and highly productive workspace. Built with modern glassmorphism aesthetics, it balances beauty with utility.

---

## ✨ Features

### 📅 Advanced Nepali Calendar
Powered by the **[Nepali Date Engine](https://nepalidate.quiktoolbox.com/)**, BlankTab provides the most accurate Bikram Sambat integration available in a browser extension:
- **Tithi & Panchang**: View daily lunar details (Navami, Dashami, etc.).
- **Events & Holidays**: Automatic notifications for major Nepali festivals and public holidays.
- **Accurate Conversion**: High-precision conversion between AD and BS.

### 🧩 Widget Ecosystem
Customize your dashboard with a variety of interactive widgets:
- **Productivity**: Todo List (browser storage), Pomodoro Timer, Sticky Notes, and a Floating Calculator.
- **Mental Wellness**: Daily Stoic Quotes, Guided Breathing exercises, and a Daily Dictionary (Word of the Day).
- **Utility**: Real-time Weather (Auto-location), Water Intake Tracker, and a Custom Bookmarks manager.

- **World Clock**: Compare up to eight time zones, including daylight-saving and date differences.
- **Countdown**: Track calendar days until a deadline or event.
- **Inbox Shortcuts**: Open Gmail, Outlook/Hotmail, Outlook Work/School, Yahoo Mail, or Proton Mail in a new tab. BlankTab does not read messages, request mailbox access, or capture sign-in tokens.

### 🎨 Premium Personalization
- **Theme Gallery**: Choose from nine curated themes plus automatic system mode including *Midnight (Dark)*, *Mac Glass (Blur)*, *Arctic (Light)*, *Cyberpunk*, and more.
- **Modular Grid**: Drag-and-drop widgets to reorder your space. Resize widgets to "Wide" or "Full" view for better focus.
- **No built-in analytics**: Extension settings and widget data use browser-managed `chrome.storage.sync`, which can sync across signed-in browsers. Some existing widgets contact external data providers; see [SECURITY.md](SECURITY.md).

---

## 🛠 Tech Stack
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), ES6 modules.
- **APIs**: Nepali Date Engine, Open-Meteo (Weather), DummyJSON (Quotes).
- **Architecture**: Chrome Manifest V3 with a Background Service Worker for robust API fetching and CORS compliance.

---

## 🚀 Installation

1.  **Download & Extract**: Download the latest [Release](https://github.com/nirmalbrj7/BlankTab/releases) or clone the repo.
2.  **Open Extensions**: Go to `chrome://extensions` or `edge://extensions`.
3.  **Developer Mode**: Toggle on **Developer mode** in the top right.
4.  **Load Unpacked**: Click "Load unpacked" and select the `BlankTab` folder.

### Development checks

Run the widget regression tests with Node.js 24: `node --test tests/dashboard.test.mjs`. To try the full extension, load it unpacked and add the new widgets from the Marketplace.

---

## ❤️ Support the Project
BlankTab is open-source and free to use. If you enjoy it, please consider starring the repository or supporting the developer:

[![support](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/nirmalbrj7)

---

## Privacy and permissions

Read the [public privacy policy](https://nirmalbrj7.github.io/blanktab-extension/) and the [Chrome review notes for v1.1.0](docs/chrome-review-1.1.0.md).

## ⚖️ Community & Legal
- **[LICENSE](LICENSE)**: Licensed under the Apache License 2.0.
- **[CONTRIBUTING.md](CONTRIBUTING.md)**: We welcome your pull requests and bug reports!
- **[SECURITY.md](SECURITY.md)**: Learn how we keep your dashboard safe.
- **[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)**: Ensuring a welcoming environment for everyone.

---
Made by [nirmalbrj7](https://github.com/nirmalbrj7)


### In-tab inbox integration (not enabled)

The Inbox Shortcuts widget navigates to provider-owned pages. BlankTab does not currently display mail or unread counts inside the dashboard. Before adding a live inbox:

- Register production OAuth apps for the published extensions and their exact redirect URIs; the Chrome and Edge store listings use different extension IDs. See [Chromium Identity](https://developer.chrome.com/docs/extensions/reference/api/identity).
- For Gmail, [Google classifies `gmail.metadata` as restricted](https://developers.google.com/workspace/gmail/api/auth/scopes); obtain applicable provider verification before enabling it. Do not request full mailbox access for metadata-only previews.
- For Outlook/Hotmail, register for personal Microsoft accounts (and work/school accounts if supported), use [authorization code + PKCE](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow), and start with delegated [`Mail.ReadBasic`](https://learn.microsoft.com/en-us/graph/permissions-reference#mailreadbasic), which excludes message bodies and attachments.
- Make sign-in optional and user initiated. Use provider consent and test accounts; do not embed secrets in the extension, sync any tokens, log mail, or send mailbox data through a third-party backend. Provide a disconnect that clears local account state and terminates or revokes the grant where supported.
