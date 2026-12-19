/**
 * LUNAR ASK — Portfolio Knowledge Base & Conversational Engine
 * 100% client-side, zero external APIs, instant domain-bounded responses.
 */

(function () {
  'use strict';

  const OUT_OF_DOMAIN_RESPONSE =
    "That question is outside my domain. Please ask questions related to Shubhransh Gupta — his career experience, projects, open-source contributions, skills, education, or how to contact him.";

  const GREETING_RESPONSES = [
    "Hey there! I can answer questions about Shubhransh Gupta's experience, projects, Swift & AI work, open-source contributions, education, or contact details. What would you like to know?"
  ];

  const THANKS_RESPONSE =
    "Happy to help! Feel free to ask anything else about Shubhransh Gupta's work, projects, or reach out directly at gupta.subhransh@gmail.com.";

  const FAQ_CHIPS = [
    { q: 'What scale and crash rates has Shubhransh managed?', label: '⚡ Scale & metrics' },
    { q: 'Tell me about his experience at Coupang, Navi, MakeMyTrip, and Nuclei.', label: '💼 Career experience' },
    { q: 'What are his key projects and developer tools?', label: '🛠️ Projects & tools' },
    { q: 'How does he handle Swift 6 strict concurrency?', label: '🛡️ Swift 6 concurrency' },
    { q: 'What on-device AI and Metal GPU work has he done?', label: '🤖 On-device AI & Metal' },
    { q: 'What are his upstream open-source contributions?', label: '🍏 Open source (Apple/Google)' },
    { q: 'Where did he study?', label: '🎓 Education' },
    { q: 'How can I contact him or download his resume?', label: '✉️ Contact & resume' }
  ];

  // Weighted keyword / phrase knowledge base grounded strictly in portfolio data
  const KNOWLEDGE_BASE = [
    {
      id: 'greeting',
      phrases: ['good morning', 'good afternoon', 'good evening', 'how are you', 'whats up', "what's up"],
      keywords: ['hi', 'hello', 'hey', 'hola', 'namaste', 'yo', 'greetings'],
      exactOnly: true,
      weight: 2,
      answer: GREETING_RESPONSES[0]
    },
    {
      id: 'thanks',
      phrases: ['thank you', 'thanks a lot', 'appreciate it', 'that helps'],
      keywords: ['thanks', 'thx', 'ty', 'cool', 'awesome', 'great', 'nice', 'bye', 'goodbye'],
      exactOnly: true,
      weight: 2,
      answer: THANKS_RESPONSE
    },
    {
      id: 'coupang',
      phrases: ['work now', 'work right now', 'working right now', 'currently work', 'where does he work', 'where does shubhransh work', 'current role', 'current job', 'current company', 'currently working', 'at coupang', 'checkout architecture'],
      keywords: ['coupang', 'present', 'currently', 'checkout'],
      weight: 4,
      answer:
        "Shubhransh is currently a Senior iOS Engineer at Coupang (2026 – Present). He architects high-throughput consumer checkout platforms serving 50M+ DAU, enforces Swift 6 strict concurrency ('Sendable' verification and actor isolation) for zero data races, uses Instruments to sustain 99.98% crash-free sessions, and migrated legacy monolithic modules into modular SPM targets — cutting clean CI build times by 40%."
    },
    {
      id: 'navi',
      phrases: ['at navi', 'navi upi', 'cobalion', 'navi hackathon', 'best innovative'],
      keywords: ['navi', 'upi', 'lending', 'fintech', 'scenedelegate', 'corespotlight', 'swinject', 'cobalion', 'sebi', 'npci', 'rbi'],
      weight: 4,
      answer:
        "At Navi (SDE 2, May 2025 – Mar 2026), Shubhransh migrated app lifecycle management to SceneDelegate for faster cold startups and reliability, integrated native iOS CoreSpotlight search indexing across millions of financial accounts, and implemented Swinject dependency injection across transaction modules. He also won Best Innovative Project at Navi Hackathon 2025 for Cobalion — an AI platform that scrapes NPCI/SEBI regulatory circulars with LLM-based analysis and compliance alerting."
    },
    {
      id: 'makemytrip',
      phrases: ['at makemytrip', 'zero cancellation', 'date change', 'unified flights', 'sort and filter', 'free date change'],
      keywords: ['makemytrip', 'mmt', 'ota', 'travel', 'flight', 'flights', 'insurance', 'cancellation', 'promotion', '120hz', 'pod'],
      weight: 4,
      answer:
        "At MakeMyTrip (Senior Software Engineer / SDE-2, Jan 2024 – May 2025), Shubhransh shipped flagship Zero Cancellation and Free Date Change Insurance flows in SwiftUI with real-time underwriting models and one-tap refunds. He built the Unified Flights SDK (SPM & CocoaPods) to speed up multi-pod feature delivery, shipped multi-criteria Sort & Filter locked at 120Hz ProMotion smoothness, and led an iOS engineering pod."
    },
    {
      id: 'nuclei',
      phrases: ['at nuclei', 'banking sdk', 'white label', 'fund transfer', 'scan and pay', 'digital onboarding'],
      keywords: ['nuclei', 'banking', 'pci', 'dss', 'whitelabel', 'onboarding', 'sdk', 'sdks'],
      weight: 4,
      answer:
        "At Nuclei (iOS Developer / SDE-1, May 2021 – Dec 2023), Shubhransh built mission-critical, PCI-DSS compliant white-label banking SDKs integrated across Tier-1 commercial banks — covering Fund Transfer, Scan & Pay, and Digital Onboarding with reusable modular architecture."
    },
    {
      id: 'scale',
      phrases: ['crash rate', 'crash free', 'crash-free', 'daily active', 'how big', 'what scale', 'production scale', 'build time'],
      keywords: ['scale', 'dau', '50m', 'million', 'crash', 'stability', 'reliability', 'sla', 'metrics', 'impact', 'kpi', 'numbers'],
      weight: 4,
      answer:
        "Shubhransh has architected consumer mobile platforms serving 50M+ daily active users across Coupang, Navi, MakeMyTrip, and Nuclei — maintaining a 99.98% crash-free session rate and reducing clean CI build times by 40% via SPM modularization."
    },
    {
      id: 'concurrency',
      phrases: ['strict concurrency', 'swift 6', 'data race', 'data races', 'actor isolation', 'swift concurrency', 'async await'],
      keywords: ['concurrency', 'actor', 'actors', 'sendable', 'race', 'thread', 'threading', 'gcd', 'combine', 'taskgroup', 'asyncsequence', 'swift6'],
      weight: 4,
      answer:
        "Shubhransh specializes in Swift 6 strict concurrency: actor isolation, global actors, `@Sendable` closures, structured concurrency (`TaskGroup`, `AsyncSequence`), and eliminating data races across shared services. He pairs this with low-level Instruments profiling (Time Profiler, Allocations, Leaks, System Trace) to eradicate retain cycles and main-thread hangs."
    },
    {
      id: 'ai',
      phrases: ['on-device ai', 'on device ai', 'metal gpu', 'mlx swift', 'mlx-swift', 'kv cache', 'apple silicon', 'machine learning'],
      keywords: ['ai', 'ml', 'mlx', 'metal', 'msl', 'gpu', 'coreml', 'llm', 'llms', 'slm', 'quantization', 'int4', 'int8', 'awq', 'gguf', 'onnx', 'llama', 'kernel', 'kernels', 'shader', 'agent', 'agents'],
      weight: 4,
      answer:
        "Shubhransh works extensively on on-device AI and Apple Silicon acceleration using MLX-Swift, Metal Shading Language (MSL), CoreML, ONNX Runtime Mobile, and llama.cpp. His focus includes INT4/INT8/AWQ/GGUF quantization for 2B–8B SLMs on iPhone/iPad, KV-cache optimization, and local-first multi-agent developer tooling. He also contributed merged PRs #481 and #467 directly to Apple's ml-explore/mlx-swift."
    },
    {
      id: 'oss',
      phrases: ['open source', 'open-source', 'apple contributions', 'google contributions', 'upstream merges', 'merged pr', 'merged prs', 'big tech'],
      keywords: ['oss', 'upstream', 'contribute', 'contributed', 'contribution', 'contributions', 'osv-scanner', 'argument-parser', 'protobuf', 'openapi', 'tuist', 'fastlane', 'kingfisher', 'prebid', 'axoncache', 'snapshot'],
      weight: 4,
      answer:
        "Shubhransh is an active upstream open-source contributor with merged PRs across:\n• Apple: ml-explore/mlx-swift (#481, #467), apple/swift-openapi-runtime (#214), apple/swift-argument-parser (#961), apple/swift-protobuf (#2159)\n• Google & Ecosystem: google/osv-scanner (#3049), Kingfisher (#2618), Tuist (#15500), Fastlane (#30268, #30169), AppLovin/AxonCache (#57), and Prebid Mobile iOS SDK (#1395)."
    },
    {
      id: 'pr-forge',
      phrases: ['pr forge', 'pr-forge', 'issue to pr', 'pr-to-production'],
      keywords: ['prforge', 'forge'],
      weight: 5,
      answer:
        "PR Forge (github.com/shubhransh-gupta/pr-forge) is an autonomous, token-efficient PR-to-Production AI agent and GitHub Marketplace Action built by Shubhransh. It turns GitHub issues into tested pull requests with Xcode 27 SwiftUI/UIKit & zero-bloat Swift skills. It is 100% free and open-source."
    },
    {
      id: 'smoke-code',
      phrases: ['smoke code', 'smoke-code', 'patch pilot', 'patch-pilot', 'bug patching', 'code reviewer'],
      keywords: ['smokecode', 'smoke', 'coderabbit'],
      weight: 5,
      answer:
        "Smoke Code (github.com/shubhransh-gupta/SmokeCode, formerly Patch Pilot) is an autonomous AI code reviewer, cross-file blast-radius analyzer, and test-driven self-healing agent supporting Swift SPM, Xcode, Fastlane, and Pytest with universal BYOK/Ollama model support."
    },
    {
      id: 'proxy',
      phrases: ['shubhransh proxy', 'shubhranshproxy', 'debugging proxy', 'charles alternative', 'proxyman alternative', 'map local'],
      keywords: ['proxy', 'proxyman', 'charles', 'mitm', 'ssl', 'tls', 'har', 'breakpoint', 'breakpoints'],
      weight: 5,
      answer:
        "ShubhranshProxy (github.com/shubhransh-gupta/ShubhranshProxy) is a native Swift 6 macOS HTTP(S) debugging proxy — a free, open-source alternative to Charles/Proxyman. It supports on-the-fly SSL/TLS decryption for Mac, iPhone, and Android, Map Local mocking, breakpoints, request rewriting, and HAR export. Website: shubhransh-proxy.vercel.app."
    },
    {
      id: 'toknt',
      phrases: ['token optimizer', 'context optimizer', 'cut tokens'],
      keywords: ['toknt', 'token', 'tokens', 'ast'],
      weight: 5,
      answer:
        "toknt (github.com/shubhransh-gupta/toknt) is a local-first token optimizer, real-time Anthropic/OpenAI HTTP proxy, and AST knowledge graph for AI coding agents like Claude Code, Cursor, Codex, and Windsurf. It cuts redundant context by up to 91.5% in balanced mode while keeping all code local and private."
    },
    {
      id: 'mirrorlock',
      phrases: ['mirror lock', 'mirrorlock', 'touch id lock', 'lock mac'],
      keywords: ['mirrorlock', 'wardlume'],
      weight: 5,
      answer:
        "MirrorLock (github.com/shubhransh-gupta/mirrorLock) is a native macOS security utility that lets people watch autonomous AI agents work on your screen while locking mouse, keyboard, and window input — unlocked securely via Touch ID."
    },
    {
      id: 'courier-city',
      phrases: ['courier city', 'rickshaw game', 'indian cities game', '3d transit simulator'],
      keywords: ['courier', 'rickshaw', 'threejs', 'three.js', 'webgl', 'diorama'],
      weight: 5,
      answer:
        "Courier City (github.com/shubhransh-gupta/courier-city) is an open-source 3D cel-shaded open-world browser game and transit simulator of 8 Indian cities built with Three.js and WebGL. You can walk on foot, drive an auto rickshaw with physics, ride local trains, and explore living city dioramas directly in the browser."
    },
    {
      id: 'battle-tanks',
      phrases: ['battle tanks', 'play battleship', 'tank game', 'play battle'],
      keywords: ['battleship', 'tank', 'tanks', 'phonk', 'playbattletanks'],
      weight: 5,
      answer:
        "Battle Tanks: Aggressive Phonk Edition (github.com/shubhransh-gupta/battle-tanks · Live: playbattletanks.vercel.app) is a high-performance 3D arcade tank combat simulator in the browser featuring drift physics, explosive ballistics, spatial audio, and phonk soundtracks."
    },
    {
      id: 'auradesk',
      phrases: ['live wallpaper', 'aura desk', 'lock screen engine'],
      keywords: ['auradesk', 'wallpaper', 'wallpapers'],
      weight: 5,
      answer:
        "AuraDesk (github.com/shubhransh-gupta/AuraDesk) is a free, open-source 4K Live Wallpaper, Screen Saver, and Lock Screen engine for macOS with 350+ built-in 4K wallpapers."
    },
    {
      id: 'jsonlens',
      phrases: ['json playground', 'json viewer', 'json lens'],
      keywords: ['jsonlens', 'json'],
      weight: 5,
      answer:
        "JSONLens (github.com/shubhransh-gupta/jsonlens) is a fast, private, local-first JSON playground for developers to paste, format, explore, and visualize JSON data."
    },
    {
      id: 'zip-swiftui',
      phrases: ['zip to swiftui', 'spreading aroma', 'xib to swiftui', 'zip swiftui'],
      keywords: ['xib', 'storyboard', 'aroma'],
      weight: 5,
      answer:
        "Spreading Aroma / Zip to SwiftUI (github.com/shubhransh-gupta/spreading-aroma) is a native macOS Xcode app that converts legacy .zip / .xib interface bundles directly into clean SwiftUI views, powered by PR Forge."
    },
    {
      id: 'games',
      phrases: ['what games', 'browser games', 'his games', 'created games'],
      keywords: ['game', 'games', 'play', 'simulator', 'simulators'],
      weight: 4,
      answer:
        "Shubhransh has built two open-source 3D browser games:\n• Courier City — 3D cel-shaded open-world transit simulator across 8 Indian cities (Three.js/WebGL).\n• Battle Tanks — 3D arcade tank combat simulator with drift physics & spatial audio (playbattletanks.vercel.app)."
    },
    {
      id: 'projects',
      phrases: ['key projects', 'his projects', 'what has he built', 'developer tools', 'published tools', 'all projects', 'side projects', 'his tools', 'open source tools'],
      keywords: ['project', 'projects', 'tools', 'tool', 'built', 'build', 'repo', 'repos', 'repository', 'repositories', 'apps', 'products'],
      weight: 3,
      answer:
        "Shubhransh publishes 100% free, open-source developer tools and 3D simulators, including:\n• ShubhranshProxy (Swift 6 macOS HTTP(S) proxy)\n• PR Forge (Issue-to-PR autonomous agent & GitHub Action)\n• Smoke Code (AI code reviewer & self-healing agent)\n• toknt (local-first AI token optimizer & proxy)\n• MirrorLock (Touch ID macOS lockscreen for AI agents)\n• AuraDesk (4K macOS live wallpaper engine)\n• JSONLens (private JSON visualizer)\n• Spreading Aroma / Zip to SwiftUI\n• Courier City & Battle Tanks (3D browser games)"
    },
    {
      id: 'skills',
      phrases: ['tech stack', 'programming languages', 'what stack', 'what technologies', 'architecture patterns', 'ios skills', 'design patterns'],
      keywords: ['skills', 'skill', 'stack', 'tech', 'technology', 'technologies', 'swift', 'swiftui', 'uikit', 'objective-c', 'python', 'cpp', 'c++', 'viper', 'mvvm', 'clean', 'spm', 'cocoapods', 'instruments', 'xctest', 'testing', 'architecture', 'xcode', 'profiler', 'leaks', 'memory'],
      weight: 3,
      answer:
        "Shubhransh's core engineering stack spans:\n• Native iOS & macOS: Swift 6 (strict concurrency, actors, @Sendable), SwiftUI, UIKit, Combine, GCD, Objective-C, C/C++\n• Architecture & Tooling: Clean Architecture, VIPER, MVVM-C, SPM modularization, CocoaPods, Swinject, Tuist, Fastlane\n• Performance & Quality: Instruments (Time Profiler, Allocations, Leaks, System Trace), XCTest, Swift Testing, snapshot testing\n• Systems & AI: Metal (MSL), MLX-Swift, CoreML, INT4/AWQ/GGUF quantization, Python, Three.js/WebGL."
    },
    {
      id: 'experience',
      phrases: [
        'how much experience', 'how many years', 'career experience', 'work experience',
        'career journey', 'work history', 'companies worked', 'where did he work',
        'where has he worked', 'past companies', 'coupang navi',
        'navi makemytrip', 'makemytrip and nuclei', 'experience across'
      ],
      keywords: ['experience', 'years', 'career', 'journey', 'timeline', 'history', 'companies', 'employer', 'employers', 'background', 'worked', 'tenure', 'jobs', 'roles'],
      weight: 4,
      answer:
        "Shubhransh has 5+ years of production engineering experience across 4 companies:\n• Coupang (2026 – Present) — Senior iOS Engineer (50M+ DAU, Swift 6 concurrency, SPM modularization)\n• Navi (May 2025 – Mar 2026) — SDE 2 (SceneDelegate, CoreSpotlight, Swinject, Best Innovative Project 2025)\n• MakeMyTrip (Jan 2024 – May 2025) — Senior Software Engineer / SDE-2 (Zero Cancellation Insurance, Unified Flights SDK, 120Hz SwiftUI)\n• Nuclei (May 2021 – Dec 2023) — iOS Developer / SDE-1 (PCI-DSS Tier-1 banking SDKs)"
    },
    {
      id: 'education',
      phrases: ['where did he study', 'which college', 'what degree', 'academic background', 'when did he graduate'],
      keywords: ['education', 'college', 'degree', 'university', 'bnmit', 'bnm', 'gpa', 'cgpa', 'study', 'studied', 'graduated', 'graduate', 'bachelor', 'school', 'computer science', 'gfg', 'geeksforgeeks'],
      weight: 4,
      answer:
        "Shubhransh earned his Bachelor of Engineering (B.E.) in Computer Science from B.N.M. Institute of Technology (BNMIT), Bengaluru (Aug 2017 – Jun 2021), graduating with an 8.45/10 GPA. He also ranked #1 at college level on GeeksforGeeks (2021) and received the Summer Championship Award (2018)."
    },
    {
      id: 'location',
      phrases: ['where is he based', 'where does he live', 'what city', 'what timezone', 'based in', 'time zone', 'where is shubhransh', 'located in'],
      keywords: ['location', 'located', 'city', 'country', 'bengaluru', 'bangalore', 'india', 'karnataka', 'timezone', 'ist'],
      weight: 4,
      answer:
        "Shubhransh Gupta is based in Bengaluru (Bangalore), Karnataka, India (IST · UTC+5:30). He collaborates closely with teams across India and global hubs."
    },
    {
      id: 'endorsements',
      phrases: ['what do colleagues say', 'peer reviews', 'colleague feedback', 'what managers say'],
      keywords: ['recommendation', 'recommendations', 'endorsement', 'endorsements', 'testimonial', 'testimonials', 'feedback', 'peer', 'peers', 'colleague', 'colleagues', 'review', 'reviews', 'manager'],
      weight: 4,
      answer:
        "You can read verified colleague and engineering lead endorsements from MakeMyTrip, Navi, Nuclei, and Coupang on the Endorsements page (recommendations.html) or directly on LinkedIn at linkedin.com/in/shubhransh-gupta."
    },
    {
      id: 'services',
      phrases: ['are tools free', 'tools free', 'free or paid', 'do you charge', 'consulting fee', 'how much do you charge', 'paid membership', 'pricing'],
      keywords: ['service', 'services', 'free', 'price', 'pricing', 'cost', 'charge', 'paid', 'fee', 'fees', 'consulting', 'freelance', 'hire', 'hiring', 'available', 'availability', 'open to work', 'opportunity', 'opportunities'],
      weight: 3,
      answer:
        "All of Shubhransh's published developer tools on the Services page — including ShubhranshProxy, PR Forge, Smoke Code, toknt, MirrorLock, AuraDesk, JSONLens, Courier City, and Battle Tanks — are 100% free and open-source. For engineering roles, architecture discussions, or collaborations, reach him directly at gupta.subhransh@gmail.com."
    },
    {
      id: 'contact',
      phrases: ['how to contact', 'how can i reach', 'get in touch', 'contact info', 'contact details', 'email address', 'download resume', 'view resume', 'social links'],
      keywords: ['contact', 'email', 'mail', 'gmail', 'reach', 'linkedin', 'github', 'medium', 'social', 'connect', 'resume', 'cv', 'pdf', 'download', 'message', 'dm'],
      weight: 4,
      answer:
        "You can reach Shubhransh Gupta directly:\n• Email: gupta.subhransh@gmail.com\n• LinkedIn: linkedin.com/in/shubhransh-gupta\n• GitHub: github.com/shubhransh-gupta\n• Medium: medium.com/@Shubhransh-Gupta\n• Resume (PDF): shubhransh.is-a.dev/assets/resume/Shubhransh-Gupta-Resume.pdf"
    },
    {
      id: 'who',
      phrases: ['who is shubhransh', 'who is he', 'who are you', 'tell me about him', 'tell me about shubhransh', 'about shubhransh', 'introduce yourself', 'who is subhransh', 'what does he do'],
      keywords: ['shubhransh', 'subhransh', 'gupta', 'bio', 'profile', 'summary', 'intro', 'introduction', 'portfolio'],
      weight: 2,
      answer:
        "Shubhransh Gupta is a Senior iOS Engineer & Mobile Architect at Coupang based in Bengaluru, India. With 5+ years of experience across Coupang, Navi, MakeMyTrip, and Nuclei, he has built consumer platforms serving 50M+ daily active users at 99.98% crash-free reliability, published multiple free open-source developer tools, and contributed upstream to Apple & Google toolchains."
    }
  ];

  // Legacy data-q key mapping for backwards compatibility
  const LEGACY_MAP = {
    scale: 'What scale and crash rates has Shubhransh managed?',
    concurrency: 'How does he handle Swift 6 strict concurrency?',
    ai: 'What on-device AI and Metal GPU work has he done?',
    oss: 'What are his upstream open-source contributions?',
    contact: 'How can I contact him or download his resume?'
  };

  function normalize(input) {
    return (input || '')
      .toLowerCase()
      .replace(/[^\w\s+#.-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getActiveLang(explicitLang) {
    if (explicitLang) return explicitLang;
    try {
      const saved = localStorage.getItem('lunar_lang');
      if (saved) return saved;
    } catch (e) {}
    return 'en';
  }

  function getUI(explicitLang) {
    const lang = getActiveLang(explicitLang);
    const pack = (window.LUNAR_ASK_I18N && window.LUNAR_ASK_I18N[lang]) || null;
    return {
      lang,
      title: (pack && pack.title) || 'Ask Shubhransh AI',
      subtitle: (pack && pack.subtitle) || 'Interactive portfolio assistant',
      placeholder: (pack && pack.placeholder) || 'Ask about Shubhransh...',
      greeting:
        (pack && pack.greeting) ||
        "Hi! I'm Shubhransh's assistant. Ask me anything about his experience at Coupang, Navi, MakeMyTrip, or Nuclei, his open-source tools, skills, education, or how to get in touch.",
      outOfDomain: (pack && pack.outOfDomain) || OUT_OF_DOMAIN_RESPONSE,
      faqs: (pack && pack.faqs) || FAQ_CHIPS
    };
  }

  function matchAnswer(rawQuery, explicitLang) {
    const lang = getActiveLang(explicitLang);
    const pack = (window.LUNAR_ASK_I18N && window.LUNAR_ASK_I18N[lang]) || null;
    const ood = (pack && pack.outOfDomain) || OUT_OF_DOMAIN_RESPONSE;

    const q = normalize(rawQuery);
    if (!q) return ood;

    const tokens = q.split(' ').filter(Boolean);
    const tokenSet = new Set(tokens);

    let bestEntry = null;
    let bestScore = 0;

    for (const entry of KNOWLEDGE_BASE) {
      let score = 0;

      // Exact phrase matches carry strongest signal
      if (entry.phrases) {
        for (const phrase of entry.phrases) {
          if (q.includes(phrase)) {
            score += 6 + entry.weight;
          }
        }
      }

      // Keyword token matches
      if (entry.keywords) {
        if (entry.exactOnly) {
          // Only match greetings/thanks when message is short so unrelated sentences don't falsely trigger
          if (tokens.length <= 4) {
            for (const kw of entry.keywords) {
              if (tokenSet.has(kw)) score += 3;
            }
          }
        } else {
          for (const kw of entry.keywords) {
            if (kw.includes(' ') || kw.includes('-') || kw.includes('.')) {
              if (q.includes(kw)) score += 3 + entry.weight * 0.5;
            } else if (tokenSet.has(kw)) {
              score += 2.5 + entry.weight * 0.4;
            } else if (kw.length >= 5 && q.includes(kw)) {
              score += 1.5;
            }
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    // If the user mentions 2 or more employers together, return the full career overview
    const companyHits = ['coupang', 'navi', 'makemytrip', 'mmt', 'nuclei'].filter((name) =>
      tokenSet.has(name)
    );
    if (companyHits.length >= 2) {
      if (pack && pack.answers && pack.answers.experience) return pack.answers.experience;
      const expEntry = KNOWLEDGE_BASE.find((entry) => entry.id === 'experience');
      if (expEntry) return expEntry.answer;
    }

    // Require clear portfolio relevance; otherwise return strict out-of-domain response
    if (!bestEntry || bestScore < 2.5) {
      return ood;
    }

    if (pack && pack.answers && pack.answers[bestEntry.id]) {
      return pack.answers[bestEntry.id];
    }
    return bestEntry.answer;
  }

  window.LUNAR_ASK_KB = {
    faqs: FAQ_CHIPS,
    legacyMap: LEGACY_MAP,
    match: matchAnswer,
    getUI: getUI,
    outOfDomain: OUT_OF_DOMAIN_RESPONSE
  };
})();
