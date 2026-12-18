import { Armchair, Footprints, Gamepad2, Laptop, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CharacterActionState } from '../../types/portfolio';

interface CharacterControlsDockProps {
  characterState: CharacterActionState;
  onToggleSitStand: () => void;
  onWalkToDesk: () => void;
  onResetHome: () => void;
  onJoystickChange: (x: number, y: number) => void;
}

export function CharacterControlsDock({
  characterState,
  onToggleSitStand,
  onWalkToDesk,
  onResetHome,
  onJoystickChange,
}: CharacterControlsDockProps) {
  const [showTouchPad, setShowTouchPad] = useState(false);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const padRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const isTouch =
      'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
    if (isTouch) {
      setShowTouchPad(true);
    }
  }, []);

  const updateStick = (clientX: number, clientY: number) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnobOffset({ x: dx, y: dy });
    onJoystickChange(dx / maxR, dy / maxR);
  };

  const releaseStick = () => {
    draggingRef.current = false;
    setKnobOffset({ x: 0, y: 0 });
    onJoystickChange(0, 0);
  };

  const isSitting = characterState === 'sitting_typing';
  const isBusyTransition = characterState === 'standing_up' || characterState === 'sitting_down';

  return (
    <>
      {/* Virtual Touch Analog Joystick for Android / Mobile / Tablet */}
      {showTouchPad && (
        <div className="fixed right-4 bottom-24 sm:bottom-28 z-30 pointer-events-auto select-none touch-none">
          <div
            ref={padRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              draggingRef.current = true;
              updateStick(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (draggingRef.current) updateStick(e.clientX, e.clientY);
            }}
            onPointerUp={releaseStick}
            onPointerCancel={releaseStick}
            className="w-24 h-24 rounded-full studio-glass flex items-center justify-center relative border border-sky-400/30 shadow-xl cursor-grab active:cursor-grabbing"
            title="Drag to walk Mohamed Niyas around the studio"
          >
            <div className="absolute inset-2 rounded-full border border-dashed border-slate-600/50 pointer-events-none" />
            <span className="absolute top-1.5 text-[9px] font-mono text-slate-400 pointer-events-none">W</span>
            <span className="absolute bottom-1.5 text-[9px] font-mono text-slate-400 pointer-events-none">S</span>
            <span className="absolute left-2 text-[9px] font-mono text-slate-400 pointer-events-none">A</span>
            <span className="absolute right-2 text-[9px] font-mono text-slate-400 pointer-events-none">D</span>
            <div
              style={{
                transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
              }}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 shadow-md shadow-sky-500/40 border border-white/40 pointer-events-none transition-transform duration-75"
            />
          </div>
        </div>
      )}

      {/* Bottom Interactive Character Action Dock */}
      <div className="fixed bottom-3 sm:bottom-5 right-3 sm:right-6 left-3 sm:left-auto z-30 pointer-events-none flex flex-col items-end gap-2">
        <div className="hidden xl:flex items-center gap-3 px-3.5 py-1.5 rounded-full studio-glass-subtle text-[11px] font-mono text-slate-300 pointer-events-auto">
          <span>
            <strong className="text-sky-300">W A S D</strong> Move Avatar
          </span>
          <span className="text-slate-600">•</span>
          <span>
            <strong className="text-sky-300">Drag</strong> Rotate Camera
          </span>
          <span className="text-slate-600">•</span>
          <span>
            <strong className="text-sky-300">Click</strong> Floor / Stations
          </span>
          <span className="text-slate-600">•</span>
          <span>
            <strong className="text-sky-300">E</strong> Sit / Stand
          </span>
        </div>

        <div className="w-full sm:w-auto studio-glass rounded-2xl p-1.5 flex items-center justify-between sm:justify-end gap-1.5 pointer-events-auto">
          <button
            onClick={onToggleSitStand}
            disabled={isBusyTransition}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 transition-all cursor-pointer"
          >
            {isSitting ? (
              <>
                <Footprints className="w-3.5 h-3.5" />
                <span>Stand Up & Walk</span>
              </>
            ) : (
              <>
                <Armchair className="w-3.5 h-3.5" />
                <span>Sit & Work</span>
              </>
            )}
          </button>

          {!isSitting && (
            <button
              onClick={onWalkToDesk}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition-colors cursor-pointer"
              title="Walk back to computer desk and resume coding"
            >
              <Laptop className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Walk to Desk</span>
            </button>
          )}

          <button
            onClick={onResetHome}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/70 transition-colors cursor-pointer"
            title="Return to Home Workspace Camera"
          >
            <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Home View</span>
          </button>

          <button
            onClick={() => setShowTouchPad((v) => !v)}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              showTouchPad
                ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                : 'bg-slate-800/90 border-slate-700/70 text-slate-300 hover:text-white'
            }`}
            title="Toggle On-Screen Movement Joystick"
          >
            <Gamepad2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
}
