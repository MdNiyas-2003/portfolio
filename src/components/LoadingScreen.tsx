import { Code2, Gauge, Sparkles } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';

interface LoadingScreenProps {
  data: PortfolioData;
  onSwitchTo2D: () => void;
  onSelectLowPerf: () => void;
}

export function LoadingScreen({
  data,
  onSwitchTo2D,
  onSelectLowPerf,
}: LoadingScreenProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#070a12] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-6">
        <div className="relative mx-auto w-24 h-24 rounded-3xl overflow-hidden ring-2 ring-sky-400/50 shadow-2xl shadow-sky-500/20">
          <img
            src={data.profile.portraitUrl}
            alt={data.profile.displayName}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 text-[11px] font-mono text-sky-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>INITIALIZING 3D DEVELOPER WORKSPACE</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {data.profile.fullName}
          </h1>
          <p className="text-sm text-slate-400">{data.profile.roleSubtitle}</p>
        </div>

        {/* Smooth Progress Indicator */}
        <div className="space-y-2">
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400 animate-pulse" />
          </div>
          <p className="text-xs font-mono text-slate-400">
            Preparing PBR studio lighting, dual monitors &amp; rigged avatar…
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={onSelectLowPerf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
          >
            <Gauge className="w-3.5 h-3.5 text-sky-400" />
            <span>Load in Low-Power Mode</span>
          </button>

          <button
            onClick={onSwitchTo2D}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Open Classic 2D Portfolio</span>
          </button>
        </div>
      </div>
    </div>
  );
}
