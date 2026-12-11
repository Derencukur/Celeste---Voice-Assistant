export interface VoiceUiStrings {
  kicker: string;
  heading: string;
  startVoice: string;
  endVoice: string;
  connecting: string;
  mute: string;
  unmute: string;
  youLabel: string;
  composingReply: string;
  inputPlaceholderLive: string;
  inputPlaceholderIdle: string;
  statusText: {
    idle: string;
    connecting: string;
    reconnecting: string;
    listening: string;
    speaking: string;
    muted: string;
    error: string;
  };
}

export interface LanguageOption {
  code: string;
  label: string;
  nativeName: string;
  greetingCue: string;
  switchDirective: string;
  welcomeLine: string;
  starters: string[];
  ui: VoiceUiStrings;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    label: 'English',
    nativeName: 'English',
    greetingCue:
      'Please introduce yourself briefly in English as Céleste, Deren Çukur’s voice concierge, and invite the visitor to ask about her profile. Spell her name Deren Çukur in text and pronounce it with Turkish phonetics.',
    switchDirective:
      'Please switch strictly to English from now on, and briefly greet me in English.',
    welcomeLine:
      'Hello, I am Céleste, Deren Çukur’s voice concierge. Ask me anything about her communications background, experience, or alternance availability.',
    starters: [
      'Tell me about Deren’s alternance availability.',
      'What did she do at TÜSİAD in Brussels?',
      'Which languages does Deren speak?',
      'Tell me about her Master’s at Sup de Pub.',
    ],
    ui: {
      kicker: 'Multilingual Voice Concierge',
      heading: 'Speak with Céleste',
      startVoice: 'Start Voice',
      endVoice: 'End Voice',
      connecting: 'Connecting…',
      mute: 'Mute',
      unmute: 'Unmute',
      youLabel: 'You',
      composingReply: 'Composing reply…',
      inputPlaceholderLive: 'Speak or type to Céleste in English…',
      inputPlaceholderIdle: 'Ask Céleste in English…',
      statusText: {
        idle: 'Ready for conversation',
        connecting: 'Connecting to live voice…',
        reconnecting: 'Reconnecting live voice…',
        listening: 'Listening to you',
        speaking: 'Céleste is speaking',
        muted: 'Microphone muted',
        error: 'Connection interrupted',
      },
    },
  },
  {
    code: 'tr',
    label: 'Turkish',
    nativeName: 'Türkçe',
    greetingCue:
      'Lütfen kendini kısaca Deren Çukur’un sesli asistanı Céleste olarak Türkçe tanıt ve ziyaretçiyi Deren hakkında soru sormaya davet et.',
    switchDirective:
      'Bundan sonra yalnızca Türkçe konuş ve lütfen beni kısaca Türkçe selamla.',
    welcomeLine:
      'Merhaba, ben Deren Çukur’un sesli asistanı Céleste. İletişim ve medya stratejisi eğitimi, iş deneyimleri ve alternance uygunluğu hakkında sorularınızı yanıtlayabilirim.',
    starters: [
      'Deren’in alternance çalışma düzeni nedir?',
      'Brüksel’deki TÜSİAD stajında neler yaptı?',
      'Çukur & Partners deneyimini özetler misin?',
      'Hangi dilleri konuşuyor?',
    ],
    ui: {
      kicker: 'Çok Dilli Sesli Asistan',
      heading: 'Céleste ile Konuşun',
      startVoice: 'Sesi Başlat',
      endVoice: 'Bitir',
      connecting: 'Bağlanıyor…',
      mute: 'Sessize Al',
      unmute: 'Sesi Aç',
      youLabel: 'Siz',
      composingReply: 'Yanıt hazırlanıyor…',
      inputPlaceholderLive: 'Céleste ile Türkçe konuşun veya yazın…',
      inputPlaceholderIdle: 'Céleste’e Türkçe bir soru sorun…',
      statusText: {
        idle: 'Konuşmaya hazır',
        connecting: 'Canlı sese bağlanıyor…',
        reconnecting: 'Yeniden bağlanıyor…',
        listening: 'Sizi dinliyor',
        speaking: 'Céleste konuşuyor',
        muted: 'Mikrofon sessizde',
        error: 'Bağlantı kesildi',
      },
    },
  },
  {
    code: 'fr',
    label: 'French',
    nativeName: 'Français',
    greetingCue:
      'Présente-toi brièvement en français en tant que Céleste, la concierge vocale de Deren Çukur, et invite le visiteur à poser ses questions. Écris toujours Deren Çukur dans le texte tout en prononçant son nom à la turque à l’oral.',
    switchDirective:
      'Passez désormais uniquement au français et saluez-moi brièvement en français.',
    welcomeLine:
      'Bonjour, je suis Céleste, la concierge vocale de Deren Çukur. Je me ferai un plaisir de vous présenter son parcours et sa recherche d’alternance.',
    starters: [
      'Quel est le rythme d’alternance de Deren ?',
      'Parlez-moi de son stage chez TÜSİAD à Bruxelles.',
      'Quelle formation suit-elle à Sup de Pub Paris ?',
      'Quelles sont ses compétences en communication ?',
    ],
    ui: {
      kicker: 'Concierge Vocale Multilingue',
      heading: 'Parler avec Céleste',
      startVoice: 'Démarrer',
      endVoice: 'Terminer',
      connecting: 'Connexion…',
      mute: 'Couper micro',
      unmute: 'Réactiver',
      youLabel: 'Vous',
      composingReply: 'Rédaction de la réponse…',
      inputPlaceholderLive: 'Parlez ou écrivez à Céleste en français…',
      inputPlaceholderIdle: 'Posez une question à Céleste en français…',
      statusText: {
        idle: 'Prête à échanger',
        connecting: 'Connexion à la voix en direct…',
        reconnecting: 'Reconnexion en cours…',
        listening: 'À votre écoute',
        speaking: 'Céleste vous répond',
        muted: 'Micro coupé',
        error: 'Connexion interrompue',
      },
    },
  },
  {
    code: 'es',
    label: 'Spanish',
    nativeName: 'Español',
    greetingCue:
      'Por favor preséntate brevemente en español como Céleste, la asistente de voz de Deren Çukur, e invita al visitante a preguntar sobre su perfil. Escribe siempre Deren Çukur y pronuncia su nombre en turco al hablar.',
    switchDirective:
      'A partir de ahora responde únicamente en español y salúdame brevemente en español.',
    welcomeLine:
      'Hola, soy Céleste, la asistente de voz de Deren Çukur. Pregúntame sobre su perfil en comunicación y estrategia de medios, su experiencia o su disponibilidad.',
    starters: [
      '¿Cuál es la disponibilidad de alternancia de Deren?',
      '¿Qué hizo en TÜSİAD en Bruselas?',
      '¿Qué idiomas domina Deren?',
      'Cuéntame sobre su máster en París.',
    ],
    ui: {
      kicker: 'Asistente de Voz Multilingüe',
      heading: 'Habla con Céleste',
      startVoice: 'Iniciar Voz',
      endVoice: 'Finalizar',
      connecting: 'Conectando…',
      mute: 'Silenciar',
      unmute: 'Activar',
      youLabel: 'Tú',
      composingReply: 'Escribiendo respuesta…',
      inputPlaceholderLive: 'Habla o escribe a Céleste en español…',
      inputPlaceholderIdle: 'Pregunta a Céleste en español…',
      statusText: {
        idle: 'Lista para conversar',
        connecting: 'Conectando voz en directo…',
        reconnecting: 'Reconectando voz en directo…',
        listening: 'Escuchándote',
        speaking: 'Céleste está hablando',
        muted: 'Micrófono silenciado',
        error: 'Conexión interrumpida',
      },
    },
  },
  {
    code: 'zh',
    label: 'Chinese',
    nativeName: '中文',
    greetingCue:
      '请用中文简短地自我介绍，你是 Deren Çukur 的语音助理 Céleste，并邀请访客了解她的个人履历。文字中请保留 Deren Çukur 的拼写，口语中请按土耳其语发音读出她的名字。',
    switchDirective: '从现在开始请只用中文交流，并用中文简短问候我。',
    welcomeLine:
      '您好，我是 Deren Çukur 的语音助理 Céleste。欢迎向我了解她在传播与媒体战略、公共关系方面的经历以及法国半工半读安排。',
    starters: [
      '请介绍一下 Deren 的法国半工半读时间安排。',
      '她在布鲁塞尔 TÜSİAD 实习期间负责什么？',
      '她在巴黎 Sup de Pub 学习什么专业？',
      '她掌握哪些语言？',
    ],
    ui: {
      kicker: '多语言语音助理',
      heading: '与 Céleste 对话',
      startVoice: '开始语音',
      endVoice: '结束通话',
      connecting: '连接中…',
      mute: '静音',
      unmute: '取消静音',
      youLabel: '您',
      composingReply: '正在回复…',
      inputPlaceholderLive: '请用中文向 Céleste 说话或输入文字…',
      inputPlaceholderIdle: '用中文向 Céleste 提问…',
      statusText: {
        idle: '准备就绪',
        connecting: '正在连接实时语音…',
        reconnecting: '正在重新连接…',
        listening: '正在聆听',
        speaking: 'Céleste 正在说话',
        muted: '麦克风已静音',
        error: '连接已中断',
      },
    },
  },
  {
    code: 'ko',
    label: 'Korean',
    nativeName: '한국어',
    greetingCue:
      '한국어로 간단히 자기소개를 해주세요. 당신은 Deren Çukur의 음성 컨시어지 Céleste입니다. 방문객에게 Deren에 대해 질문하도록 안내해 주세요. 텍스트에는 Deren Çukur로 표기하고 말할 때는 터키어 발음으로 정확히 발음하세요.',
    switchDirective: '지금부터는 한국어로만 대화해 주시고, 한국어로 간단히 인사해 주세요.',
    welcomeLine:
      '안녕하세요, Deren Çukur의 음성 컨시어지 Céleste입니다. 커뮤니케이션 및 미디어 전략 전공과 경력, 프랑스 알테르낭스 일정에 대해 무엇이든 물어보세요.',
    starters: [
      'Deren의 알테르낭스 근무 일정이 어떻게 되나요?',
      '브뤼셀 TÜSİAD 인턴십에서는 어떤 일을 했나요?',
      '파리 Sup de Pub 석사 과정을 소개해 주세요.',
      '구사할 수 있는 언어는 무엇인가요?',
    ],
    ui: {
      kicker: '다국어 음성 컨시어지',
      heading: 'Céleste와 대화하기',
      startVoice: '음성 시작',
      endVoice: '종료',
      connecting: '연결 중…',
      mute: '음소거',
      unmute: '음소거 해제',
      youLabel: '나',
      composingReply: '답변 작성 중…',
      inputPlaceholderLive: 'Céleste에게 한국어로 말하거나 입력하세요…',
      inputPlaceholderIdle: 'Céleste에게 한국어로 질문하세요…',
      statusText: {
        idle: '대화 준비 완료',
        connecting: '실시간 음성에 연결 중…',
        reconnecting: '다시 연결 중…',
        listening: '듣고 있습니다',
        speaking: 'Céleste가 말하는 중',
        muted: '마이크 음소거됨',
        error: '연결이 중단되었습니다',
      },
    },
  },
  {
    code: 'pt',
    label: 'Portuguese',
    nativeName: 'Português',
    greetingCue:
      'Por favor apresente-se brevemente em português como Céleste, a assistente de voz de Deren Çukur, e convide o visitante a perguntar sobre o perfil dela. Escreva sempre Deren Çukur no texto e pronuncie o nome em turco ao falar.',
    switchDirective:
      'A partir de agora fale exclusivamente em português e cumprimente-me brevemente em português.',
    welcomeLine:
      'Olá, sou Céleste, a assistente de voz de Deren Çukur. Pergunte-me sobre a sua formação em comunicação e estratégia de mídia, experiências e disponibilidade.',
    starters: [
      'Qual é o ritmo de alternância da Deren?',
      'Fale sobre o estágio dela na TÜSİAD em Bruxelas.',
      'Como foi a experiência dela no Brasil pelo Rotary?',
      'Quais idiomas a Deren fala?',
    ],
    ui: {
      kicker: 'Assistente de Voz Multilíngue',
      heading: 'Fale com Céleste',
      startVoice: 'Iniciar Voz',
      endVoice: 'Encerrar',
      connecting: 'Conectando…',
      mute: 'Silenciar',
      unmute: 'Ativar Som',
      youLabel: 'Você',
      composingReply: 'Escrevendo resposta…',
      inputPlaceholderLive: 'Fale ou digite para Céleste em português…',
      inputPlaceholderIdle: 'Pergunte à Céleste em português…',
      statusText: {
        idle: 'Pronta para conversar',
        connecting: 'Conectando voz ao vivo…',
        reconnecting: 'Reconectando voz ao vivo…',
        listening: 'Ouvindo você',
        speaking: 'Céleste está falando',
        muted: 'Microfone silenciado',
        error: 'Conexão interrompida',
      },
    },
  },
];

