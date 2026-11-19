export interface LanguageOption {
  code: string;
  label: string;
  nativeName: string;
  greetingCue: string;
  welcomeLine: string;
  starters: string[];
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    label: 'English',
    nativeName: 'English',
    greetingCue: 'Please introduce yourself briefly as Céleste, Deren Çukur’s voice concierge, in English and invite the visitor to ask about her profile.',
    welcomeLine: 'Hello, I am Céleste, Deren Çukur’s voice concierge. Ask me anything about her communications background, experience, or alternance availability.',
    starters: [
      'Tell me about Deren’s alternance availability.',
      'What did she do at TÜSİAD in Brussels?',
      'Which languages does Deren speak?',
      'Tell me about her Master’s at Sup de Pub.',
    ],
  },
  {
    code: 'tr',
    label: 'Turkish',
    nativeName: 'Türkçe',
    greetingCue: 'Please introduce yourself briefly as Céleste, Deren Çukur’s voice concierge, in Turkish and invite the visitor to ask about her profile.',
    welcomeLine: 'Merhaba, ben Deren Çukur’un sesli asistanı Céleste. İletişim ve medya stratejisi eğitimi, iş deneyimleri ve alternance uygunluğu hakkında sorularınızı yanıtlayabilirim.',
    starters: [
      'Deren’in alternance çalışma düzeni nedir?',
      'Brüksel’deki TÜSİAD stajında neler yaptı?',
      'Çukur & Partners deneyimini özetler misin?',
      'Hangi dilleri konuşuyor?',
    ],
  },
  {
    code: 'fr',
    label: 'French',
    nativeName: 'Français',
    greetingCue: 'Please introduce yourself briefly as Céleste, Deren Çukur’s voice concierge, in French and invite the visitor to ask about her profile.',
    welcomeLine: 'Bonjour, je suis Céleste, la concierge vocale de Deren Cukur. Je me ferai un plaisir de vous présenter son parcours et sa recherche d’alternance.',
    starters: [
      'Quel est le rythme d’alternance de Deren ?',
      'Parlez-moi de son stage chez TÜSİAD à Bruxelles.',
      'Quelle formation suit-elle à Sup de Pub Paris ?',
      'Quelles sont ses compétences en communication ?',
    ],
  },
  {
    code: 'es',
    label: 'Spanish',
    nativeName: 'Español',
    greetingCue: 'Please introduce yourself briefly as Céleste, Deren Çukur’s voice concierge, in Spanish and invite the visitor to ask about her profile.',
    welcomeLine: 'Hola, soy Céleste, la asistente de voz de Deren Cukur. Pregúntame sobre su perfil en comunicación y estrategia de medios, su experiencia o su disponibilidad.',
    starters: [
      '¿Cuál es la disponibilidad de alternancia de Deren?',
      '¿Qué hizo en TÜSİAD en Bruselas?',
      '¿Qué idiomas domina Deren?',
      'Cuéntame sobre su máster en París.',
    ],
  },
  {
    code: 'zh',
    label: 'Chinese',
    nativeName: '中文',
    greetingCue: 'Please introduce yourself briefly as Céleste, Deren Çukur’s voice concierge, in Mandarin Chinese and invite the visitor to ask about her profile.',
    welcomeLine: '您好，我是 Deren Cukur 的语音助理 Céleste。欢迎向我了解她在传播与媒体战略、公共关系方面的经历以及法国半工半读安排。',
    starters: [
      '请介绍一下 Deren 的法国半工半读时间安排。',
      '她在布鲁塞尔 TÜSİAD 实习期间负责什么？',
      '她在巴黎 Sup de Pub 学习什么专业？',
      '她掌握哪些语言？',
    ],
  },
  {
    code: 'ko',
    label: 'Korean',
    nativeName: '한국어',
    greetingCue: 'Please introduce yourself briefly as Céleste, Deren Çukur’s voice concierge, in Korean and invite the visitor to ask about her profile.',
    welcomeLine: '안녕하세요, Deren Cukur의 음성 컨시어지 Céleste입니다. 커뮤니케이션 및 미디어 전략 전공과 경력, 프랑스 알테르낭스 일정에 대해 무엇이든 물어보세요.',
    starters: [
      'Deren의 알테르낭스 근무 일정이 어떻게 되나요?',
      '브뤼셀 TÜSİAD 인턴십에서는 어떤 일을 했나요?',
      '파리 Sup de Pub 석사 과정을 소개해 주세요.',
      '구사할 수 있는 언어는 무엇인가요?',
    ],
  },
  {
    code: 'pt',
    label: 'Portuguese',
    nativeName: 'Português',
    greetingCue: 'Please introduce yourself briefly as Céleste, Deren Çukur’s voice concierge, in Portuguese and invite the visitor to ask about her profile.',
    welcomeLine: 'Olá, sou Céleste, a assistente de voz de Deren Cukur. Pergunte-me sobre a sua formação em comunicação e estratégia de mídia, experiências e disponibilidade.',
    starters: [
      'Qual é o ritmo de alternância da Deren?',
      'Fale sobre o estágio dela na TÜSİAD em Bruxelas.',
      'Como foi a experiência dela no Brasil pelo Rotary?',
      'Quais idiomas a Deren fala?',
    ],
  },
];

