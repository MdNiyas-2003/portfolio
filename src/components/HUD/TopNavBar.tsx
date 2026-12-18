import {
  Briefcase,
  Code2,
  Cpu,
  FolderGit2,
  Gauge,
  Home,
  Layers,
  Mail,
  Menu,
  Sliders,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type {
  CharacterActionState,
  PerformanceTier,
  PortfolioData,
  SectionId,
} from '../../types/portfolio';

interface TopNavBarProps {
  data: PortfolioData;
  activeSection: SectionId;
  is2DMode: boolean;
  characterState: CharacterActionState;
  performanceTier: PerformanceTier;
  onSelectSection: (section: SectionId) => void;
  onToggle2DMode: () => void;
  onChangePerformance: (tier: PerformanceTier) => void;
  onOpenEditor: () => void;
}

const NAV_ITEMS: { id: SectionId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'about', label: 'About Me', icon: User },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'contact', label: 'Contact', icon: Mail },
];

const STATE_LABELS: Record<CharacterActionState, string> = {
  sitting_typing: 'Coding at Desk',
  standing_up: 'Standing Up…',
  idle: 'Standing in Studio',
  walking: 'Walking Studio…',
  sitting_down: 'Sitting at Desk…',
  inspecting: 'Inspecting Station',
};

export function TopNavBar({
  data,
  activeSection,
  is2DMode,
  characterState,
  performanceTier,
  onSelectSection,
  onToggle2DMode,
  onChangePerformance,
  onOpenEditor,
}: TopNavBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cyclePerformance = () => {
    const next: PerformanceTier =
      performanceTier === 'high' ? 'balanced' : performanceTier === 'balanced' ? 'low' : 'high';
    onChangePerformance(next);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 pointer-events-none">
      <div className="max-w-7xl mx-auto studio-glass rounded-2xl px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-3 pointer-events-auto">
        {/* Brand Identity + Live Character Telemetry */}
        <button
          onClick={() => onSelectSection('home')}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <div className="relative w-9 h-9 rounded-xl overflow-hidden ring-2 ring-sky-400/50 shrink-0">
            <img
              src={data.profile.portraitUrl}
              alt={data.profile.displayName}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="leading-tight">
            <div className="font-display font-semibold text-sm sm:text-base text-white group-hover:text-sky-300 transition-colors flex items-center gap-1.5">
              <span>{data.profile.displayName}</span>
              <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/25">
                3D Studio
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{is2DMode ? 'Classic Portfolio View' : STATE_LABELS[characterState]}</span>
            </div>
          </div>
        </button>

        {/* Desktop Section Navigation */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-900/65 p-1 rounded-xl border border-slate-800/80">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-500 text-slate-950 font-semibold shadow-sm shadow-sky-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Avatar/Editor, Performance, 2D/3D Switch */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {!is2DMode && (
            <button
              onClick={cyclePerformance}
              title="Switch 3D Graphics Quality (High / Balanced / Low)"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono text-slate-300 hover:text-white bg-slate-900/70 hover:bg-slate-800 border border-slate-700/60 transition-colors cursor-pointer"
            >
              <Gauge className="w-3.5 h-3.5 text-sky-400" />
              <span className="capitalize">{performanceTier}</span>
            </button>
          )}

          <button
            onClick={onOpenEditor}
            title="Avatar Likeness Calibration & Edit Portfolio"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-200 hover:text-white bg-slate-900/75 hover:bg-slate-800 border border-slate-700/70 transition-colors cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Avatar & Edit</span>
          </button>

          <button
            onClick={onToggle2DMode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-sky-500/20 to-indigo-500/20 hover:from-sky-500/30 hover:to-indigo-500/30 text-sky-200 border border-sky-400/35 transition-all cursor-pointer"
          >
            {is2DMode ? (
              <>
                <Layers className="w-3.5 h-3.5 text-sky-300" />
                <span>Enter 3D Studio</span>
              </>
            ) : (
              <>
                <Code2 className="w-3.5 h-3.5 text-sky-300" />
                <span className="hidden sm:inline">Classic 2D View</span>
                <span className="sm:hidden">2D</span>
              </>
            )}
          </button>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl bg-slate-900/80 border border-slate-700/70 text-slate-200"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 max-w-7xl mx-auto studio-glass rounded-2xl p-3 pointer-events-auto grid grid-cols-2 gap-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium ${
                  active
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'bg-slate-900/60 text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          {!is2DMode && (
            <button
              onClick={cyclePerformance}
              className="col-span-2 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-mono bg-slate-900/75 text-slate-300 border border-slate-800"
            >
              <Gauge className="w-3.5 h-3.5 text-sky-400" />
              <span>Graphics Quality: {performanceTier.toUpperCase()} (Tap to change)</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
