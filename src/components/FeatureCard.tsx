import { ArrowRight, GraduationCap, HeartPulse, Sprout, Wallet } from 'lucide-react';
import type { QuickAccessCategory } from '../types';

interface FeatureCardProps {
  item: QuickAccessCategory;
  onSelect: (categoryId: QuickAccessCategory['id']) => void;
}

const ICON_MAP = {
  Sprout,
  HeartPulse,
  GraduationCap,
  Wallet,
};

export function FeatureCard({ item, onSelect }: FeatureCardProps) {
  const Icon = ICON_MAP[item.iconName];

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className="group flex h-full w-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-navy-700/30 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
    >
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-seva-green-50 text-seva-green-700 transition-colors group-hover:bg-seva-green-600 group-hover:text-white">
            <Icon className="h-6 w-6" />
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {item.schemeCountLabel}
          </span>
        </div>
        <h3 className="text-lg font-bold text-navy-900">{item.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.subtitle}</p>
      </div>

      <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 group-hover:text-seva-green-700">
        Explore schemes
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </div>
    </button>
  );
}
