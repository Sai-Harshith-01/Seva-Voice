import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  checkEligibility,
  fetchSchemeById,
  fetchSchemes,
  searchSchemes,
  submitProfile,
} from '../api/sevaApi';
import { SchemeCard } from '../components/SchemeCard';
import { FALLBACK_SCHEMES } from '../data/mockData';
import type {
  BackendScheme,
  EligibilityCheckResponse,
  SchemeCategory,
  UserProfileInput,
} from '../types';

const CATEGORY_FILTERS: { id: SchemeCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Categories' },
  { id: 'agriculture', label: 'Agriculture & Farmers' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'education', label: 'Education' },
  { id: 'housing', label: 'Housing' },
  { id: 'financial_assistance', label: 'Financial Assistance' },
  { id: 'welfare', label: 'Social Welfare' },
];

const STATE_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'All States & Central' },
  { id: 'Andhra Pradesh', label: 'Andhra Pradesh' },
];

function mapCategoryParam(param: string | null): SchemeCategory | 'all' {
  if (!param) return 'all';
  if (param === 'farmers') return 'agriculture';
  if (param === 'financial') return 'financial_assistance';
  const valid: (SchemeCategory | 'all')[] = [
    'all',
    'agriculture',
    'healthcare',
    'education',
    'housing',
    'financial_assistance',
    'welfare',
  ];
  return valid.includes(param as SchemeCategory) ? (param as SchemeCategory) : 'all';
}

