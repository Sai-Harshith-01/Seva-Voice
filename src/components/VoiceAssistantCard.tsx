import { MessageSquareText, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { EXAMPLE_QUESTIONS } from '../data/mockData';
import type { Language } from '../types';
import { MicrophoneButton } from './MicrophoneButton';

export function VoiceAssistantCard() {
  const navigate = useNavigate();
  const { copy, setLanguage } = useLanguage();

  const handleMicClick = () => {
    navigate('/assistant');
  };

  const handleExampleClick = (question: string, lang: Language) => {
    setLanguage(lang);
    navigate(`/assistant?q=${encodeURIComponent(question)}`);
  };

  return (
    <section
      aria-label="Voice Assistant Preview"
      className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-navy-900/5 sm:p-10"
    >
      {/* Subtle decorative top accent */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-navy-900 via-navy-700 to-seva-green-600"
      />

      <div className="flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-seva-green-50 px-3.5 py-1 text-xs font-semibold text-seva-green-700 ring-1 ring-seva-green-600/20">
          <Sparkles className="h-3.5 w-3.5" />
          Conversational Welfare Discovery • Andhra Pradesh Pilot
        </span>

        <h2 className="mt-4 max-w-2xl text-xl font-bold text-navy-900 sm:text-2xl">
          {copy.speakPrompt}
        </h2>

        <p className="mt-2 max-w-xl text-sm text-slate-600">
          Ask in your own words — no forms, no department jargon. Choose Telugu, Hindi, or English anytime.
        </p>

        {/* Large Circular Microphone Button */}
        <div className="my-7 flex flex-col items-center gap-3">
          <MicrophoneButton
            size="lg"
            status="idle"
            onClick={handleMicClick}
            ariaLabel="Open Voice Assistant"
          />
          <p className="text-xs font-medium text-slate-500 sm:text-sm">{copy.micHint}</p>
        </div>

        {/* Example Questions */}
        <div className="w-full max-w-3xl border-t border-slate-100 pt-6">
          <div className="mb-3 flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <MessageSquareText className="h-3.5 w-3.5 text-navy-800" />
            Try an example question
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {EXAMPLE_QUESTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleExampleClick(item.question, item.language)}
                className="group flex cursor-pointer flex-col items-start justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-all hover:border-navy-800/40 hover:bg-navy-50/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
              >
                <span className="mb-1.5 inline-block rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-navy-800 shadow-2xs ring-1 ring-slate-200/80">
                  {item.languageLabel}
                </span>
                <span className="text-sm font-medium text-slate-800 group-hover:text-navy-900">
                  “{item.question}”
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
