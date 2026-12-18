import {
  Camera,
  Download,
  FileUp,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { PortfolioData } from '../../types/portfolio';

interface AvatarAndProfileModalProps {
  open: boolean;
  data: PortfolioData;
  onClose: () => void;
  onUpdateData: (updated: PortfolioData) => void;
  onResetDefaults: () => void;
  onImportGlb?: (file: File) => Promise<void>;
  onRestoreProceduralAvatar?: () => void;
  onExportGlb?: () => Promise<void>;
}

export function AvatarAndProfileModal({
  open,
  data,
  onClose,
  onUpdateData,
  onResetDefaults,
  onImportGlb,
  onRestoreProceduralAvatar,
  onExportGlb,
}: AvatarAndProfileModalProps) {
  const [tab, setTab] = useState<'avatar' | 'profile'>('avatar');
  const [glbStatus, setGlbStatus] = useState<string | null>(null);

  if (!open) return null;

  const updateAvatar = (patch: Partial<PortfolioData['avatar']>) => {
    onUpdateData({
      ...data,
      avatar: { ...data.avatar, ...patch },
    });
  };

  const updateProfile = (patch: Partial<PortfolioData['profile']>) => {
    onUpdateData({
      ...data,
      profile: { ...data.profile, ...patch },
    });
  };

  const handleImageSlotUpload = (
    file: File,
    onLoaded: (dataUrl: string) => void
  ) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGlbUpload = async (file: File) => {
    if (!onImportGlb) return;
    try {
      setGlbStatus('Loading custom .GLB avatar into 3D studio…');
      await onImportGlb(file);
      updateAvatar({ customGlbName: file.name });
      setGlbStatus(`Loaded custom 3D model: ${file.name}`);
    } catch {
      setGlbStatus('Could not parse .GLB file. Please verify valid GLB/GLTF format.');
    }
  };

  const handleExportGlbClick = async () => {
    if (!onExportGlb) return;
    try {
      setGlbStatus('Exporting Mohamed Niyas 3D Avatar to .GLB…');
      await onExportGlb();
      setGlbStatus('Exported mohamed-niyas-avatar.glb successfully!');
    } catch {
      setGlbStatus('Export failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-2xl max-h-[88vh] studio-glass rounded-3xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Studio Identity & Portfolio Customization
              </h2>
              <p className="text-xs text-slate-400">
                Calibrate 3D character likeness, attach multi-angle photos / .GLB scans, or edit profile details
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 flex items-center gap-2 border-b border-slate-800/70">
          <button
            onClick={() => setTab('avatar')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-colors cursor-pointer ${
              tab === 'avatar'
                ? 'border-sky-400 text-sky-300 bg-sky-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            3D Avatar Likeness & .GLB
          </button>
          <button
            onClick={() => setTab('profile')}
            className={`px-4 py-2 text-xs font-semibold rounded-t-xl border-b-2 transition-colors cursor-pointer ${
              tab === 'profile'
                ? 'border-sky-400 text-sky-300 bg-sky-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Edit Profile & Resume PDF
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {tab === 'avatar' ? (
            <>
              {/* Honest Photogrammetry / Multi-Photo Reference Notice */}
              <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-400/25 flex items-start gap-3.5">
                <UserCheck className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-200 leading-relaxed space-y-1">
                  <div className="font-semibold text-white">
                    Identity Reconstructed from Your Reference Photograph
                  </div>
                  <p className="text-slate-300">
                    Your 3D avatar preserves your warm South Indian skin tone, tapered &amp; swept dark hairstyle, rimless rectangular silver glasses, neat mustache &amp; trimmed chin beard, rolled sky-blue collared shirt, and left-wrist black watch. Because a single front-3/4 photo cannot capture full 360° cranial depth, you can optionally attach <strong>Left &amp; Right Profile reference photos</strong> below or load a full photogrammetry <strong>.GLB</strong> scan anytime.
                  </p>
                </div>
              </div>

              {/* Reference Photo Slots */}
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                  Identity Reference Photographs (Front Loaded • Optional Side Profiles)
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {/* Primary Front Photo */}
                  <label className="group relative h-32 rounded-2xl overflow-hidden border border-sky-400/40 bg-slate-900 cursor-pointer">
                    <img
                      src={data.avatar.referencePhotoFront || data.profile.portraitUrl}
                      alt="Primary Reference"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-slate-950/85 px-2 py-1 text-[10px] font-mono text-sky-300 text-center">
                      Primary Reference ✓
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleImageSlotUpload(f, (url) => {
                            updateAvatar({ referencePhotoFront: url });
                            updateProfile({ portraitUrl: url });
                          });
                        }
                      }}
                    />
                  </label>

                  {/* Optional Left Profile */}
                  <label className="h-32 rounded-2xl overflow-hidden border border-dashed border-slate-700 hover:border-sky-400/50 bg-slate-900/70 flex flex-col items-center justify-center text-center p-2 cursor-pointer relative">
                    {data.avatar.referencePhotoLeft ? (
                      <img
                        src={data.avatar.referencePhotoLeft}
                        alt="Left Profile"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <>
                        <Camera className="w-5 h-5 text-slate-400 mb-1" />
                        <span className="text-[11px] font-medium text-slate-300">
                          + Left Profile Photo
                        </span>
                        <span className="text-[10px] text-slate-500">Optional reference</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageSlotUpload(f, (url) => updateAvatar({ referencePhotoLeft: url }));
                      }}
                    />
                  </label>

                  {/* Optional Right Profile */}
                  <label className="h-32 rounded-2xl overflow-hidden border border-dashed border-slate-700 hover:border-sky-400/50 bg-slate-900/70 flex flex-col items-center justify-center text-center p-2 cursor-pointer relative">
                    {data.avatar.referencePhotoRight ? (
                      <img
                        src={data.avatar.referencePhotoRight}
                        alt="Right Profile"
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <>
                        <Camera className="w-5 h-5 text-slate-400 mb-1" />
                        <span className="text-[11px] font-medium text-slate-300">
                          + Right Profile Photo
                        </span>
                        <span className="text-[10px] text-slate-500">Optional reference</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageSlotUpload(f, (url) => updateAvatar({ referencePhotoRight: url }));
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Live 3D Avatar Calibration Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-900/75 border border-slate-800">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    Skin Complexion
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={data.avatar.skinTone}
                      onChange={(e) => updateAvatar({ skinTone: e.target.value })}
                      className="w-9 h-9 rounded-lg bg-transparent cursor-pointer border border-slate-700"
                    />
                    <span className="text-xs font-mono text-slate-300">{data.avatar.skinTone}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    Collared Shirt Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={data.avatar.shirtColor}
                      onChange={(e) => updateAvatar({ shirtColor: e.target.value })}
                      className="w-9 h-9 rounded-lg bg-transparent cursor-pointer border border-slate-700"
                    />
                    <span className="text-xs font-mono text-slate-300">{data.avatar.shirtColor}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    Trousers Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={data.avatar.trouserColor}
                      onChange={(e) => updateAvatar({ trouserColor: e.target.value })}
                      className="w-9 h-9 rounded-lg bg-transparent cursor-pointer border border-slate-700"
                    />
                    <span className="text-xs font-mono text-slate-300">{data.avatar.trouserColor}</span>
                  </div>
                </div>

                <div className="sm:col-span-3 pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80">
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.avatar.glassesEnabled}
                      onChange={(e) => updateAvatar({ glassesEnabled: e.target.checked })}
                      className="rounded accent-sky-400"
                    />
                    <span>Rimless Rectangular Glasses</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={data.avatar.watchEnabled}
                      onChange={(e) => updateAvatar({ watchEnabled: e.target.checked })}
                      className="rounded accent-sky-400"
                    />
                    <span>Left-Wrist Black Chronograph Watch</span>
                  </label>
                </div>
              </div>

              {/* GLB / GLTF Import & Export Pipeline */}
              <div className="p-4 rounded-2xl bg-slate-900/75 border border-slate-800 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  GLB / GLTF 3D Character Pipeline
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/35 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Import Custom .GLB / .GLTF Avatar</span>
                    <input
                      type="file"
                      accept=".glb,.gltf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleGlbUpload(f);
                      }}
                    />
                  </label>

                  {onExportGlb && (
                    <button
                      onClick={handleExportGlbClick}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Export Studio Avatar (.GLB)</span>
                    </button>
                  )}

                  {data.avatar.customGlbName && onRestoreProceduralAvatar && (
                    <button
                      onClick={() => {
                        onRestoreProceduralAvatar();
                        updateAvatar({ customGlbName: undefined });
                        setGlbStatus('Restored built-in rigged Mohamed Niyas 3D avatar.');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 text-amber-300 text-xs cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore Built-In Rigged Avatar</span>
                    </button>
                  )}
                </div>
                {glbStatus && <p className="text-xs font-mono text-emerald-300">{glbStatus}</p>}
              </div>
            </>
          ) : (
            /* PROFILE & RESUME EDITOR TAB */
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={data.profile.fullName}
                    onChange={(e) => updateProfile({ fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Hero Headline</label>
                  <input
                    type="text"
                    value={data.profile.headline}
                    onChange={(e) => updateProfile({ headline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Role Subtitle</label>
                  <input
                    type="text"
                    value={data.profile.roleSubtitle}
                    onChange={(e) => updateProfile({ roleSubtitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Location</label>
                  <input
                    type="text"
                    value={data.profile.location}
                    onChange={(e) => updateProfile({ location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={data.profile.email}
                    onChange={(e) => updateProfile({ email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Mobile Phone</label>
                  <input
                    type="text"
                    value={data.profile.phone}
                    onChange={(e) => updateProfile({ phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={data.profile.linkedin}
                    onChange={(e) => updateProfile({ linkedin: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={data.profile.github}
                    onChange={(e) => updateProfile({ github: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Tagline</label>
                <input
                  type="text"
                  value={data.profile.tagline}
                  onChange={(e) => updateProfile({ tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  Professional Summary
                </label>
                <textarea
                  rows={3}
                  value={data.profile.summary}
                  onChange={(e) => updateProfile({ summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
              </div>

              {/* Upload Custom PDF Resume */}
              <div className="p-4 rounded-2xl bg-slate-900/75 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-white">Custom PDF Resume File</div>
                  <div className="text-xs text-slate-400">
                    {data.profile.customResumeFileName
                      ? `Attached: ${data.profile.customResumeFileName}`
                      : 'Currently using auto-generated printable resume from your profile.'}
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/35 text-xs font-semibold cursor-pointer">
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Attach PDF</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        handleImageSlotUpload(f, (url) =>
                          updateProfile({
                            customResumeDataUrl: url,
                            customResumeFileName: f.name,
                          })
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800/80 bg-slate-950/70 flex items-center justify-between gap-3">
          <button
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Changes</span>
          </button>

          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save & Return to Studio</span>
          </button>
        </div>
      </div>
    </div>
  );
}
