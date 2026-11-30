import type {
  BackendScheme,
  ConversationSession,
  ExampleQuestion,
  HowItWorksStep,
  Language,
  QuickAccessCategory,
} from '../types';

export const EXAMPLE_QUESTIONS: ExampleQuestion[] = [
  {
    id: 'ex-te',
    language: 'te',
    languageLabel: 'తెలుగు',
    question: 'నాకు ఏ ప్రభుత్వ పథకాలు అందుబాటులో ఉన్నాయి?',
  },
  {
    id: 'ex-en',
    language: 'en',
    languageLabel: 'English',
    question: 'What schemes are available for farmers?',
  },
  {
    id: 'ex-hi',
    language: 'hi',
    languageLabel: 'हिन्दी',
    question: 'मुझे कौन सी सरकारी योजनाएं मिल सकती हैं?',
  },
];

export const QUICK_ACCESS_CATEGORIES: QuickAccessCategory[] = [
  {
    id: 'farmers',
    title: 'Farmers',
    subtitle: 'Crop support, input assistance & agricultural insurance',
    schemeCountLabel: 'Agriculture Schemes',
    iconName: 'Sprout',
  },
  {
    id: 'healthcare',
    title: 'Healthcare',
    subtitle: 'Cashless hospital care & maternal health coverage',
    schemeCountLabel: 'Healthcare Schemes',
    iconName: 'HeartPulse',
  },
  {
    id: 'education',
    title: 'Education',
    subtitle: 'Student scholarships & school attendance support',
    schemeCountLabel: 'Education Schemes',
    iconName: 'GraduationCap',
  },
  {
    id: 'financial',
    title: 'Financial Assistance',
    subtitle: 'Pensions, housing support & livelihood credit',
    schemeCountLabel: 'Financial & Welfare',
    iconName: 'Wallet',
  },
];

/** Offline fallback schemes used only if the FastAPI backend is temporarily unreachable. */
export const FALLBACK_SCHEMES: BackendScheme[] = [
  {
    scheme_id: 'pm-kisan',
    scheme_name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    description:
      'Central sector scheme providing direct income support to eligible landholding farmer families across India.',
    category: 'agriculture',
    government_level: 'central',
    applicable_states: ['All India'],
    target_beneficiaries: 'Landholding farmer families with cultivable landholding.',
    eligibility_conditions: [
      'Must be a landholding farmer family with cultivable land in state land records',
      'Aadhaar-seeded bank account required for Direct Benefit Transfer',
    ],
    benefits: '₹6,000 per year in three equal installments of ₹2,000.',
    required_documents: ['Aadhaar Card', 'Landholding document', 'Bank passbook'],
    application_process: 'Register via PM-KISAN portal, CSC, or local Rythu Bharosa Kendra.',
    official_website: 'https://pmkisan.gov.in/',
    source_reference: 'Ministry of Agriculture & Farmers Welfare (pmkisan.gov.in)',
    source_verified: true,
    last_verified_date: '2026-11-01',
    supported_languages: ['te', 'hi', 'en'],
  },
  {
    scheme_id: 'ayushman-bharat-pmjay',
    scheme_name: 'Ayushman Bharat – PM-JAY',
    description:
      'Flagship national health assurance scheme providing cashless hospitalization care to eligible vulnerable families.',
    category: 'healthcare',
    government_level: 'central',
    applicable_states: ['All India'],
    target_beneficiaries: 'Economically vulnerable rural and urban families.',
    eligibility_conditions: ['Listed in eligible SECC / state beneficiary database'],
    benefits: 'Health coverage up to ₹5,00,000 per family per year.',
    required_documents: ['Aadhaar Card', 'Ration Card / PMJAY Family ID'],
    application_process: 'Verify eligibility at beneficiary.nha.gov.in or CSC.',
    official_website: 'https://pmjay.gov.in/',
    source_reference: 'National Health Authority (pmjay.gov.in)',
    source_verified: true,
    last_verified_date: '2026-11-01',
    supported_languages: ['te', 'hi', 'en'],
  },
];

export const MOCK_CONVERSATIONS: Record<Language, ConversationSession[]> = {
  te: [
    {
      id: 'conv-te-1',
      title: 'రైతు పథకాల వివరాలు',
      language: 'te',
      updatedAt: 'Today',
      messages: [
        {
          id: 'm1',
          sender: 'assistant',
          text: 'నమస్కారం! నేను SevaVoice AI. మీ వృత్తి, జిల్లా లేదా మీకు కావలసిన ప్రభుత్వ పథకం గురించి తెలుగులో అడగండి.',
          timestamp: 'Ready',
          language: 'te',
        },
      ],
    },
  ],
  hi: [
    {
      id: 'conv-hi-1',
      title: 'सरकारी योजना सहायता',
      language: 'hi',
      updatedAt: 'Today',
      messages: [
        {
          id: 'mh1',
          sender: 'assistant',
          text: 'नमस्ते! मैं SevaVoice AI हूँ। आप किस सरकारी योजना, पात्रता या दस्तावेज़ के बारे में जानना चाहते हैं?',
          timestamp: 'Ready',
          language: 'hi',
        },
      ],
    },
  ],
  en: [
    {
      id: 'conv-en-1',
      title: 'Welfare Scheme Discovery',
      language: 'en',
      updatedAt: 'Today',
      messages: [
        {
          id: 'me1',
          sender: 'assistant',
          text: 'Hello! I am SevaVoice AI. Ask about government schemes for farmers, healthcare, education, housing, or eligibility in Andhra Pradesh.',
          timestamp: 'Ready',
          language: 'en',
        },
      ],
    },
  ],
};

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    stepNumber: 1,
    title: 'Speak in your language',
    description:
      'Ask naturally in Telugu, Hindi, or English without needing to know official scheme names or complex forms.',
    exampleNote: 'Example: "నాకు ఏ ప్రభుత్వ పథకాలు అందుబాటులో ఉన్నాయి?"',
    iconName: 'Mic',
  },
  {
    stepNumber: 2,
    title: 'Get relevant scheme information',
    description:
      'SevaVoice AI matches your situation with relevant Andhra Pradesh state and national welfare programs in simple words.',
    exampleNote: 'Covers Farmers, Healthcare, Education, and Financial Assistance.',
    iconName: 'SearchCheck',
  },
  {
    stepNumber: 3,
    title: 'Understand eligibility and application steps',
    description:
      'Review clear document checklists, beneficiary criteria, and where to apply locally such as RBKs or Grama Sachivalayam.',
    exampleNote: 'Step-by-step guidance designed for rural families.',
    iconName: 'ClipboardCheck',
  },
];
