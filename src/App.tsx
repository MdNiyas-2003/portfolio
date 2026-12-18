import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Classic2DPortfolio } from './components/Classic2DPortfolio';
import { AvatarAndProfileModal } from './components/HUD/AvatarAndProfileModal';
import { CharacterControlsDock } from './components/HUD/CharacterControlsDock';
import { HeroOverlay } from './components/HUD/HeroOverlay';
import { SectionDrawer } from './components/HUD/SectionDrawer';
import { TopNavBar } from './components/HUD/TopNavBar';
import { LoadingScreen } from './components/LoadingScreen';
import type { StudioCanvasHandle } from './components/StudioCanvas';
import {
  loadPortfolioData,
  resetPortfolioData,
  savePortfolioData,
} from './data/defaultPortfolioData';
import type {
  CharacterActionState,
  PerformanceTier,
  PortfolioData,
  SectionId,
} from './types/portfolio';

const LazyStudioCanvas = lazy(() => import('./components/StudioCanvas'));

function detectInitialPerformanceTier(): PerformanceTier {
  if (typeof window === 'undefined') return 'high';
  const isSmallScreen = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 8;
  if (cores <= 2) return 'low';
  if (isSmallScreen || cores <= 4) return 'balanced';
  return 'high';
}

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function App() {
  const [data, setData] = useState<PortfolioData>(() => loadPortfolioData());
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [is2DMode, setIs2DMode] = useState<boolean>(false);
  const [studioReady, setStudioReady] = useState<boolean>(false);

  const [performanceTier, setPerformanceTier] = useState<PerformanceTier>(() =>
    detectInitialPerformanceTier()
  );
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [drawerSection, setDrawerSection] = useState<SectionId | null>(null);
  const [characterState, setCharacterState] = useState<CharacterActionState>('sitting_typing');
  const [hoveredStation, setHoveredStation] = useState<SectionId | null>(null);
  const [editorOpen, setEditorOpen] = useState<boolean>(false);

  const studioRef = useRef<StudioCanvasHandle | null>(null);

  useEffect(() => {
    const supported = checkWebGLSupport();
    setWebglSupported(supported);
    if (!supported) {
      setIs2DMode(true);
    }
  }, []);

  const handleUpdateData = useCallback((updated: PortfolioData) => {
    setData(updated);
    savePortfolioData(updated);
  }, []);

  const handleResetDefaults = useCallback(() => {
    const fresh = resetPortfolioData();
    setData(fresh);
  }, []);

  const handleSelectSection = useCallback(
    (section: SectionId) => {
      setActiveSection(section);

      if (is2DMode) {
        const el = document.getElementById(`sec-2d-${section}`);
        el?.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      if (section === 'home') {
        setDrawerSection(null);
        studioRef.current?.navigateToSection('home', true);
      } else {
        setDrawerSection(section);
        studioRef.current?.navigateToSection(section, true);
      }
    },
    [is2DMode]
  );

  const handle3DSectionSelect = useCallback((section: SectionId, openDrawer: boolean) => {
    setActiveSection(section);
    setDrawerSection(openDrawer && section !== 'home' ? section : null);
  }, []);

  const handleExportGlb = useCallback(async () => {
    if (!studioRef.current) return;
    const blob = await studioRef.current.exportAvatarAsGlb();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mohamed-niyas-avatar.glb';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#090d16] text-slate-100">
      {/* Persistent Top Studio Navigation */}
      <TopNavBar
        data={data}
        activeSection={activeSection}
        is2DMode={is2DMode}
        characterState={characterState}
        performanceTier={performanceTier}
        onSelectSection={handleSelectSection}
        onToggle2DMode={() => {
          if (!webglSupported) return;
          setIs2DMode((prev) => {
            const next = !prev;
            if (!next) {
              setStudioReady(false);
            }
            return next;
          });
        }}
        onChangePerformance={setPerformanceTier}
        onOpenEditor={() => setEditorOpen(true)}
      />

      {/* Classic 2D Website Mode OR Full Interactive 3D Virtual Developer Studio */}
      {is2DMode ? (
        <Classic2DPortfolio
          data={data}
          webglSupported={webglSupported}
          activeSection={activeSection}
          onEnter3DStudio={() => {
            if (webglSupported) {
              setStudioReady(false);
              setIs2DMode(false);
            }
          }}
        />
      ) : (
        <>
          {!studioReady && (
            <LoadingScreen
              data={data}
              onSelectLowPerf={() => setPerformanceTier('low')}
              onSwitchTo2D={() => setIs2DMode(true)}
            />
          )}

          <Suspense
            fallback={
              <LoadingScreen
                data={data}
                onSelectLowPerf={() => setPerformanceTier('low')}
                onSwitchTo2D={() => setIs2DMode(true)}
              />
            }
          >
            <LazyStudioCanvas
              ref={studioRef}
              data={data}
              performanceTier={performanceTier}
              onReady={() => setStudioReady(true)}
              onWebGLError={() => {
                setWebglSupported(false);
                setIs2DMode(true);
              }}
              onSectionSelect={handle3DSectionSelect}
              onCharacterStateChange={setCharacterState}
              onHoverStationChange={setHoveredStation}
            />
          </Suspense>

          {/* Home Hero Overlay (Hidden while inspecting a section drawer so view stays clean) */}
          <HeroOverlay
            data={data}
            visible={studioReady && !drawerSection}
            hoveredStation={hoveredStation}
            onExplorePortfolio={() => handleSelectSection('projects')}
            onContactMe={() => handleSelectSection('contact')}
          />

          {/* Interactive Character & Camera Controls Dock */}
          {studioReady && (
            <CharacterControlsDock
              characterState={characterState}
              onToggleSitStand={() => studioRef.current?.toggleSitStand()}
              onWalkToDesk={() => {
                setActiveSection('home');
                setDrawerSection(null);
                studioRef.current?.walkToDeskAndSit();
              }}
              onResetHome={() => {
                setActiveSection('home');
                setDrawerSection(null);
                studioRef.current?.resetHome();
              }}
              onJoystickChange={(x, y) => studioRef.current?.setJoystickInput(x, y)}
            />
          )}

          {/* Slide-Over Interactive Portfolio Section Drawer */}
          <SectionDrawer
            section={drawerSection}
            data={data}
            onClose={() => setDrawerSection(null)}
            onUpdateData={handleUpdateData}
            onNavigateSection={handleSelectSection}
          />
        </>
      )}

      {/* Avatar Identity Calibration, .GLB Import/Export & Profile Editor Modal */}
      <AvatarAndProfileModal
        open={editorOpen}
        data={data}
        onClose={() => setEditorOpen(false)}
        onUpdateData={handleUpdateData}
        onResetDefaults={handleResetDefaults}
        onImportGlb={
          !is2DMode
            ? async (file) => {
                await studioRef.current?.loadCustomGlbFile(file);
              }
            : undefined
        }
        onRestoreProceduralAvatar={
          !is2DMode ? () => studioRef.current?.restoreProceduralNiyasAvatar() : undefined
        }
        onExportGlb={!is2DMode ? handleExportGlb : undefined}
      />
    </div>
  );
}

export default App;
