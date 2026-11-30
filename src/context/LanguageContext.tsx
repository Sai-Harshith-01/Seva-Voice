import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Language } from '../types';

interface LanguageCopy {
  nativeName: string;
  englishName: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  speakPrompt: string;
  micHint: string;
  demoNotice: string;
}

export const LANGUAGE_COPY: Record<Language, LanguageCopy> = {
  te: {
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    welcomeTitle: 'నమస్కారం! మీకు ఏ ప్రభుత్వ పథకాల సమాచారం కావాలి?',
    welcomeSubtitle:
      'ఆంధ్రప్రదేశ్ మరియు భారత ప్రభుత్వ సంక్షేమ పథకాలను మీ స్వంత భాషలో సులభంగా తెలుసుకోండి.',
    speakPrompt: 'సహజంగా మాట్లాడండి — మీరు ఏ పథకం గురించి తెలుసుకోవాలనుకుంటున్నారో అడగండి.',
    micHint: 'మైక్రోఫోన్ నొక్కి మాట్లాడండి (తెలుగు, హిందీ, ఇంగ్లీష్)',
    demoNotice: 'ప్రభుత్వ పథకాల సమాచార సహాయకుడు — స్థానిక కార్యాలయంలో నిర్ధారించండి.',
  },
  hi: {
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    welcomeTitle: 'नमस्ते! आप किस सरकारी योजना की जानकारी चाहते हैं?',
    welcomeSubtitle:
      'आंध्र प्रदेश और केंद्र सरकार की कल्याणकारी योजनाओं की जानकारी अपनी भाषा में प्राप्त करें।',
    speakPrompt: 'स्वाभाविक रूप से बोलें — अपनी ज़रूरत या पात्रता के बारे में पूछें।',
    micHint: 'माइक्रोफ़ोन दबाकर बोलें (तेलुगु, हिन्दी, अंग्रेज़ी)',
    demoNotice: 'सरकारी योजना मार्गदर्शन सहायक — आधिकारिक पोर्टल पर पुष्टि करें।',
  },
  en: {
    nativeName: 'English',
    englishName: 'English',
    welcomeTitle: 'Welcome! Discover welfare schemes tailored to your family.',
    welcomeSubtitle:
      'Ask naturally in Telugu, Hindi, or English to explore Andhra Pradesh state and national public welfare programs.',
    speakPrompt: 'Speak naturally — ask about schemes for farming, healthcare, education, or financial support.',
    micHint: 'Tap the microphone to open the Voice Assistant',
    demoNotice: 'Citizen welfare guidance assistant — verify official details locally.',
  },
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  copy: LanguageCopy;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('te');

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        copy: LANGUAGE_COPY[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