export function ExploreSchemesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = mapCategoryParam(searchParams.get('category'));
  const highlightedId = searchParams.get('highlight');

  const [selectedCategory, setSelectedCategory] = useState<SchemeCategory | 'all'>(initialCategory);
  const [selectedState, setSelectedState] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [schemes, setSchemes] = useState<BackendScheme[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);

  const [activeScheme, setActiveScheme] = useState<BackendScheme | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);

  // Eligibility Checker State
  const [showEligibility, setShowEligibility] = useState<boolean>(false);
  const [profileForm, setProfileForm] = useState<UserProfileInput>({
    occupation: 'farmer',
    state: 'Andhra Pradesh',
    district: 'Anantapur',
    age_group: 'adult',
    farmer_category: 'small_and_marginal',
    income_range: 'low',
    additional_information: '',
  });
  const [eligibilityLoading, setEligibilityLoading] = useState<boolean>(false);
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);
  const [eligibilityResult, setEligibilityResult] = useState<EligibilityCheckResponse | null>(null);

  const loadSchemes = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    setUsingFallback(false);

    try {
      const hasFilters =
        Boolean(searchQuery.trim()) || selectedCategory !== 'all' || selectedState !== 'all';

      const data = hasFilters
        ? await searchSchemes({
            q: searchQuery,
            state: selectedState,
            category: selectedCategory,
            limit: 50,
          })
        : await fetchSchemes(1, 50);

      setSchemes(data.schemes);
      setTotalCount(data.total);
    } catch {
      setErrorMsg(
        'Could not reach the SevaVoice backend API (http://localhost:8000). Showing offline fallback records.'
      );
      setUsingFallback(true);
      setSchemes(FALLBACK_SCHEMES);
      setTotalCount(FALLBACK_SCHEMES.length);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedState]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSchemes();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [loadSchemes]);

  const handleCategoryChange = (cat: SchemeCategory | 'all') => {
    setSelectedCategory(cat);
    if (cat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleViewDetails = async (scheme: BackendScheme) => {
    setActiveScheme(scheme);
    setDetailLoading(true);
    try {
      const fresh = await fetchSchemeById(scheme.scheme_id);
      setActiveScheme(fresh);
    } catch {
      // Keep already-loaded scheme object as fallback
    } finally {
      setDetailLoading(false);
    }
  };

  const handleEligibilitySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEligibilityLoading(true);
    setEligibilityError(null);

    try {
      const payload: UserProfileInput = {
        ...profileForm,
        farmer_category: profileForm.farmer_category || undefined,
        income_range: profileForm.income_range || undefined,
        additional_information: profileForm.additional_information || undefined,
      };
      await submitProfile(payload);
      const res = await checkEligibility(payload, payload.additional_information);
      setEligibilityResult(res);
    } catch {
      setEligibilityError(
        'Unable to run eligibility check. Ensure the backend server is running and no sensitive 12-digit IDs are entered.'
      );
    } finally {
      setEligibilityLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-3xl">
          <span className="text-xs font-bold tracking-wider text-seva-green-700 uppercase">
            Scheme Explorer
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
            Government Welfare Schemes
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Search central and Andhra Pradesh welfare programs, inspect required documents, or run
            an explainable eligibility check.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowEligibility((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl bg-seva-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-seva-green-600 sm:self-auto"
        >
          <ClipboardCheck className="h-4 w-4" />
          {showEligibility ? 'Hide Eligibility Check' : 'Check Your Eligibility'}
        </button>
      </div>

      {/* Explainable Eligibility Check Panel */}
      {showEligibility && (
        <section
          aria-label="Eligibility check"
          className="mt-6 rounded-2xl border border-navy-900/15 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-navy-900">
                Rule-Based Eligibility Matching
              </h2>
              <p className="text-xs text-slate-600">
                No sensitive IDs (Aadhaar or bank numbers) are collected or stored.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900">
              <ShieldCheck className="h-3.5 w-3.5 text-seva-green-700" />
              Privacy-First Matching
            </span>
          </div>

          <form onSubmit={handleEligibilitySubmit} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="elig-occupation" className="block text-xs font-semibold text-slate-700">
                Occupation
              </label>
              <select
                id="elig-occupation"
                value={profileForm.occupation}
                onChange={(e) => setProfileForm({ ...profileForm, occupation: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              >
                <option value="farmer">Farmer</option>
                <option value="student">Student</option>
                <option value="worker">Worker / Artisan</option>
                <option value="elderly">Elderly / Senior Citizen</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="elig-state" className="block text-xs font-semibold text-slate-700">
                State
              </label>
              <input
                id="elig-state"
                type="text"
                required
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="elig-district" className="block text-xs font-semibold text-slate-700">
                District
              </label>
              <input
                id="elig-district"
                type="text"
                required
                value={profileForm.district}
                onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="elig-age" className="block text-xs font-semibold text-slate-700">
                Age Group
              </label>
              <select
                id="elig-age"
                value={profileForm.age_group}
                onChange={(e) => setProfileForm({ ...profileForm, age_group: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              >
                <option value="youth">Youth (Student / Under 25)</option>
                <option value="adult">Adult (18–59)</option>
                <option value="senior">Senior (60+)</option>
              </select>
            </div>

            <div>
              <label htmlFor="elig-income" className="block text-xs font-semibold text-slate-700">
                Income Range (Optional)
              </label>
              <select
                id="elig-income"
                value={profileForm.income_range ?? ''}
                onChange={(e) => setProfileForm({ ...profileForm, income_range: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Prefer not to specify</option>
                <option value="low">Low / BPL</option>
                <option value="lower_middle">Lower Middle</option>
                <option value="middle">Middle</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label htmlFor="elig-farmer-cat" className="block text-xs font-semibold text-slate-700">
                Farmer Category (Optional)
              </label>
              <select
                id="elig-farmer-cat"
                value={profileForm.farmer_category ?? ''}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, farmer_category: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Not specified</option>
                <option value="small_and_marginal">Small & Marginal</option>
                <option value="tenant">Tenant Cultivator</option>
                <option value="large">Large Landholder</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={eligibilityLoading}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
              >
                {eligibilityLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Run Eligibility Check
              </button>
            </div>
          </form>

          {eligibilityError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              {eligibilityError}
            </div>
          )}

          {eligibilityResult && (
            <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-navy-900">
                  Matched Results ({eligibilityResult.matched_schemes.length})
                </span>
                <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900">
                  Overall: {eligibilityResult.overall_status.replaceAll('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-600">{eligibilityResult.disclaimer}</p>

              <div className="grid gap-3 md:grid-cols-2">
                {eligibilityResult.matched_schemes.map((item) => (
                  <div
                    key={item.scheme_id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-navy-900">{item.scheme_name}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          item.status === 'potentially_eligible'
                            ? 'bg-seva-green-100 text-seva-green-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{item.reason}</p>
                    {item.missing_information.length > 0 && (
                      <p className="mt-2 text-[11px] font-medium text-amber-800">
                        Missing / Verification needed: {item.missing_information.join(', ')}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">
                        Docs: {item.required_documents.slice(0, 2).join(', ')}
                      </span>
                      <a
                        href={item.official_website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-navy-800 hover:underline"
                      >
                        Official site <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Source Accuracy Notice */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/80 p-4 text-amber-950">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <p className="text-xs leading-relaxed sm:text-sm">
          <strong>Source Transparency:</strong> Verified central schemes include official portal
          references. State records marked <em>Demonstration Record</em> should be confirmed at your
          local Grama/Ward Sachivalayam or RBK.
        </p>
      </div>

      {/* API Error / Fallback Banner */}
      {errorMsg && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900">
          <span className="text-xs font-medium sm:text-sm">{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadSchemes()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="scheme-search" className="sr-only">
              Search schemes
            </label>
            <input
              id="scheme-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by scheme name, beneficiary, or keyword..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-900/15"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {STATE_FILTERS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedState(st.id)}
                className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selectedState === st.id
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  selectedCategory === cat.id
                    ? 'bg-seva-green-700 text-white shadow-2xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-slate-500">
            {loading ? 'Loading...' : `${totalCount} scheme(s)`}
            {usingFallback ? ' (offline fallback)' : ''}
          </span>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-12 flex flex-col items-center justify-center gap-3 py-12 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-navy-900" />
          <p className="text-sm font-medium">Loading welfare schemes from backend...</p>
        </div>
      ) : schemes.length > 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {schemes.map((scheme) => (
            <SchemeCard
              key={scheme.scheme_id}
              scheme={scheme}
              highlighted={highlightedId === scheme.scheme_id}
              onViewDetails={(s) => void handleViewDetails(s)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-navy-900">No matching schemes found</p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedState('all');
              handleCategoryChange('all');
            }}
            className="mt-4 cursor-pointer rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Scheme Details Modal */}
      {activeScheme && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="scheme-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-xs"
          onClick={() => setActiveScheme(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                      activeScheme.source_verified
                        ? 'bg-seva-green-50 text-seva-green-700 ring-1 ring-seva-green-600/20'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20'
                    }`}
                  >
                    {activeScheme.government_level === 'state'
                      ? activeScheme.applicable_states.join(', ')
                      : 'Central Government'}{' '}
                    • {activeScheme.source_verified ? 'Verified Source' : 'Demonstration Record'}
                  </span>
                  {detailLoading && <Loader2 className="h-4 w-4 animate-spin text-navy-900" />}
                </div>
                <h2 id="scheme-modal-title" className="mt-2 text-2xl font-bold text-navy-900">
                  {activeScheme.scheme_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveScheme(null)}
                aria-label="Close scheme details"
                className="cursor-pointer rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {activeScheme.description}
            </p>

            <div className="mt-5 grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Target Beneficiaries
                </span>
                <p className="mt-1 text-sm font-medium text-navy-900">
                  {activeScheme.target_beneficiaries}
                </p>
              </div>
              <div>
                <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Benefits
                </span>
                <p className="mt-1 text-sm font-semibold text-seva-green-700">
                  {activeScheme.benefits}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold text-navy-900">Eligibility Conditions</h3>
              <ul className="mt-2.5 space-y-2">
                {activeScheme.eligibility_conditions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-seva-green-700" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold text-navy-900">Required Documents</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeScheme.required_documents.map((doc, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {doc}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold text-navy-900">Application Process</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {activeScheme.application_process}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Source: {activeScheme.source_reference} (Last checked: {activeScheme.last_verified_date})
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <a
                href={activeScheme.official_website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-seva-green-700 hover:underline"
              >
                Official Website
                <ExternalLink className="h-4 w-4" />
              </a>
              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/assistant?q=${encodeURIComponent(`Tell me about ${activeScheme.scheme_name}`)}`}
                  className="rounded-xl bg-seva-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-seva-green-600"
                >
                  Ask Assistant
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveScheme(null)}
                  className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
