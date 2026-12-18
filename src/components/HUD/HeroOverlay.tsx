import { ArrowRight, Compass, Mail, MapPin, Minimize2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { STUDIO_STATIONS } from '../../data/defaultPortfolioData';
import type { PortfolioData, SectionId } from '../../types/portfolio';

interface HeroOverlayProps {
  data: PortfolioData;
  visible: boolean;
  hoveredStation: SectionId | null;
  onExplorePortfolio: () => void;
  onContactMe: () => void;
}

export function HeroOverlay({
  data,
  visible,
  hoveredStation,
  onExplorePortfolio,
  onContactMe,
}: HeroOverlayProps) {
  const [minimized, setMinimized] = useState(false);

  return (
    <>
      {/* Contextual 3D Station Hover Tooltip */}
      {hoveredStation && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="studio-glass-subtle px-4 py-2 rounded-full flex items-center gap-2.5 text-xs shadow-lg border border-sky-400/35">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
            <span className="font-semibold text-white">
              Click to Visit: {STUDIO_STATIONS[hoveredStation].label}
            </span>
            <span className="hidden sm:inline text-slate-400">
              — {STUDIO_STATIONS[hoveredStation].subtitle}
            </span>
          </div>
        </div>
      )}

      {/* Home Studio Welcome Card */}
      {visible && (
        <div className="fixed left-3 sm:left-6 bottom-24 sm:bottom-8 z-30 max-w-md pointer-events-none">
          {minimized ? (
            <button
              onClick={() => setMinimized(false)}
              className="pointer-events-auto studio-glass px-4 py-2.5 rounded-2xl flex items-center gap-2.5 text-xs font-semibold text-sky-300 hover:text-white transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>{data.profile.headline} — Show Intro</span>
            </button>
          ) : (
            <div className="pointer-events-auto studio-glass rounded-3xl p-5 sm:p-6 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-44 h-44 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/25 text-[11px] font-mono text-sky-300">
                  <MapPin className="w-3 h-3" />
                  <span>{data.profile.location.split(',')[0]}, India • Live 3D Studio</span>
                </div>
                <button
                  onClick={() => setMinimized(true)}
                  title="Minimize card to inspect 3D studio"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
                {data.profile.headline}
              </h1>

              <p className="mt-1.5 text-sm sm:text-base font-semibold bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-300 bg-clip-text text-transparent">
                {data.profile.roleSubtitle}
              </p>

              <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {data.profile.tagline}
              </p>

              <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  onClick={onExplorePortfolio}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs sm:text-sm shadow-lg shadow-sky-500/25 transition-all cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Explore Portfolio</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={onContactMe}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-100 font-medium text-xs sm:text-sm border border-slate-700/80 transition-all cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-sky-400" />
                  <span>Contact Me</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