export const DEREN_PROFILE = {
  fullName: 'Deren Cukur',
  assistantName: 'Céleste',
  headline: 'Communications · Public Relations · Brand Content',
  location: 'Levallois-Perret, Paris',
  phone: '+33 7 87 46 33 81',
  email: 'cukur.deren@gmail.com',
  alternance: '1 week at school / 2 weeks in company',
  cvPdfPath: '/assets/aistudio/Deren_cv_kas_m_pdf_a212ac3e.pdf',
  profileSummary:
    'Master’s student in Communication & Media Strategy at Sup de Pub Paris. Seeking an alternance in communications, public relations or brand content, particularly in international environments. Bringing strong writing, research, organisational and intercultural communication skills.',
  experiences: [
    {
      index: '01.',
      organization: 'TÜSİAD',
      location: 'Brussels, Belgium',
      period: '2025',
      role: 'Research Intern · Part time',
      highlights: [
        'Researched EU institutions, public policy and international organisations.',
        'Produced reports on policy seminars, conferences and expert discussions.',
        'Supported research and analysis for institutional and policy projects.',
      ],
    },
    {
      index: '02.',
      organization: 'Çukur & Partners',
      location: 'Turkey',
      period: '2023–2026',
      role: 'HR, Academy and CSR Assistant · Part time, remote',
      highlights: [
        'Prepared HR documents, onboarding materials and employee records; supported internal communications.',
        'Coordinated candidate communications, interviews and recruitment postings.',
        'Organised mentoring, training and workshops for scholarship and career programmes.',
        'Supported CSR, diversity and gender equality initiatives.',
      ],
    },
  ],
  education: [
    {
      index: '01.',
      institution: 'Sup de Pub',
      location: 'Paris',
      period: '2026–Present',
      degree: 'Master’s programme in Communication & Media Strategy (taught in English)',
    },
    {
      index: '02.',
      institution: 'Université de Lille',
      location: 'Lille',
      period: '2022–2026',
      degree: 'Bachelor’s degree in English Language, Literature and Civilisation, awarded July 2026',
    },
  ],
  additionalTraining: [
    {
      institution: 'ESCP Business School',
      period: '2025–2026',
      program: 'People and International Organizations Management',
    },
    {
      institution: 'University of Cambridge, ICE',
      period: '2023–2024',
      program: 'Blogging and Writing for Online Audiences; creative writing courses',
    },
  ],
  skills: [
    'Writing and synthesis',
    'Desk research',
    'Internal communication',
    'Programme and event coordination',
    'Cross cultural communication',
    'CSR',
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
      organization: 'Interact Club',
      detail: 'President',
      period: '2016–2018',
    },
  ],
};
