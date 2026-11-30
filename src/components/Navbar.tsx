import { useState } from 'react';
import { AudioWaveform, Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { LanguageSelector } from './LanguageSelector';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/assistant', label: 'Voice Assistant' },
  { to: '/schemes', label: 'Explore Schemes' },
  { to: '/how-it-works', label: 'How It Works' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 rounded-lg"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm">
            <AudioWaveform className="h-5 w-5 text-seva-green-100" />
          </div>
          <div className="leading-tight">
            <span className="block font-display text-lg font-extrabold tracking-tight text-navy-900">
              SevaVoice <span className="text-seva-green-700">AI</span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Andhra Pradesh Pilot
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-navy-50 text-navy-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <LanguageSelector compact />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 border-t border-slate-100 pt-4 sm:hidden">
            <p className="mb-2 text-xs font-semibold text-slate-500">Select Language</p>
            <LanguageSelector compact />
          </div>
        </div>
      )}
    </header>
  );
}
