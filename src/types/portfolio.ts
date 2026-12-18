export type SectionId =
  | 'home'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'contact';

export type PerformanceTier = 'high' | 'balanced' | 'low';

export type CharacterActionState =
  | 'sitting_typing'
  | 'standing_up'
  | 'idle'
  | 'walking'
  | 'sitting_down'
  | 'inspecting';

export type CameraMode = 'cinematic_desk' | 'third_person' | 'station_focus' | 'free_orbit';

export interface SkillItem {
  id: string;
  name: string;
  category: 'Mobile & State' | 'Backend & Cloud' | 'Languages & Web' | 'Database & Tools' | 'Design';
  level: number; // 1-100 visual familiarity indicator
  accent: string;
  summary: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  clientOrContext: string;
  category: string;
  summary: string;
  technologies: string[];
  features: string[];
  screenshot: string;
  githubUrl: string;
  liveUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  type: string;
  responsibilities: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  period: string;
  cgpa: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  year: string;
}

export interface FaceCalibration {
  cx: number;
  eyeY: number;
  eyeSpan: number;
}

export interface AvatarAppearanceConfig {
  skinTone: string;
  shirtColor: string;
  trouserColor: string;
  glassesEnabled: boolean;
  watchEnabled: boolean;
  mustacheIntensity: number;
  referencePhotoFront: string;
  referencePhotoLeft?: string;
  referencePhotoRight?: string;
  usePhotoFace: boolean;
  faceCalib: FaceCalibration;
  customGlbName?: string;
}

export interface PortfolioData {
  profile: {
    fullName: string;
    displayName: string;
    headline: string;
    roleSubtitle: string;
    tagline: string;
    location: string;
    email: string;
    phone: string;
    linkedin: string;
    github: string;
    summary: string;
    journeyStory: string;
    yearsExperience: string;
    portraitUrl: string;
    customResumeDataUrl?: string;
    customResumeFileName?: string;
  };
  education: EducationItem;
  certifications: CertificationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  avatar: AvatarAppearanceConfig;
}

export interface StudioStationInfo {
  id: SectionId;
  label: string;
  subtitle: string;
  targetPosition: [number, number, number]; // Where character stands
  lookAtPosition: [number, number, number]; // What character faces
  cameraOffset: [number, number, number];   // Preferred station camera offset
}
