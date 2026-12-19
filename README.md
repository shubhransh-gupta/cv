# Shubhransh Gupta — Portfolio & CV

Interactive deep-space portfolio and CV for **Shubhransh Gupta** (Senior iOS Engineer & Mobile Architect), showcasing production engineering experience across **Coupang, Navi, MakeMyTrip, and Nuclei**, upstream open-source contributions, and free developer tools.

- **Live site:** [shubhransh.is-a.dev](https://shubhransh.is-a.dev/)
- **GitHub Pages mirror:** [shubhransh-gupta.github.io/cv](https://shubhransh-gupta.github.io/cv/)
- **Resume (PDF):** [Shubhransh-Gupta-Resume.pdf](https://shubhransh.is-a.dev/assets/resume/Shubhransh-Gupta-Resume.pdf)

---

## Highlights & Interactive UX

- **Fine-Pixelated Waving AI Agent Intro & 3D Wormhole (`index.html`)** — Monochrome `4px` micro-pixelated animated boy agent (`assets/video/zola-intro.mp4`, `1280×720`, `30 fps`, `12.27s`) with lip-sync, captions, polite US voiceover, welcome/farewell waves, **Sound ON** by default (with smart browser autoplay fallback and auto-unmute on first tap/key), and a real-time 60fps `3.4s` HTML5 Canvas 3D wormhole flight that smoothly emerges onto the homepage Moon.
- **Procedural 3D Moon** — Interactive lunar hero centerpiece with drag/rotation support and crisp mobile/iPad/vertical-monitor scaling.
- **Global Twinkling Starfield** — Fixed multi-layer canvas starfield (`SpaceStarfield`) running behind every scrollable page with gentle scroll and pointer parallax (`prefers-reduced-motion` respected).
- **Revolving Orbital Satellite Footer** — Glowing Earth horizon flush behind the floating dock with an animated `SAT-01` satellite sweeping back and forth along its curved dashed orbit, locking its radar beam and concentric ground ping rings to the arc.
- **Ask Shubhransh AI Chatbot (`assets/js/lunar-ask.js`, `assets/js/lunar-ask-i18n.js`)** — Live-feeling FAQ + conversational modal with bot & anonymous user SVG avatars, hover-only `"TL;DR, just ask AI."` tooltip, typing indicator, streaming typewriter replies, safe HTML escaping/linkification, language-driven responses, and strict domain boundaries — powered 100% by a local hardcoded knowledge base with **zero external APIs**.
- **28-Language Localization (`assets/js/lunar-i18n.js`, `assets/js/lunar-i18n-extra.js`)** — Topbar displays `EN / KR / More ▾` covering Indian, Singapore/East Asian, and European languages, with privacy-safe timezone-based default detection, `<meta name="google" content="notranslate">`, and 87 deep-content translation keys for `en`, `kr`, `hi`, `fr`, `es`, `de`, `ja`, and `zh`.
- **Biometric Hover-Reveal Portrait (`about.html`)** — Monochrome pixelated portrait (`profile-pixelated.png`) with a cursor hover reveal lens unveiling the original portrait underneath.
- **Responsive Across Devices** — Verified layout across phones, iPads, vertical monitors, and desktops with `0` horizontal overflow and iOS safe-area dock handling.

---

## Pages

| Page | Purpose |
| --- | --- |
| [`index.html`](index.html) | Intro video + 3D warp, interactive Moon hero, career experience timeline, expandable engineering systems & open-source showcase |
| [`about.html`](about.html) | Pixelated hover-reveal portrait, live Bengaluru telemetry, engineering background & philosophy |
| [`services.html`](services.html) | Free open-source developer tools and browser games catalog |
| [`recommendations.html`](recommendations.html) | Colleague and engineering lead endorsements with LinkedIn link |
| [`contributions.html`](contributions.html) | Upstream open-source contributions overview |
| [`faq.html`](faq.html) | Frequently asked questions |

---

## Featured Open-Source Tools & Games

All tools featured in this portfolio are free and open-source:

- **[ShubhranshProxy](https://github.com/shubhransh-gupta/ShubhranshProxy)** — Native Swift 6 macOS HTTP(S) debugging proxy ([website](https://shubhransh-proxy.vercel.app/))
- **[PR Forge](https://github.com/shubhransh-gupta/pr-forge)** — Autonomous Issue-to-PR AI agent & GitHub Marketplace Action
- **[Smoke Code](https://github.com/shubhransh-gupta/SmokeCode)** *(formerly Patch Pilot)* — Autonomous AI code reviewer & self-healing agent
- **[toknt](https://github.com/shubhransh-gupta/toknt)** — Local-first AI token optimizer, HTTP proxy & AST knowledge graph
- **[MirrorLock](https://github.com/shubhransh-gupta/mirrorLock)** — Touch ID macOS lockscreen utility for watching autonomous agents
- **[AuraDesk](https://github.com/shubhransh-gupta/AuraDesk)** — 4K live wallpaper, screen saver & lock screen engine for macOS
- **[JSONLens](https://github.com/shubhransh-gupta/jsonlens)** — Fast, local-first JSON formatter & visualizer
- **[Spreading Aroma (Zip to SwiftUI)](https://github.com/shubhransh-gupta/spreading-aroma)** — Native macOS app converting `.zip`/`.xib` bundles to SwiftUI
- **[Courier City](https://github.com/shubhransh-gupta/courier-city)** — 3D cel-shaded open-world browser game across 8 Indian cities (Three.js/WebGL)
- **[Battle Tanks](https://github.com/shubhransh-gupta/battle-tanks)** — 3D arcade tank combat browser game ([play live](https://playbattletanks.vercel.app/))

---

## Repository Structure

```text
├── index.html                  # Homepage (intro + warp, Moon, career timeline, works)
├── about.html                  # About page (pixel hover portrait, telemetry, bio)
├── services.html               # Free published developer tools & simulators
├── recommendations.html        # Verified endorsements & LinkedIn links
├── contributions.html          # Upstream open-source contributions
├── faq.html                    # FAQ page
├── CNAME                       # Custom domain (shubhransh.is-a.dev)
├── llms.txt / llms-full.txt    # Structured portfolio context for LLMs
├── DESIGN.md                   # Visual design notes & tokens
└── assets/
    ├── css/lunar-theme.css     # Theme, layout, responsive rules, modals & animations
    ├── js/lunar-engine.js      # Moon, intro warp, satellite orbit, starfield, Ask UI, i18n
    ├── js/lunar-ask.js         # Local hardcoded Ask chatbot knowledge base & matcher
    ├── js/lunar-ask-i18n.js    # Localized Ask AI UI, FAQ chips, and answers
    ├── js/lunar-i18n.js        # 28-language metadata & base translations
    ├── js/lunar-i18n-extra.js  # Extended deep-content translations (87 keys)
    ├── images/                 # Portraits (profile.png, profile-pixelated.png) & SVGs
    ├── resume/                 # Verified PDF resume
    └── video/zola-intro.mp4    # Animated waving AI agent intro video (H.264 + AAC)
```

---

## Local Development

This is a static site with no build step required. Serve it locally with any static HTTP server (needed for ES/media range requests and video playback):

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000`.

### Contributing & Workflow

All changes go through feature branches and Pull Requests to `main` (squash-merged once verified across desktop and mobile viewports). No direct pushes to `main`.

---

## Contact

- **Email:** [gupta.subhransh@gmail.com](mailto:gupta.subhransh@gmail.com)
- **GitHub:** [github.com/shubhransh-gupta](https://github.com/shubhransh-gupta)
- **LinkedIn:** [linkedin.com/in/shubhransh-gupta](https://www.linkedin.com/in/shubhransh-gupta/)
- **Medium:** [medium.com/@Shubhransh-Gupta](https://medium.com/@Shubhransh-Gupta)
