import { ArrowRight, AudioWaveform, ClipboardCheck, Mic, SearchCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { FeatureCard } from '../components/FeatureCard';
import { LanguageSelector } from '../components/LanguageSelector';
import { VoiceAssistantCard } from '../components/VoiceAssistantCard';
import { useLanguage } from '../context/LanguageContext';
import { HOW_IT_WORKS_STEPS, QUICK_ACCESS_CATEGORIES } from '../data/mockData';
import type { QuickAccessCategory } from '../types';

const STEP_ICONS = {
  Mic,
  SearchCheck,
  ClipboardCheck,
};

export function HomePage() {
  const { copy } = useLanguage();
  const navigate = useNavigate();

  const handleCategorySelect = (categoryId: QuickAccessCategory['id']) => {
    navigate(`/schemes?category=${categoryId}`);
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero & Welcome Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-navy-50/80 via-white to-slate-50 pt-10 pb-14 sm:pt-14 sm:pb-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Branding & Language Row */}
          <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 shadow-2xs ring-1 ring-slate-200">
                <AudioWaveform className="h-3.5 w-3.5 text-seva-green-700" />
                <span>SevaVoice AI</span>
                <span className="text-slate-300">|</span>
                <span className="text-seva-green-700">Government services, in your language.</span>
              </div>
            </div>
            <LanguageSelector />
          </div>

          {/* Welcome Message */}
          <div className="mx-auto mt-8 max-w-3xl text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl lg:text-5xl">
              {copy.welcomeTitle}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              {copy.welcomeSubtitle}
            </p>
          </div>

          {/* Prominent Voice Assistant Card */}
          <div className="mx-auto mt-10 max-w-4xl">
            <VoiceAssistantCard />
          </div>
        </div>
      </section>

      {/* Quick Access Categories */}
      <section aria-labelledby="quick-access-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold tracking-wider text-seva-green-700 uppercase">
              Quick Access
            </span>
            <h2 id="quick-access-heading" className="mt-1 text-2xl font-bold text-navy-900 sm:text-3xl">
              Browse Welfare Categories
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select a category to view illustrative Andhra Pradesh and national schemes.
            </p>
          </div>
          <Link
            to="/schemes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-seva-green-700"
          >
            View all sample schemes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ACCESS_CATEGORIES.map((item) => (
            <FeatureCard key={item.id} item={item} onSelect={handleCategorySelect} />
          ))}
        </div>
      </section>

      {/* How SevaVoice AI Works Section */}
      <section aria-labelledby="how-it-works-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm sm:p-12">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold tracking-wider text-seva-green-700 uppercase">
              Simple & Accessible
            </span>
            <h2 id="how-it-works-heading" className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl">
              How SevaVoice AI Works
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Built for farmers and rural families — discover welfare support in three clear steps.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const Icon = STEP_ICONS[step.iconName];
              return (
                <div
                  key={step.stepNumber}
                  className="flex flex-col rounded-2xl border border-slate-100 bg-slate-50/70 p-6"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                      Step {step.stepNumber}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                  <p className="mt-4 rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-600 ring-1 ring-slate-200/70">
                    {step.exampleNote}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-navy-800"
            >
              Open Voice Assistant
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50"
            >
              Learn more
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
