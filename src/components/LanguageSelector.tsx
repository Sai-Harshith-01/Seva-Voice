import { Globe } from 'lucide-react';
import { useLanguage, LANGUAGE_COPY } from '../context/LanguageContext';
import type { Language } from '../types';

interface LanguageSelectorProps {
  compact?: boolean;
  className?: string;
}

const LANGUAGES: Language[] = ['te', 'hi', 'en'];

export function LanguageSelector({ compact = false, className = '' }: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-xs ${className}`}
      role="group"
      aria-label="Select preferred language"
    >
      {!compact && (
        <span className="hidden items-center gap-1.5 pl-2.5 pr-1 text-xs font-medium text-slate-500 sm:inline-flex">
          <Globe className="h-3.5 w-3.5 text-navy-800" />
          Language
        </span>
      )}
      {LANGUAGES.map((lang) => {
        const isActive = language === lang;
        const label = LANGUAGE_COPY[lang].nativeName;
        return (
          <button
            key={lang}
            type="button"
            onClick={() => setLanguage(lang)}
            aria-pressed={isActive}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
              isActive
                ? 'bg-navy-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
