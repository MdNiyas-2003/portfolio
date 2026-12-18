import windowScenery from '../assets/window-scenery.jpg';
import projHrms from '../assets/proj-hrms.jpg';
import projSettlement from '../assets/proj-settlement.jpg';
import projRental from '../assets/proj-rental.jpg';
import { BUNDLED_PHOTO, DEFAULT_FACE_CALIB, PLACEHOLDER_PORTRAIT } from './userPhoto';
import projCarryex from '../assets/proj-carryex.jpg';
import type { PortfolioData, SectionId, StudioStationInfo } from '../types/portfolio';

export const STUDIO_WINDOW_SCENERY = windowScenery;

export const STUDIO_STATIONS: Record<SectionId, StudioStationInfo> = {
  home: {
    id: 'home',
    label: 'Workspace Desk',
    subtitle: 'Primary Flutter & Desktop Command Station',
    targetPosition: [0.0, 0, -0.35],
    lookAtPosition: [0.0, 0.9, -2.0],
    cameraOffset: [1.85, 1.65, 1.35],
  },
  about: {
    id: 'about',
    label: 'About & Library',
    subtitle: 'Profile, B.E. CSE Education & Certifications',
    targetPosition: [-2.15, 0, 1.15],
    lookAtPosition: [-3.35, 1.35, 1.15],
    cameraOffset: [1.95, 1.6, 1.1],
  },
  skills: {
    id: 'skills',
    label: '3D Tech Matrix',
    subtitle: 'Flutter, Dart, GetX, Supabase & Full-Stack Core',
    targetPosition: [2.15, 0, -0.85],
    lookAtPosition: [3.55, 1.4, -0.85],
    cameraOffset: [-2.0, 1.6, 1.15],
  },
  projects: {
    id: 'projects',
    label: 'Projects Gallery',
    subtitle: 'Production Mobile & Desktop Builds',
    targetPosition: [2.15, 0, 1.55],
    lookAtPosition: [3.55, 1.35, 1.55],
    cameraOffset: [-2.1, 1.6, 0.95],
  },
  experience: {
    id: 'experience',
    label: 'Career Timeline',
    subtitle: 'Bonbloc Technologies & SSRTIC Journey',
    targetPosition: [0.25, 0, 1.85],
    lookAtPosition: [0.25, 1.45, 3.45],
    cameraOffset: [-1.45, 1.65, -1.95],
  },
  contact: {
    id: 'contact',
    label: 'Connect Kiosk',
    subtitle: 'Direct Contact, Resume & Social Channels',
    targetPosition: [-1.85, 0, 2.05],
    lookAtPosition: [-1.85, 1.25, 3.35],
    cameraOffset: [1.45, 1.6, -1.85],
  },
};

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  profile: {
    fullName: 'S. Mohamed Niyas',
    displayName: 'Mohamed Niyas',
    headline: "Hi, I'm Mohamed Niyas",
    roleSubtitle: 'Flutter Developer | Software Developer',
    tagline: 'Building beautiful, responsive and practical applications.',
    location: 'Kuttalam, Mayiladuthurai, Tamil Nadu, India',
    email: 'smohamedniyas46@gmail.com',
    phone: '+91 9043001375',
    linkedin: 'https://www.linkedin.com/in/mohamed-niyas-s-2a775935b/',
    github: 'https://github.com/Mdniyas',
    yearsExperience: '1+ Year Professional Experience',
    summary:
      'Flutter Developer and Associate Software Engineer with 1 year of professional experience developing cross-platform mobile and Windows desktop applications using Flutter and Dart. Experienced in REST API integration, GetX state management, responsive UI architecture, and application performance optimization.',
    journeyStory:
      'After graduating with a B.E. in Computer Science and Engineering (8.25 CGPA) from Annai College of Engineering and Technology and completing a Java Full Stack internship at SSRTIC in Papanasam, I joined Bonbloc Technologies in Chennai as an Associate Software Engineer. Today I build modular Flutter mobile suites, enterprise Windows desktop applications and management systems.',
    portraitUrl: BUNDLED_PHOTO ?? PLACEHOLDER_PORTRAIT,
  },
  education: {
    degree: 'Bachelor of Engineering (B.E.) – Computer Science and Engineering',
    institution: 'Annai College of Engineering and Technology',
    location: 'Kumbakonam, Tamil Nadu, India',
    period: 'October 2021 – May 2025',
    cgpa: '8.25 / 10',
  },
  certifications: [
    {
      title: 'Flutter Development Certification',
      issuer: 'LinkedIn Learning',
      year: '2025',
    },
    {
      title: 'Java Full Stack Development Certification',
      issuer: 'SSRTIC',
      year: '2025',
    },
    {
      title: 'Prompt Engineering for Generative AI',
      issuer: 'LinkedIn Learning',
      year: '2025',
    },
    {
      title: 'Figma Essential Training',
      issuer: 'LinkedIn Learning',
      year: '2025',
    },
  ],
  skills: [
    {
      id: 'flutter',
      name: 'Flutter',
      category: 'Mobile & State',
      level: 94,
      accent: '#38bdf8',
      summary: 'Cross-platform Android mobile & Windows desktop executable (.exe) development with custom responsive UIs.',
    },
    {
      id: 'dart',
      name: 'Dart',
      category: 'Mobile & State',
      level: 92,
      accent: '#0ea5e9',
      summary: 'Asynchronous programming, strong typing, JSON serialization, and clean modular architecture.',
    },
    {
      id: 'getx',
      name: 'GetX',
      category: 'Mobile & State',
      level: 90,
      accent: '#818cf8',
      summary: 'Reactive state management, dependency injection, and modular route navigation (plus Provider).',
    },
    {
      id: 'rest-apis',
      name: 'REST APIs',
      category: 'Backend & Cloud',
      level: 91,
      accent: '#34d399',
      summary: 'RESTful integration, NetSuite ERP workflows, JSON parsing, Postman validation, and error handling.',
    },
    {
      id: 'firebase',
      name: 'Firebase',
      category: 'Backend & Cloud',
      level: 84,
      accent: '#fbbf24',
      summary: 'Cloud services, authentication, push notifications, and real-time mobile app infrastructure.',
    },
    {
      id: 'supabase',
      name: 'Supabase',
      category: 'Backend & Cloud',
      level: 85,
      accent: '#10b981',
      summary: 'Real-time database subscriptions, user authentication, and backend pipelines.',
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      category: 'Languages & Web',
      level: 80,
      accent: '#facc15',
      summary: 'Interactive web frontend logic, asynchronous DOM/API integration, and full-stack fundamentals.',
    },
    {
      id: 'html',
      name: 'HTML',
      category: 'Languages & Web',
      level: 88,
      accent: '#fb923c',
      summary: 'Semantic, accessible document structure for responsive web applications.',
    },
    {
      id: 'css',
      name: 'CSS',
      category: 'Languages & Web',
      level: 86,
      accent: '#60a5fa',
      summary: 'Responsive layouts, modern flexbox/grid styling, and clean user-friendly interfaces.',
    },
    {
      id: 'sql',
      name: 'SQL & MySQL',
      category: 'Database & Tools',
      level: 82,
      accent: '#2dd4bf',
      summary: 'Relational schema fundamentals, writing efficient SQL queries, and structured data management.',
    },
    {
      id: 'git',
      name: 'Git & GitHub',
      category: 'Database & Tools',
      level: 89,
      accent: '#f87171',
      summary: 'Branching workflows, code reviews, team collaboration, Play Store APK/AAB signing & release builds.',
    },
    {
      id: 'uiux-figma',
      name: 'UI/UX & Figma',
      category: 'Design',
      level: 84,
      accent: '#e879f9',
      summary: 'Wireframing, component design systems, Figma prototyping, and performance-conscious UI rendering.',
    },
  ],
  projects: [
    {
      id: 'hrms-mobile-suite',
      title: 'HRMS Mobile Application Suite',
      clientOrContext: 'Impal & TSSF',
      category: 'Enterprise Mobile Application',
      summary:
        'Production-grade Human Resource Management System mobile application deployed for enterprise clients Impal and TSSF, streamlining daily employee operations.',
      technologies: ['Flutter', 'Dart', 'GetX', 'REST APIs', 'Android'],
      features: [
        'Developed 5 core production modules: Attendance, Leave Management, Payslip, Travel Approval, and Profile Management.',
        'Integrated RESTful APIs for real-time data synchronization between mobile clients and backend services with structured JSON parsing and error handling.',
        'Implemented GetX-based route navigation, dependency injection, and reactive state management for a maintainable codebase.',
      ],
      screenshot: projHrms,
      githubUrl: 'https://github.com/Mdniyas',
    },
    {
      id: 'customer-invoice-settlement',
      title: 'Customer & Vendor Invoice Settlement Desktop App',
      clientOrContext: 'Sundaram Motors',
      category: 'Windows Desktop & NetSuite Integration',
      summary:
        'Standalone Windows desktop executable (.exe) built with Flutter Desktop and NetSuite integration for Sundaram Motors to manage customer invoice and vendor settlement workflows.',
      technologies: ['Flutter Desktop', 'Dart', 'NetSuite Integration', 'Windows EXE', 'REST APIs'],
      features: [
        'Built a native Windows desktop executable (.exe) application tailored for finance teams handling customer invoice and vendor settlements.',
        'Designed intuitive settlement tracking screens featuring form data validation, multi-step approval workflows, and real-time backend & NetSuite synchronization.',
        'Leveraged Flutter desktop architecture to deliver fast table rendering and reliable enterprise desktop usability.',
      ],
      screenshot: projSettlement,
      githubUrl: 'https://github.com/Mdniyas',
    },
    {
      id: 'vehicle-rental-management',
      title: 'Vehicle Rental Management',
      clientOrContext: 'Rental Management Project',
      category: 'Management Application',
      summary:
        'Vehicle rental management project. Click the pencil icon (top-right of this card) to add your own summary, tech stack, implemented features, real screenshot and GitHub link.',
      technologies: ['Add your tech stack'],
      features: ['Add the features you actually implemented (edit with the pencil icon).'],
      screenshot: projRental,
      githubUrl: 'https://github.com/Mdniyas',
    },
    {
      id: 'carryex-logistics',
      title: 'Logistics Driver Tracking App',
      clientOrContext: 'CarryEx',
      category: 'Location & Fleet Mobile App',
      summary:
        'Mobile logistics application built for CarryEx enabling real-time tracking of goods across active delivery routes for drivers and dispatch coordinators.',
      technologies: ['Flutter', 'Dart', 'GPS / Location Services', 'REST APIs'],
      features: [
        'Developed real-time route and shipment tracking workflows connecting field drivers with dispatchers.',
        'Integrated mobile GPS and location services to broadcast live driver position updates and shipment status visibility.',
        'Built delivery management screens for route assignment, goods verification, and milestone status updates.',
      ],
      screenshot: projCarryex,
      githubUrl: 'https://github.com/Mdniyas',
    },
  ],
  experience: [
    {
      id: 'bonbloc-ase',
      role: 'Associate Software Engineer',
      company: 'Bonbloc Technologies',
      location: 'Chennai, India',
      period: 'July 2025 – July 2026',
      type: 'Full-Time',
      responsibilities: [
        'Developed and maintained cross-platform mobile and desktop applications using Flutter and Dart.',
        'Integrated RESTful APIs to enable seamless communication between client applications and backend services.',
        'Designed and implemented responsive, user-friendly UI screens for Android and Windows applications.',
        'Utilized GetX for state management, dependency injection, and modular navigation.',
        'Collaborated closely with backend developers and QA teams to deliver production software solutions.',
        'Participated in debugging, code reviews, testing, and UI/API performance optimization.',
        'Worked with Git and GitHub for version control, Play Store APK/AAB signing, and release build management.',
      ],
    },
    {
      id: 'ssrtic-intern',
      role: 'Full Stack Developer (Java) Intern',
      company: 'SSRTIC',
      location: 'Papanasam, India',
      period: 'Dec 2024 – June 2025',
      type: 'Internship',
      responsibilities: [
        'Gained foundational practical experience in full-stack web development using Java, JavaScript, and SQL.',
        'Assisted in developing web applications by integrating frontend interfaces with backend components.',
        'Worked with HTML and CSS to craft responsive and user-friendly web layouts.',
        'Applied relational database fundamentals, including writing SQL queries and managing structured data.',
        'Strengthened debugging workflows, application flow analysis, and structured problem-solving techniques.',
      ],
    },
  ],
  avatar: {
    skinTone: '#8a5a3c',
    shirtColor: '#1b2745', // navy suit jacket (matches reference photo)
    trouserColor: '#171d30',
    glassesEnabled: false,
    watchEnabled: false,
    mustacheIntensity: 0.9,
    referencePhotoFront: BUNDLED_PHOTO ?? '',
    usePhotoFace: !!BUNDLED_PHOTO,
    faceCalib: { ...DEFAULT_FACE_CALIB },
  },
};

const STORAGE_KEY = 'mohamed_niyas_3d_portfolio_v2';

export function loadPortfolioData(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      ...DEFAULT_PORTFOLIO_DATA,
      ...parsed,
      profile: {
        ...DEFAULT_PORTFOLIO_DATA.profile,
        ...(parsed.profile || {}),
      },
      avatar: {
        ...DEFAULT_PORTFOLIO_DATA.avatar,
        ...(parsed.avatar || {}),
      },
      projects:
        Array.isArray(parsed.projects) && parsed.projects.length > 0
          ? parsed.projects
          : DEFAULT_PORTFOLIO_DATA.projects,
      skills:
        Array.isArray(parsed.skills) && parsed.skills.length > 0
          ? parsed.skills
          : DEFAULT_PORTFOLIO_DATA.skills,
      experience:
        Array.isArray(parsed.experience) && parsed.experience.length > 0
          ? parsed.experience
          : DEFAULT_PORTFOLIO_DATA.experience,
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export function savePortfolioData(data: PortfolioData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues silently
  }
}

export function resetPortfolioData(): PortfolioData {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_PORTFOLIO_DATA;
}
