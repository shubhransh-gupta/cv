/**
 * LUNAR ASK I18N — Localized UI, FAQ chips, and KB responses for Ask Shubhransh AI
 * Supports instant zero-API localized replies across active portfolio languages.
 */
(function () {
  'use strict';

  window.LUNAR_ASK_I18N = {
    kr: {
      title: '슈브란시 AI에게 질문하기',
      subtitle: '인터랙티브 포트폴리오 어시스턴트',
      placeholder: '슈브란시에 대해 물어보세요...',
      greeting: '안녕하세요! 슈브란시 굽타의 어시스턴트입니다. 쿠팡, Navi, MakeMyTrip, Nuclei 경력, 오픈소스 도구, 기술 스택, 학력 또는 연락처에 대해 무엇이든 물어보세요.',
      outOfDomain: '해당 질문은 제 범위를 벗어납니다. 슈브란시 굽타의 경력, 프로젝트, 오픈소스 기여, 기술 스택, 학력 또는 연락처에 대해 질문해 주세요.',
      faqs: [
        { q: 'What scale and crash rates has Shubhransh managed?', label: '⚡ 규모 & 지표' },
        { q: 'Tell me about his experience at Coupang, Navi, MakeMyTrip, and Nuclei.', label: '💼 경력 사항' },
        { q: 'What are his key projects and developer tools?', label: '🛠️ 프로젝트 & 도구' },
        { q: 'How does he handle Swift 6 strict concurrency?', label: '🛡️ Swift 6 동시성' },
        { q: 'What on-device AI and Metal GPU work has he done?', label: '🤖 온디바이스 AI & Metal' },
        { q: 'What are his upstream open-source contributions?', label: '🍏 오픈 소스 기여' },
        { q: 'Where did he study?', label: '🎓 학력' },
        { q: 'How can I contact him or download his resume?', label: '✉️ 연락처 & 이력서' }
      ],
      answers: {
        greeting: '안녕하세요! 슈브란시 굽타의 경력, 프로젝트, Swift & AI 작업, 오픈소스 기여, 학력 및 연락처에 대해 안내해 드립니다. 무엇이 궁금하신가요?',
        thanks: '도움이 되어 기쁩니다! 궁금한 점이 더 있거나 gupta.subhransh@gmail.com 으로 직접 연락해 주세요.',
        coupang: '슈브란시는 현재 쿠팡(Coupang) 시니어 iOS 엔지니어(2026 – 현재)로 재직 중입니다. 5,000만+ DAU 규모의 소비자 결제 플랫폼을 설계하고, Swift 6 엄격한 동시성(Sendable, 액터 격리)으로 데이터 레이스를 방지하며, 99.98% 무충돌 세션과 SPM 모듈화를 통한 CI 빌드 시간 40% 단축을 달성했습니다.',
        navi: 'Navi(SDE 2, 2025.05 – 2026.03)에서 SceneDelegate 마이그레이션, CoreSpotlight 검색 인덱싱, Swinject DI를 구축했으며, NPCI/SEBI 규제 문서를 LLM으로 분석하는 Cobalion AI 플랫폼으로 2025 해커톤 최고 혁신 프로젝트를 수상했습니다.',
        makemytrip: 'MakeMyTrip(SDE-2, 2024.01 – 2025.05)에서 SwiftUI 기반 Zero Cancellation/Free Date Change 보험 플로우, Unified Flights SDK(SPM/CocoaPods), 120Hz ProMotion 정렬/필터를 출시하고 iOS 포드를 리드했습니다.',
        nuclei: 'Nuclei(SDE-1, 2021.05 – 2023.12)에서 1금융권 상업은행에 통합된 PCI-DSS 준수 화이트라벨 뱅킹 SDK(계좌 이체, 스캔 & 결제, 디지털 온보딩)를 개발했습니다.',
        scale: '슈브란시는 쿠팡, Navi, MakeMyTrip, Nuclei에 걸쳐 일간 활성 사용자 5,000만+ 규모 플랫폼을 설계했으며, 99.98% 무충돌 세션 안정성과 CI 빌드 시간 40% 단축을 유지하고 있습니다.',
        concurrency: 'Swift 6 엄격한 동시성(액터 격리, @Sendable, TaskGroup, AsyncSequence)과 Instruments 프로파일링(Time Profiler, Allocations, Leaks, System Trace)으로 데이터 레이스와 메모리 누수를 근본적으로 제거합니다.',
        ai: 'MLX-Swift, Metal Shading Language(MSL), CoreML, ONNX Runtime Mobile, llama.cpp를 활용한 온디바이스 AI 및 INT4/INT8/AWQ/GGUF 양자화에 집중합니다. Apple의 ml-explore/mlx-swift에 PR #481, #467이 머지되었습니다.',
        oss: '주요 업스트림 오픈소스 기여:\n• Apple: ml-explore/mlx-swift (#481, #467), swift-openapi-runtime (#214), swift-argument-parser (#961), swift-protobuf (#2159)\n• Google & 생태계: google/osv-scanner (#3049), Kingfisher (#2618), Tuist (#15500), Fastlane (#30268, #30169), AxonCache (#57), Prebid iOS (#1395).',
        experience: '슈브란시는 4개 기업에서 5년 이상의 프로덕션 경력을 보유하고 있습니다:\n• 쿠팡 (2026 – 현재) — 시니어 iOS 엔지니어\n• Navi (2025.05 – 2026.03) — SDE 2\n• MakeMyTrip (2024.01 – 2025.05) — 시니어 소프트웨어 엔지니어 / SDE-2\n• Nuclei (2021.05 – 2023.12) — iOS 개발자 / SDE-1',
        projects: '슈브란시는 무료 오픈소스 개발자 도구와 3D 시뮬레이터를 공개합니다:\n• ShubhranshProxy (Swift 6 macOS HTTP(S) 프록시)\n• PR Forge (자율 PR 에이전트 & GitHub Action)\n• Smoke Code (AI 코드 리뷰어 & 자가 치유 에이전트)\n• toknt (로컬 토큰 최적화 프록시)\n• MirrorLock, AuraDesk, JSONLens, Spreading Aroma\n• Courier City & Battle Tanks (3D 브라우저 게임)',
        education: '인도 벵갈루루 B.N.M. Institute of Technology(BNMIT)에서 컴퓨터 공학 학사(2017.08 – 2021.06, 학점 8.45/10)를 취득했으며, 2021년 교내 GeeksforGeeks 1위를 기록했습니다.',
        location: '슈브란시 굽타는 인도 카르나타카주 벵갈루루(IST · UTC+5:30)에 거주하며 글로벌 팀과 협업하고 있습니다.',
        services: 'Services 페이지의 모든 개발자 도구(ShubhranshProxy, PR Forge, Smoke Code, toknt, MirrorLock, AuraDesk, JSONLens, Courier City, Battle Tanks)는 100% 무료 오픈소스입니다. 협업 문의: gupta.subhransh@gmail.com',
        contact: '슈브란시 굽타 연락처:\n• 이메일: gupta.subhransh@gmail.com\n• LinkedIn: linkedin.com/in/shubhransh-gupta\n• GitHub: github.com/shubhransh-gupta\n• Medium: medium.com/@Shubhransh-Gupta\n• 이력서(PDF): shubhransh.is-a.dev/assets/resume/Shubhransh-Gupta-Resume.pdf',
        who: '슈브란시 굽타는 쿠팡의 시니어 iOS 엔지니어 & 모바일 아키텍트(벵갈루루)입니다. 5년+ 경력, 5,000만+ DAU, 99.98% 무충돌 안정성, Apple & Google 오픈소스 기여자입니다.'
      }
    },

    hi: {
      title: 'शुभ्रांश AI से पूछें',
      subtitle: 'इंटरैक्टिव पोर्टफोलियो असिस्टेंट',
      placeholder: 'शुभ्रांश के बारे में पूछें...',
      greeting: 'नमस्ते! मैं शुभ्रांश गुप्ता का असिस्टेंट हूँ। आप Coupang, Navi, MakeMyTrip, Nuclei के अनुभव, ओपन-सोर्स टूल, स्किल्स, शिक्षा या संपर्क के बारे में कुछ भी पूछ सकते हैं।',
      outOfDomain: 'यह प्रश्न मेरे क्षेत्र से बाहर है। कृपया शुभ्रांश गुप्ता के करियर, प्रोजेक्ट, ओपन-सोर्स योगदान, शिक्षा या संपर्क से संबंधित प्रश्न पूछें।',
      faqs: [
        { q: 'What scale and crash rates has Shubhransh managed?', label: '⚡ स्केल और मेट्रिक्स' },
        { q: 'Tell me about his experience at Coupang, Navi, MakeMyTrip, and Nuclei.', label: '💼 करियर अनुभव' },
        { q: 'What are his key projects and developer tools?', label: '🛠️ प्रोजेक्ट और टूल' },
        { q: 'How does he handle Swift 6 strict concurrency?', label: '🛡️ Swift 6 कॉनकरेंसी' },
        { q: 'What on-device AI and Metal GPU work has he done?', label: '🤖 ऑन-डिवाइस AI' },
        { q: 'What are his upstream open-source contributions?', label: '🍏 ओपन सोर्स योगदान' },
        { q: 'Where did he study?', label: '🎓 शिक्षा' },
        { q: 'How can I contact him or download his resume?', label: '✉️ संपर्क और रिज़्यूमे' }
      ],
      answers: {
        greeting: 'नमस्ते! मैं शुभ्रांश गुप्ता के अनुभव, प्रोजेक्ट, Swift/AI कार्य, ओपन-सोर्स योगदान और संपर्क की जानकारी दे सकता हूँ। आप क्या जानना चाहते हैं?',
        thanks: 'मदद करके खुशी हुई! किसी भी अन्य प्रश्न के लिए पूछें या gupta.subhransh@gmail.com पर ईमेल करें।',
        coupang: 'शुभ्रांश वर्तमान में Coupang में सीनियर iOS इंजीनियर (2026 – वर्तमान) हैं। वे 50M+ DAU चेकआउट प्लेटफॉर्म, Swift 6 सख्त कॉनकरेंसी, 99.98% क्रैश-फ्री स्थिरता और SPM मॉड्यूलराइज़ेशन (40% तेज़ CI बिल्ड) संभालते हैं।',
        navi: 'Navi (SDE 2, मई 2025 – मार्च 2026) में उन्होंने SceneDelegate माइग्रेशन, CoreSpotlight इंडेक्सिंग, Swinject DI किया और Cobalion AI प्लेटफॉर्म के लिए बेस्ट इनोवेटिव प्रोजेक्ट 2025 जीता।',
        makemytrip: 'MakeMyTrip (SDE-2, जनवरी 2024 – मई 2025) में उन्होंने Zero Cancellation बीमा, Unified Flights SDK (SPM/CocoaPods) और 120Hz SwiftUI Sort & Filter शिप किया।',
        nuclei: 'Nuclei (SDE-1, मई 2021 – दिसंबर 2023) में उन्होंने शीर्ष बैंकों के लिए PCI-DSS बैंकिंग SDK (Fund Transfer, Scan & Pay, Digital Onboarding) बनाए।',
        scale: 'शुभ्रांश ने 50M+ दैनिक सक्रिय यूज़र वाले प्लेटफॉर्म संभाले हैं और 99.98% क्रैश-फ्री सेशन व 40% तेज़ CI बिल्ड बनाए रखा है।',
        concurrency: 'वे Swift 6 सख्त कॉनकरेंसी (actors, @Sendable, TaskGroup) और Instruments प्रोफाइलिंग से डेटा रेस व मेमोरी लीक खत्म करते हैं।',
        ai: 'वे MLX-Swift, Metal (MSL), CoreML और ऑन-डिवाइस LLM क्वांटाइज़ेशन पर काम करते हैं। Apple के mlx-swift में उनके PR #481 और #467 मर्ज हुए हैं।',
        oss: 'प्रमुख अपस्ट्रीम मर्ज:\n• Apple: mlx-swift (#481, #467), swift-openapi-runtime (#214), swift-argument-parser (#961), swift-protobuf (#2159)\n• Google और अन्य: osv-scanner (#3049), Kingfisher (#2618), Tuist (#15500), Fastlane (#30268, #30169)।',
        experience: 'शुभ्रांश के पास 4 कंपनियों में 5+ वर्षों का अनुभव है:\n• Coupang (2026 – वर्तमान) — सीनियर iOS इंजीनियर\n• Navi (मई 2025 – मार्च 2026) — SDE 2\n• MakeMyTrip (जनवरी 2024 – मई 2025) — SDE-2\n• Nuclei (मई 2021 – दिसंबर 2023) — SDE-1',
        projects: 'प्रमुख फ्री ओपन-सोर्स टूल: ShubhranshProxy, PR Forge, Smoke Code, toknt, MirrorLock, AuraDesk, JSONLens, Spreading Aroma, Courier City और Battle Tanks।',
        education: 'B.N.M. Institute of Technology (BNMIT), बेंगलुरु से कंप्यूटर साइंस में B.E. (2017–2021, 8.45/10 GPA)।',
        location: 'शुभ्रांश गुप्ता बेंगलुरु, कर्नाटक, भारत (IST · UTC+5:30) में स्थित हैं।',
        services: 'सभी प्रकाशित डेवलपर टूल 100% मुफ्त और ओपन-सोर्स हैं। संपर्क: gupta.subhransh@gmail.com',
        contact: 'संपर्क सूत्र:\n• ईमेल: gupta.subhransh@gmail.com\n• LinkedIn: linkedin.com/in/shubhransh-gupta\n• GitHub: github.com/shubhransh-gupta\n• Medium: medium.com/@Shubhransh-Gupta\n• रिज़्यूमे: shubhransh.is-a.dev/assets/resume/Shubhransh-Gupta-Resume.pdf',
        who: 'शुभ्रांश गुप्ता Coupang में सीनियर iOS इंजीनियर और मोबाइल आर्किटेक्ट हैं (बेंगलुरु, 5+ वर्ष अनुभव, 50M+ DAU, 99.98% क्रैश-फ्री)।'
      }
    },

    fr: {
      title: 'Demander à Shubhransh IA',
      subtitle: 'Assistant interactif du portfolio',
      placeholder: 'Posez une question sur Shubhransh...',
      greeting: "Bonjour ! Je suis l'assistant de Shubhransh Gupta. Posez-moi des questions sur son expérience chez Coupang, Navi, MakeMyTrip ou Nuclei, ses outils open-source, ses compétences ou son contact.",
      outOfDomain: 'Cette question est hors de mon domaine. Veuillez poser des questions liées à Shubhransh Gupta (expérience, projets, open source, formation ou contact).',
      faqs: [
        { q: 'What scale and crash rates has Shubhransh managed?', label: '⚡ Échelle & métriques' },
        { q: 'Tell me about his experience at Coupang, Navi, MakeMyTrip, and Nuclei.', label: '💼 Expérience' },
        { q: 'What are his key projects and developer tools?', label: '🛠️ Projets & outils' },
        { q: 'How does he handle Swift 6 strict concurrency?', label: '🛡️ Concurrence Swift 6' },
        { q: 'What on-device AI and Metal GPU work has he done?', label: '🤖 IA embarquée & Metal' },
        { q: 'What are his upstream open-source contributions?', label: '🍏 Open source' },
        { q: 'Where did he study?', label: '🎓 Formation' },
        { q: 'How can I contact him or download his resume?', label: '✉️ Contact & CV' }
      ],
      answers: {
        greeting: "Bonjour ! Je peux répondre aux questions sur le parcours, les projets, Swift 6, l'IA embarquée et les coordonnées de Shubhransh Gupta.",
        thanks: 'Avec plaisir ! N’hésitez pas à poser d’autres questions ou à écrire à gupta.subhransh@gmail.com.',
        coupang: 'Shubhransh est actuellement Ingénieur iOS Senior chez Coupang (2026 – Présent) : 50M+ DAU, concurrence stricte Swift 6, 99,98% sans crash et -40% de temps de build CI via SPM.',
        experience: '5+ ans d’expérience dans 4 entreprises :\n• Coupang (2026 – Présent) — Ingénieur iOS Senior\n• Navi (2025 – 2026) — SDE 2\n• MakeMyTrip (2024 – 2025) — SDE-2\n• Nuclei (2021 – 2023) — SDE-1',
        contact: 'Contacter Shubhransh Gupta :\n• Email : gupta.subhransh@gmail.com\n• LinkedIn : linkedin.com/in/shubhransh-gupta\n• GitHub : github.com/shubhransh-gupta\n• Medium : medium.com/@Shubhransh-Gupta\n• CV : shubhransh.is-a.dev/assets/resume/Shubhransh-Gupta-Resume.pdf',
        who: 'Shubhransh Gupta est Ingénieur iOS Senior & Architecte Mobile chez Coupang (Bengaluru), avec 5+ ans d’expérience et des contributions open source chez Apple & Google.'
      }
    },

    es: {
      title: 'Preguntar a Shubhransh IA',
      subtitle: 'Asistente interactivo del portafolio',
      placeholder: 'Pregunta sobre Shubhransh...',
      greeting: '¡Hola! Soy el asistente de Shubhransh Gupta. Pregúntame sobre su experiencia en Coupang, Navi, MakeMyTrip o Nuclei, sus herramientas open source, habilidades, educación o contacto.',
      outOfDomain: 'Esa pregunta está fuera de mi dominio. Por favor pregunta sobre Shubhransh Gupta: su experiencia, proyectos, open source, educación o contacto.',
      faqs: [
        { q: 'What scale and crash rates has Shubhransh managed?', label: '⚡ Escala y métricas' },
        { q: 'Tell me about his experience at Coupang, Navi, MakeMyTrip, and Nuclei.', label: '💼 Experiencia' },
        { q: 'What are his key projects and developer tools?', label: '🛠️ Proyectos y herramientas' },
        { q: 'How does he handle Swift 6 strict concurrency?', label: '🛡️ Swift 6' },
        { q: 'What on-device AI and Metal GPU work has he done?', label: '🤖 IA en dispositivo' },
        { q: 'What are his upstream open-source contributions?', label: '🍏 Open source' },
        { q: 'Where did he study?', label: '🎓 Educación' },
        { q: 'How can I contact him or download his resume?', label: '✉️ Contacto y CV' }
      ],
      answers: {
        greeting: '¡Hola! Puedo responder sobre la carrera, proyectos, Swift 6, IA y contacto de Shubhransh Gupta.',
        thanks: '¡Con gusto! Puedes escribirle directamente a gupta.subhransh@gmail.com.',
        experience: '5+ años de experiencia en 4 empresas:\n• Coupang (2026 – Presente) — Ingeniero Senior iOS\n• Navi (2025 – 2026) — SDE 2\n• MakeMyTrip (2024 – 2025) — SDE-2\n• Nuclei (2021 – 2023) — SDE-1',
        contact: 'Contacto:\n• Email: gupta.subhransh@gmail.com\n• LinkedIn: linkedin.com/in/shubhransh-gupta\n• GitHub: github.com/shubhransh-gupta\n• Medium: medium.com/@Shubhransh-Gupta\n• CV: shubhransh.is-a.dev/assets/resume/Shubhransh-Gupta-Resume.pdf'
      }
    },

    de: {
      title: 'Shubhransh KI fragen',
      subtitle: 'Interaktiver Portfolio-Assistent',
      placeholder: 'Frage zu Shubhransh...',
      greeting: 'Hallo! Ich bin Shubhransh Guptas Assistent. Frag mich zu seiner Erfahrung bei Coupang, Navi, MakeMyTrip oder Nuclei, seinen Open-Source-Tools, Skills, Studium oder Kontakt.',
      outOfDomain: 'Diese Frage liegt außerhalb meines Bereichs. Bitte stelle Fragen zu Shubhransh Gupta.',
      faqs: [
        { q: 'What scale and crash rates has Shubhransh managed?', label: '⚡ Skalierung & Metriken' },
        { q: 'Tell me about his experience at Coupang, Navi, MakeMyTrip, and Nuclei.', label: '💼 Erfahrung' },
        { q: 'What are his key projects and developer tools?', label: '🛠️ Projekte & Tools' },
        { q: 'How does he handle Swift 6 strict concurrency?', label: '🛡️ Swift 6' },
        { q: 'What on-device AI and Metal GPU work has he done?', label: '🤖 On-Device-KI' },
        { q: 'What are his upstream open-source contributions?', label: '🍏 Open Source' },
        { q: 'Where did he study?', label: '🎓 Studium' },
        { q: 'How can I contact him or download his resume?', label: '✉️ Kontakt & CV' }
      ],
      answers: {
        greeting: 'Hallo! Ich beantworte gerne Fragen zu Shubhransh Guptas Werdegang, Projekten, Open-Source-Beiträgen und Kontakt.',
        thanks: 'Gerne! Erreichbar unter gupta.subhransh@gmail.com.',
        experience: '5+ Jahre Erfahrung in 4 Unternehmen:\n• Coupang (2026 – Heute) — Senior iOS Engineer\n• Navi (2025 – 2026) — SDE 2\n• MakeMyTrip (2024 – 2025) — SDE-2\n• Nuclei (2021 – 2023) — SDE-1',
        contact: 'Kontakt:\n• E-Mail: gupta.subhransh@gmail.com\n• LinkedIn: linkedin.com/in/shubhransh-gupta\n• GitHub: github.com/shubhransh-gupta\n• Medium: medium.com/@Shubhransh-Gupta'
      }
    },

    ja: {
      title: 'シュブランシュ AI に質問',
      subtitle: 'インタラクティブ・ポートフォリオアシスタント',
      placeholder: 'シュブランシュについて質問...',
      greeting: 'こんにちは！シュブランシュ・グプタのアシスタントです。Coupang、Navi、MakeMyTrip、Nucleiでの経歴、オープンソースツール、スキル、連絡先など何でも質問してください。',
      outOfDomain: 'その質問は対象外です。シュブランシュ・グプタの経歴・プロジェクト・学歴・連絡先について質問してください。',
      faqs: [
        { q: 'What scale and crash rates has Shubhransh managed?', label: '⚡ 規模と指標' },
        { q: 'Tell me about his experience at Coupang, Navi, MakeMyTrip, and Nuclei.', label: '💼 職務経歴' },
        { q: 'What are his key projects and developer tools?', label: '🛠️ プロジェクト' },
        { q: 'How does he handle Swift 6 strict concurrency?', label: '🛡️ Swift 6' },
        { q: 'What on-device AI and Metal GPU work has he done?', label: '🤖 オンデバイスAI' },
        { q: 'What are his upstream open-source contributions?', label: '🍏 OSS貢献' },
        { q: 'Where did he study?', label: '🎓 学歴' },
        { q: 'How can I contact him or download his resume?', label: '✉️ 連絡先' }
      ],
      answers: {
        greeting: 'こんにちは！経歴・プロジェクト・OSS貢献・連絡先についてお答えします。',
        thanks: 'お役に立てて光栄です！直接のご連絡は gupta.subhransh@gmail.com まで。',
        experience: '4社で5年以上の実務経験があります:\n• Coupang (2026 – 現在) — シニアiOSエンジニア\n• Navi (2025 – 2026) — SDE 2\n• MakeMyTrip (2024 – 2025) — SDE-2\n• Nuclei (2021 – 2023) — SDE-1',
        contact: '連絡先:\n• Email: gupta.subhransh@gmail.com\n• LinkedIn: linkedin.com/in/shubhransh-gupta\n• GitHub: github.com/shubhransh-gupta\n• Medium: medium.com/@Shubhransh-Gupta'
      }
    },

    zh: {
      title: '向 Shubhransh AI 提问',
      subtitle: '交互式作品集助手',
      placeholder: '询问关于 Shubhransh 的任何问题...',
      greeting: '你好！我是 Shubhransh Gupta 的助手。你可以询问他在 Coupang、Navi、MakeMyTrip、Nuclei 的经历、开源工具、技能、教育背景或联系方式。',
      outOfDomain: '该问题超出我的回答范围。请询问与 Shubhransh Gupta 相关的经历、项目、开源贡献或联系方式。',
      faqs: [
        { q: 'What scale and crash rates has Shubhransh managed?', label: '⚡ 规模与指标' },
        { q: 'Tell me about his experience at Coupang, Navi, MakeMyTrip, and Nuclei.', label: '💼 工作经历' },
        { q: 'What are his key projects and developer tools?', label: '🛠️ 项目与工具' },
        { q: 'How does he handle Swift 6 strict concurrency?', label: '🛡️ Swift 6 并发' },
        { q: 'What on-device AI and Metal GPU work has he done?', label: '🤖 端侧 AI & Metal' },
        { q: 'What are his upstream open-source contributions?', label: '🍏 开源贡献' },
        { q: 'Where did he study?', label: '🎓 教育背景' },
        { q: 'How can I contact him or download his resume?', label: '✉️ 联系方式' }
      ],
      answers: {
        greeting: '你好！我可以回答关于 Shubhransh Gupta 的工作经历、项目、Swift 6、端侧 AI 与联系方式的问题。',
        thanks: '很高兴帮到你！欢迎发送邮件至 gupta.subhransh@gmail.com。',
        experience: '拥有 4 家公司 5+ 年生产环境经验：\n• Coupang (2026 – 至今) — 资深 iOS 工程师\n• Navi (2025 – 2026) — SDE 2\n• MakeMyTrip (2024 – 2025) — SDE-2\n• Nuclei (2021 – 2023) — SDE-1',
        contact: '联系方式：\n• 邮箱：gupta.subhransh@gmail.com\n• LinkedIn：linkedin.com/in/shubhransh-gupta\n• GitHub：github.com/shubhransh-gupta\n• Medium：medium.com/@Shubhransh-Gupta'
      }
    }
  };
})();