export type CvLanguage = 'en' | 'fr';

export const DEREN_PROFILE = {
  fullName: 'Deren Çukur',
  assistantName: 'Céleste',
  headline: 'Marketing · Communication · Media',
  location: 'Levallois-Perret, Paris',
  phone: '+33 7 87 46 33 81',
  email: 'cukur.deren@gmail.com',
  alternance: '1 week at school / 2 weeks in company',
  cvPdfs: {
    en: {
      code: 'en' as CvLanguage,
      label: 'English CV',
      subtitle: 'Version 11.2026 · English',
      path: `${import.meta.env.BASE_URL}assets/aistudio/Deren_Cukur_CV_11.2026_english_ecd24ba8.pdf`,
      downloadName: 'Deren_Cukur_CV_11.2026_English.pdf',
    },
    fr: {
      code: 'fr' as CvLanguage,
      label: 'French CV',
      subtitle: 'Version 11.2026 · Français',
      path: `${import.meta.env.BASE_URL}assets/aistudio/Deren_Cukur_CV_11.2026_french_dfb675bb.pdf`,
      downloadName: 'Deren_Cukur_CV_11.2026_French.pdf',
    },
  },
  profileSummary:
    'Multilingual and multicultural Master’s student with a background in literature, cultural studies and international business. Having published online fiction that attracted several thousand readers, I am currently writing my first novel. Combining creativity, analytical thinking and an international perspective, my career interests focus on publishing, media, digital, advertising, creative industries and retail, while remaining open to corporate opportunities.',
  experiences: [
    {
      index: '01.',
      organization: 'Çukur & Partners Law Firm',
      location: 'Turkey · Remote, part time',
      period: '2023–2025',
      role: 'Marketing & International Business Development Assistant',
      highlights: [
        'Conducted market research and gathered information on potential international clients.',
        'Supported client presentations, website content updates and international legal events.',
      ],
    },
    {
      index: '02.',
      organization: 'Çukur & Partners Law Firm',
      location: 'Turkey · Remote, part time',
      period: '2023–2026',
      role: 'HR, Academy & CSR Assistant',
      highlights: [
        'Supported candidate correspondence, interview scheduling, LinkedIn job postings and onboarding.',
        'Assisted with mentoring, scholarships, training sessions and workshops for law students and young lawyers.',
        'Prepared internal communications and supported CSR materials on diversity and gender equality.',
      ],
    },
    {
      index: '03.',
      organization: 'TÜSİAD – Turkish Industry and Business Association',
      location: 'Brussels · Part time',
      period: '2025',
      role: 'Research Intern',
      highlights: [
        'Researched EU institutions, policy topics and international organisations.',
        'Attended seminars and conferences and wrote reports summarising key discussions.',
      ],
    },
  ],
  education: [
    {
      index: '01.',
      institution: 'Sup de Pub, Paris',
      location: 'Paris',
      period: '2026–Present',
      degree: 'Master’s in Communication & Media Strategy · English-taught',
      detail:
        'Current coursework: Brand Audit & Strategy, Budget Management, Contemporary Advertising Culture, Earned Media, Mass Media & Digital Media, Understanding Audiences & Trends.',
    },
    {
      index: '02.',
      institution: 'ESCP Business School',
      location: 'Paris',
      period: '2025–2026',
      degree: 'Certificate in People & International Organisations Management',
      detail:
        'One-year, 120-hour programme covering Cross-Cultural Management, International Business Development, Strategy and Human Resource Management in International Organisations.',
    },
    {
      index: '03.',
      institution: 'Université de Lille',
      location: 'Lille',
      period: '2022–2026',
      degree: 'BA in English Language, Literature & Civilisation (LLCER) · Awarded July 2026',
      detail:
        'Literature, translation, comparative analysis, civilisation and World Englishes, exploring cultural perspectives, written and spoken expression, and critical thinking.',
    },
  ],
  additionalTraining: [
    {
      institution: 'University of Cambridge – ICE',
      period: '2023–2024',
      program:
        'Blogging and Writing for Online Audiences · Creative Writing Made Easy · Introduction to Fantasy Writing · Introduction to Writing for Children',
    },
    {
      institution: 'Queen Mary University of London',
      period: 'July 2023',
      program: 'Summer School · Taylor Swift in Literature',
    },
  ],
  skills: [
    'Market research',
    'Audience analysis',
    'Content writing',
    'Storytelling',
    'Translation',
    'Digital marketing support',
    'Internal communications',
    'Stakeholder communication',
    'Event coordination',
    'CSR',
    'Microsoft Office',
    'LinkedIn',
  ],
  derenLanguages: [
    { language: 'Turkish', level: 'Native' },
    { language: 'English', level: 'Advanced (IELTS 7.5)' },
    { language: 'French', level: 'Advanced' },
    { language: 'Spanish', level: 'Intermediate' },
    { language: 'Portuguese', level: 'Beginner' },
  ],
  volunteering: [
    {
      organization: 'Rotary Youth Exchange',
      detail: 'Brazil',
      period: '2019–2020',
    },
    {
      organization: 'UNESCO Aeneas Cultural Project',
      detail: 'Rome',
      period: '2018–2019',
    },
    {
      organization: 'Interact Club',
      detail: 'President',
      period: '',
    },
  ],
};
