import { AudioWaveform, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          {/* Brand & Mission */}
          <div className="max-w-md">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white">
                <AudioWaveform className="h-5 w-5 text-seva-green-100" />
              </div>
              <span className="font-display text-lg font-extrabold text-navy-900">
                SevaVoice <span className="text-seva-green-700">AI</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Government services, in your language. Helping citizens across Andhra Pradesh
              discover welfare schemes through accessible conversations in Telugu, Hindi, and
              English.
            </p>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:gap-12">
            <div>
              <h3 className="text-xs font-bold tracking-wider text-navy-900 uppercase">
                Platform
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/" className="hover:text-navy-900 hover:underline">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/assistant" className="hover:text-navy-900 hover:underline">
                    Voice Assistant
                  </Link>
                </li>
                <li>
                  <Link to="/schemes" className="hover:text-navy-900 hover:underline">
                    Explore Schemes
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="hover:text-navy-900 hover:underline">
                    How It Works
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-navy-900 uppercase">
                Pilot Focus
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>Region: Andhra Pradesh</li>
                <li>Primary: తెలుగు (Telugu)</li>
                <li>Supported: हिन्दी, English</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimer */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-1.5 text-slate-600">
            <ShieldCheck className="h-4 w-4 text-seva-green-700" />
            <span>
              <strong>Guidance Notice:</strong> SevaVoice AI provides welfare scheme guidance and
              demonstration state records. Always verify official scheme details at your nearest
              Grama/Ward Sachivalayam or official portal.
            </span>
          </div>
          <span className="shrink-0">© {new Date().getFullYear()} SevaVoice AI</span>
        </div>
      </div>
    </footer>
  );
}
