import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { StudioEngine } from '../three/StudioEngine';
import type {
  AvatarAppearanceConfig,
  CameraMode,
  CharacterActionState,
  PerformanceTier,
  PortfolioData,
  SectionId,
} from '../types/portfolio';

export interface StudioCanvasHandle {
  navigateToSection: (section: SectionId, walkCharacter?: boolean) => void;
  toggleSitStand: () => void;
  walkToDeskAndSit: () => void;
  resetHome: () => void;
  setCameraMode: (mode: CameraMode) => void;
  setJoystickInput: (x: number, y: number) => void;
  loadCustomGlbFile: (file: File) => Promise<void>;
  restoreProceduralNiyasAvatar: () => void;
  exportAvatarAsGlb: () => Promise<Blob>;
}

interface StudioCanvasProps {
  data: PortfolioData;
  performanceTier: PerformanceTier;
  onReady: () => void;
  onWebGLError: () => void;
  onSectionSelect: (section: SectionId, openDrawer: boolean) => void;
  onCharacterStateChange: (state: CharacterActionState) => void;
  onHoverStationChange: (section: SectionId | null) => void;
}

const StudioCanvas = forwardRef<StudioCanvasHandle, StudioCanvasProps>(
  (
    {
      data,
      performanceTier,
      onReady,
      onWebGLError,
      onSectionSelect,
      onCharacterStateChange,
      onHoverStationChange,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const engineRef = useRef<StudioEngine | null>(null);

    useImperativeHandle(ref, () => ({
      navigateToSection: (section, walk = true) => {
        engineRef.current?.navigateToSection(section, walk);
      },
      toggleSitStand: () => {
        engineRef.current?.toggleSitStand();
      },
      walkToDeskAndSit: () => {
        engineRef.current?.walkToDeskAndSit();
      },
      resetHome: () => {
        engineRef.current?.resetHome();
      },
      setCameraMode: (mode) => {
        engineRef.current?.setCameraMode(mode);
      },
      setJoystickInput: (x, y) => {
        engineRef.current?.setJoystickInput(x, y);
      },
      loadCustomGlbFile: async (file) => {
        if (engineRef.current) {
          await engineRef.current.loadCustomGlbFile(file);
        }
      },
      restoreProceduralNiyasAvatar: () => {
        engineRef.current?.restoreProceduralNiyasAvatar();
      },
      exportAvatarAsGlb: async () => {
        if (!engineRef.current) throw new Error('3D Engine not ready');
        return engineRef.current.exportAvatarAsGlb();
      },
    }));

    useEffect(() => {
      if (!containerRef.current) return;
      if (!StudioEngine.isWebGLAvailable()) {
        onWebGLError();
        return;
      }

      try {
        const engine = new StudioEngine(containerRef.current, data, performanceTier, {
          onSectionSelect,
          onCharacterStateChange,
          onHoverStationChange,
        });
        engineRef.current = engine;
        const timer = window.setTimeout(() => onReady(), 220);
        return () => {
          window.clearTimeout(timer);
          engine.dispose();
          engineRef.current = null;
        };
      } catch {
        onWebGLError();
      }
      // Only mount/unmount engine once; updates go through dedicated effects below
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      engineRef.current?.setPerformanceTier(performanceTier);
    }, [performanceTier]);

    useEffect(() => {
      engineRef.current?.updatePortfolioData(data);
    }, [data]);

    const prevAvatarRef = useRef<AvatarAppearanceConfig>(data.avatar);
    useEffect(() => {
      if (prevAvatarRef.current !== data.avatar) {
        prevAvatarRef.current = data.avatar;
        engineRef.current?.updateAvatarAppearance(data.avatar);
      }
    }, [data.avatar]);

    return (
      <div
        ref={containerRef}
        className="fixed inset-0 w-full h-full select-none touch-none overflow-hidden"
        aria-label="Interactive 3D Virtual Developer Studio of Mohamed Niyas"
      />
    );
  }
);

StudioCanvas.displayName = 'StudioCanvas';
export default StudioCanvas;
