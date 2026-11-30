import { ArrowRight, ClipboardCheck, Globe2, MapPin, Mic, SearchCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HOW_IT_WORKS_STEPS } from '../data/mockData';

const STEP_ICONS = {
  Mic,
  SearchCheck,
  ClipboardCheck,
};

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="text-xs font-bold tracking-wider text-seva-green-700 uppercase">
          How It Works
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
          Welfare discovery in three simple steps
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          SevaVoice AI is designed for clarity and accessibility so every citizen — regardless of
          technical literacy — can discover relevant support in their preferred language.
        </p>
      </div>

      {/* 3 Steps */}
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {HOW_IT_WORKS_STEPS.map((step) => {
          const Icon = STEP_ICONS[step.iconName];
          return (
            <div
              key={step.stepNumber}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-xs"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-white shadow-sm">
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className="rounded-full bg-seva-green-50 px-3 py-1 text-xs font-bold text-seva-green-700">
                    Step {step.stepNumber}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-navy-900">{step.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{step.description}</p>
              </div>

              <div className="mt-6 rounded-xl bg-slate-50 p-3.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200/70">
                {step.exampleNote}
              </div>
            </div>
          );
        })}
      </div>

      {/* Regional Pilot & Language Focus */}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-navy-900">
            Andhra Pradesh Pilot Region
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Our initial pilot focuses on rural and semi-urban families across Andhra Pradesh,
            helping farmers, students, senior citizens, and households navigate state and national
            welfare programs.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-seva-green-50 text-seva-green-700">
            <Globe2 className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-navy-900">
            Multilingual First: Telugu, Hindi & English
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Telugu (తెలుగు) is our primary pilot language, supported alongside Hindi (हिन्दी) and
            English so citizens can switch languages seamlessly at any point.
          </p>
        </div>
      </div>

      {/* CTA Banner */}
      <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-3xl bg-navy-900 p-8 text-white sm:flex-row sm:p-10">
        <div>
          <h2 className="text-2xl font-bold">Ready to discover welfare schemes?</h2>
          <p className="mt-1 text-sm text-navy-100">
            Ask the Voice Assistant in your language or browse welfare schemes.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/assistant"
            className="inline-flex items-center gap-2 rounded-xl bg-seva-green-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-seva-green-700"
          >
            Try Voice Assistant
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/schemes"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
          >
            Explore Schemes
          </Link>
        </div>
      </div>
    </div>
  );
}
