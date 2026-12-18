import {
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  GraduationCap,
  ImagePlus,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { GithubIcon, LinkedinIcon } from '../icons/BrandIcons';
import type { PortfolioData, ProjectItem, SectionId } from '../../types/portfolio';
import { downloadResume } from '../../utils/resumeGenerator';

interface SectionDrawerProps {
  section: SectionId | null;
  data: PortfolioData;
  onClose: () => void;
  onUpdateData: (updated: PortfolioData) => void;
  onNavigateSection: (sec: SectionId) => void;
}

export function SectionDrawer({
  section,
  data,
  onClose,
  onUpdateData,
  onNavigateSection,
}: SectionDrawerProps) {
  const [skillCategory, setSkillCategory] = useState<string>('All');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [addingProject, setAddingProject] = useState(false);

  // New project draft state
  const [newProj, setNewProj] = useState({
    title: '',
    clientOrContext: '',
    category: 'Flutter Application',
    summary: '',
    technologies: 'Flutter, Dart, REST APIs',
    features: '',
    githubUrl: data.profile.github,
    screenshot: data.projects[0]?.screenshot || '',
  });

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: 'Project / Opportunity Inquiry',
    message: '',
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  if (!section || section === 'home') return null;

  const handleProjectScreenshotUpload = (projId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextProjects = data.projects.map((p) =>
          p.id === projId ? { ...p, screenshot: reader.result as string } : p
        );
        onUpdateData({ ...data, projects: nextProjects });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProjectFieldChange = (projId: string, field: keyof ProjectItem, val: string) => {
    const nextProjects = data.projects.map((p) =>
      p.id === projId ? { ...p, [field]: val } : p
    );
    onUpdateData({ ...data, projects: nextProjects });
  };

  const handleAddNewProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProj.title.trim()) return;
    const created: ProjectItem = {
      id: 'proj-' + Date.now(),
      title: newProj.title.trim(),
      clientOrContext: newProj.clientOrContext.trim() || 'Personal / Client Build',
      category: newProj.category.trim(),
      summary: newProj.summary.trim(),
      technologies: newProj.technologies
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: newProj.features
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: newProj.githubUrl.trim() || data.profile.github,
      screenshot: newProj.screenshot,
    };
    onUpdateData({ ...data, projects: [created, ...data.projects] });
    setAddingProject(false);
    setNewProj({
      title: '',
      clientOrContext: '',
      category: 'Flutter Application',
      summary: '',
      technologies: 'Flutter, Dart, REST APIs',
      features: '',
      githubUrl: data.profile.github,
      screenshot: data.projects[0]?.screenshot || '',
    });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
  };

  const categories = ['All', 'Mobile & State', 'Backend & Cloud', 'Languages & Web', 'Database & Tools', 'Design'];
  const filteredSkills =
    skillCategory === 'All'
      ? data.skills
      : data.skills.filter((s) => s.category === skillCategory);

  return (
    <aside className="fixed top-20 bottom-20 sm:bottom-6 right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-[480px] lg:w-[540px] z-30 studio-glass rounded-3xl flex flex-col overflow-hidden shadow-2xl">
      {/* Drawer Header */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-800/80 flex items-center justify-between gap-3 shrink-0">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-sky-400">
            3D Studio Station
          </span>
          <h2 className="font-display text-xl font-bold text-white capitalize">
            {section === 'about'
              ? 'About Mohamed Niyas'
              : section === 'skills'
              ? 'Interactive Technical Skills'
              : section === 'projects'
              ? 'Featured Projects'
              : section === 'experience'
              ? 'Professional Experience'
              : 'Get In Touch'}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          title="Close Panel & Return to Full 3D Studio"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
        {/* ABOUT ME SECTION */}
        {section === 'about' && (
          <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80">
              <img
                src={data.profile.portraitUrl}
                alt={data.profile.fullName}
                className="w-20 h-20 rounded-2xl object-cover ring-2 ring-sky-400/40 shrink-0"
              />
              <div>
                <h3 className="font-display text-lg font-bold text-white">{data.profile.fullName}</h3>
                <p className="text-xs font-semibold text-sky-300 mt-0.5">
                  Associate Software Engineer • {data.profile.roleSubtitle}
                </p>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>{data.profile.location}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Professional Summary
              </h4>
              <p className="text-sm text-slate-200 leading-relaxed">{data.profile.summary}</p>
              <p className="text-sm text-slate-300 leading-relaxed">{data.profile.journeyStory}</p>
            </div>

            {/* Education */}
            <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-2">
              <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                <GraduationCap className="w-4 h-4" />
                <span>Education</span>
              </div>
              <div className="font-display font-semibold text-white text-sm">
                {data.education.degree}
              </div>
              <div className="text-xs text-slate-300">
                {data.education.institution}, {data.education.location}
              </div>
              <div className="flex items-center justify-between pt-1 text-xs font-mono">
                <span className="text-slate-400">{data.education.period}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  CGPA: {data.education.cgpa}
                </span>
              </div>
            </div>

            {/* Certifications */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
                <Award className="w-4 h-4 text-sky-400" />
                <span>Certifications</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {data.certifications.map((cert, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-100">
                        {cert.title}
                      </div>
                      <div className="text-xs text-slate-400">{cert.issuer}</div>
                    </div>
                    <span className="text-xs font-mono text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded">
                      {cert.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* SKILLS SECTION */}
        {section === 'skills' && (
          <>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSkillCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    skillCategory === cat
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-slate-900/75 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredSkills.map((skill) => (
                <div
                  key={skill.id}
                  className="group p-4 rounded-2xl bg-slate-900/70 hover:bg-slate-800/85 border border-slate-800/90 hover:border-sky-400/40 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: skill.accent }}
                      />
                      <h4 className="font-display font-bold text-sm text-white">{skill.name}</h4>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{skill.category}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">{skill.summary}</p>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${skill.level}%`,
                        backgroundColor: skill.accent,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
              <div className="text-xs font-mono uppercase tracking-wider text-sky-400 mb-2">
                Additional Ecosystem & Release Tooling
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Provider',
                  'Java',
                  'JSON Parsing',
                  'Postman',
                  'Android Studio',
                  'VS Code',
                  'Play Store Deployment',
                  'APK / AAB Generation',
                  'App Signing',
                  'Responsive UI Design',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg text-xs bg-slate-800/90 text-slate-200 border border-slate-700/60"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {/* PROJECTS SECTION */}
        {section === 'projects' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-400">
                Real-world mobile & desktop builds. Click the pencil icon on any card to edit details, screenshots or GitHub links.
              </p>
              <button
                onClick={() => setAddingProject((v) => !v)}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/30 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {addingProject && (
              <form
                onSubmit={handleAddNewProject}
                className="p-4 rounded-2xl bg-slate-900/90 border border-sky-400/40 space-y-3"
              >
                <div className="text-xs font-mono uppercase text-sky-300 font-semibold">
                  Add New Portfolio Project
                </div>
                <input
                  type="text"
                  required
                  placeholder="Project Title"
                  value={newProj.title}
                  onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Client or Context"
                    value={newProj.clientOrContext}
                    onChange={(e) => setNewProj({ ...newProj, clientOrContext: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Technologies (comma separated)"
                    value={newProj.technologies}
                    onChange={(e) => setNewProj({ ...newProj, technologies: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Short project summary"
                  value={newProj.summary}
                  onChange={(e) => setNewProj({ ...newProj, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <textarea
                  rows={3}
                  placeholder="Implemented features (one per line)"
                  value={newProj.features}
                  onChange={(e) => setNewProj({ ...newProj, features: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <input
                  type="url"
                  placeholder="GitHub Repository URL"
                  value={newProj.githubUrl}
                  onChange={(e) => setNewProj({ ...newProj, githubUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddingProject(false)}
                    className="px-3 py-1.5 rounded-lg text-xs text-slate-300 bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950"
                  >
                    Save Project
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-5">
              {data.projects.map((proj) => {
                const isEditing = editingProjectId === proj.id;
                return (
                  <article
                    key={proj.id}
                    className="rounded-2xl bg-slate-900/75 border border-slate-800/90 overflow-hidden hover:border-slate-700 transition-all"
                  >
                    <div className="relative h-44 sm:h-48 w-full bg-slate-950 overflow-hidden">
                      <img
                        src={proj.screenshot}
                        alt={proj.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-950/85 text-sky-300 border border-sky-400/30">
                        {proj.category}
                      </span>
                      <button
                        onClick={() => setEditingProjectId(isEditing ? null : proj.id)}
                        title="Update Screenshot or GitHub Link"
                        className="absolute top-3 right-3 p-2 rounded-xl bg-slate-950/85 hover:bg-sky-500 text-slate-200 hover:text-slate-950 border border-slate-700/70 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 space-y-3">
                      <div>
                        <div className="text-xs font-mono text-emerald-400">
                          {proj.clientOrContext}
                        </div>
                        <h3 className="font-display text-lg font-bold text-white mt-0.5">
                          {proj.title}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {proj.summary}
                      </p>

                      <ul className="space-y-1.5">
                        {proj.features.map((feat, idx) => (
                          <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-sky-500/10 text-sky-300 border border-sky-500/20"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* Quick Edit Screenshot & GitHub URL Drawer */}
                      {isEditing && (
                        <div className="p-3.5 rounded-xl bg-slate-950/90 border border-sky-500/35 space-y-2.5">
                          <div className="text-[11px] font-mono text-sky-300 uppercase">
                            Edit Project Details, Screenshot & Links
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-dashed border-slate-600 text-xs text-slate-200 cursor-pointer">
                              <ImagePlus className="w-4 h-4 text-sky-400" />
                              <span>Upload Custom Project Screenshot</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleProjectScreenshotUpload(proj.id, f);
                                }}
                              />
                            </label>
                            <input
                              type="url"
                              value={proj.githubUrl}
                              onChange={(e) =>
                                handleProjectFieldChange(proj.id, 'githubUrl', e.target.value)
                              }
                              placeholder="GitHub Repository URL"
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                            <input
                              type="url"
                              value={proj.liveUrl || ''}
                              onChange={(e) =>
                                handleProjectFieldChange(proj.id, 'liveUrl', e.target.value)
                              }
                              placeholder="Optional Live Demo / APK URL"
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                            <input
                              key={proj.id + '-title'}
                              type="text"
                              defaultValue={proj.title}
                              onBlur={(e) => handleProjectFieldChange(proj.id, 'title', e.target.value)}
                              placeholder="Project title"
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                            <textarea
                              key={proj.id + '-summary'}
                              rows={3}
                              defaultValue={proj.summary}
                              onBlur={(e) => handleProjectFieldChange(proj.id, 'summary', e.target.value)}
                              placeholder="Project summary"
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                            <input
                              key={proj.id + '-tech'}
                              type="text"
                              defaultValue={proj.technologies.join(', ')}
                              onBlur={(e) =>
                                onUpdateData({
                                  ...data,
                                  projects: data.projects.map((p) =>
                                    p.id === proj.id
                                      ? { ...p, technologies: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) }
                                      : p
                                  ),
                                })
                              }
                              placeholder="Technologies (comma separated)"
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                            <textarea
                              key={proj.id + '-features'}
                              rows={4}
                              defaultValue={proj.features.join('\n')}
                              onBlur={(e) =>
                                onUpdateData({
                                  ...data,
                                  projects: data.projects.map((p) =>
                                    p.id === proj.id
                                      ? { ...p, features: e.target.value.split('\n').map((t) => t.trim()).filter(Boolean) }
                                      : p
                                  ),
                                })
                              }
                              placeholder="Implemented features (one per line)"
                              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                          </div>
                        </div>
                      )}

                      <div className="pt-2 flex items-center gap-2.5">
                        {proj.githubUrl && (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors"
                          >
                            <GithubIcon className="w-3.5 h-3.5" />
                            <span>GitHub</span>
                          </a>
                        )}
                        {proj.liveUrl && (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Live Preview</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* EXPERIENCE SECTION */}
        {section === 'experience' && (
          <>
            <div className="relative pl-5 border-l-2 border-sky-500/40 space-y-6">
              {data.experience.map((exp, idx) => (
                <div key={exp.id} className="relative">
                  <span
                    className={`absolute -left-[27px] top-1.5 w-3.5 h-3.5 rounded-full ring-4 ring-slate-950 ${
                      idx === 0 ? 'bg-sky-400' : 'bg-emerald-400'
                    }`}
                  />
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/75 border border-slate-800/90 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/25">
                        {exp.period}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 uppercase">
                        {exp.type}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-white">
                        {exp.role}
                      </h3>
                      <div className="text-xs sm:text-sm font-semibold text-emerald-300 flex items-center gap-1.5 mt-0.5">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>
                          {exp.company} • {exp.location}
                        </span>
                      </div>
                    </div>

                    <ul className="space-y-1.5">
                      {exp.responsibilities.map((item, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-start gap-2 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-white">Want a printable copy?</div>
                <div className="text-xs text-slate-400">
                  Download Mohamed Niyas&apos;s complete formatted resume.
                </div>
              </div>
              <button
                onClick={() => downloadResume(data)}
                className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Resume</span>
              </button>
            </div>
          </>
        )}

        {/* CONTACT SECTION */}
        {section === 'contact' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={`mailto:${data.profile.email}`}
                className="p-3.5 rounded-2xl bg-slate-900/75 hover:bg-slate-800 border border-slate-800 flex items-center gap-3 transition-colors"
              >
                <div className="p-2.5 rounded-xl bg-sky-500/15 text-sky-400">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-slate-400">Email</div>
                  <div className="text-xs font-semibold text-white truncate">
                    {data.profile.email}
                  </div>
                </div>
              </a>

              <a
                href={`tel:${data.profile.phone.replace(/\s+/g, '')}`}
                className="p-3.5 rounded-2xl bg-slate-900/75 hover:bg-slate-800 border border-slate-800 flex items-center gap-3 transition-colors"
              >
                <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-slate-400">Mobile</div>
                  <div className="text-xs font-semibold text-white truncate">
                    {data.profile.phone}
                  </div>
                </div>
              </a>

              <a
                href={data.profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-2xl bg-slate-900/75 hover:bg-slate-800 border border-slate-800 flex items-center gap-3 transition-colors"
              >
                <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400">
                  <LinkedinIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-slate-400">LinkedIn</div>
                  <div className="text-xs font-semibold text-white truncate">mohamed-niyas-s</div>
                </div>
              </a>

              <a
                href={data.profile.github}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-2xl bg-slate-900/75 hover:bg-slate-800 border border-slate-800 flex items-center gap-3 transition-colors"
              >
                <div className="p-2.5 rounded-xl bg-purple-500/15 text-purple-300">
                  <GithubIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-slate-400">GitHub</div>
                  <div className="text-xs font-semibold text-white truncate">@Mdniyas</div>
                </div>
              </a>
            </div>

            <button
              onClick={() => downloadResume(data)}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 text-slate-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Official Resume ({data.profile.displayName})</span>
            </button>

            {/* Contact Form */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/75 border border-slate-800/90">
              <h3 className="font-display text-base font-bold text-white mb-1">
                Send a Direct Message
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Have a Flutter mobile, desktop, or full-stack role or project in mind? Reach out below.
              </p>

              {contactSubmitted ? (
                <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Message Prepared for Mohamed Niyas!</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Thank you, <strong>{contactForm.name}</strong>. Click below to dispatch directly via your email client to{' '}
                    <span className="text-sky-300">{data.profile.email}</span>, or send another message.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`mailto:${data.profile.email}?subject=${encodeURIComponent(
                        contactForm.subject
                      )}&body=${encodeURIComponent(
                        `From: ${contactForm.name} (${contactForm.email})\n\n${contactForm.message}`
                      )}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-400 text-slate-950"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Open in Mail App</span>
                    </a>
                    <button
                      onClick={() => {
                        setContactSubmitted(false);
                        setContactForm({
                          name: '',
                          email: '',
                          subject: 'Project / Opportunity Inquiry',
                          message: '',
                        });
                      }}
                      className="px-3 py-2 rounded-xl text-xs text-slate-300 bg-slate-800"
                    >
                      New Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-sky-400 focus:outline-none text-xs text-white"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Your Email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-sky-400 focus:outline-none text-xs text-white"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Subject"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-sky-400 focus:outline-none text-xs text-white"
                  />
                  <textarea
                    rows={4}
                    required
                    placeholder="Write your message..."
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-sky-400 focus:outline-none text-xs text-white resize-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>

      {/* Footer Quick Next-Station Bar */}
      <div className="px-5 py-3 border-t border-slate-800/80 bg-slate-950/60 flex items-center justify-between text-xs shrink-0">
        <span className="text-slate-400">Travel to another studio station:</span>
        <div className="flex items-center gap-1.5">
          {(['about', 'skills', 'projects', 'experience', 'contact'] as SectionId[])
            .filter((s) => s !== section)
            .slice(0, 3)
            .map((sec) => (
              <button
                key={sec}
                onClick={() => onNavigateSection(sec)}
                className="px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-sky-500 hover:text-slate-950 text-slate-200 capitalize transition-colors cursor-pointer"
              >
                {sec}
              </button>
            ))}
        </div>
      </div>
    </aside>
  );
}
