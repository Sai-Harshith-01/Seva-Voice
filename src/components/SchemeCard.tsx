import { ArrowUpRight, CheckCircle2, Landmark, MapPin, Users } from 'lucide-react';
import type { BackendScheme, SchemeCategory } from '../types';

interface SchemeCardProps {
  scheme: BackendScheme;
  onViewDetails: (scheme: BackendScheme) => void;
  highlighted?: boolean;
}

const CATEGORY_LABELS: Record<SchemeCategory, string> = {
  agriculture: 'Agriculture & Farmers',
  healthcare: 'Healthcare',
  education: 'Education',
  housing: 'Housing',
  financial_assistance: 'Financial Assistance',
  welfare: 'Social Welfare',
};

export function SchemeCard({ scheme, onViewDetails, highlighted = false }: SchemeCardProps) {
  const isState = scheme.government_level === 'state';
  const levelLabel = isState
    ? `${scheme.applicable_states[0] ?? 'State'} Scheme`
    : 'Central Government';

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-2xl border bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        highlighted
          ? 'border-seva-green-600 ring-2 ring-seva-green-600/20'
          : 'border-slate-200/90'
      }`}
    >
      <div>
        {/* Top badges */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isState
                ? 'bg-navy-50 text-navy-900 ring-1 ring-navy-900/15'
                : 'bg-seva-green-50 text-seva-green-700 ring-1 ring-seva-green-700/15'
            }`}
          >
            {isState ? <MapPin className="h-3 w-3" /> : <Landmark className="h-3 w-3" />}
            {levelLabel}
          </span>

          {scheme.source_verified ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-seva-green-50 px-2 py-0.5 text-[11px] font-semibold text-seva-green-700 ring-1 ring-seva-green-600/20">
              <CheckCircle2 className="h-3 w-3" />
              Verified Source
            </span>
          ) : (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-600/20">
              Demonstration Record
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-navy-900">{scheme.scheme_name}</h3>

        {/* Short description */}
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{scheme.description}</p>

        {/* Target beneficiaries */}
        <div className="mt-4 rounded-xl bg-slate-50 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Users className="h-3.5 w-3.5 text-navy-800" />
            Target Beneficiaries
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {scheme.target_beneficiaries}
          </p>
        </div>
      </div>

      {/* Footer action */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-medium text-slate-500">
          {CATEGORY_LABELS[scheme.category]}
        </span>
        <button
          type="button"
          onClick={() => onViewDetails(scheme)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
        >
          View details
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}
