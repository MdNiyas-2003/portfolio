import {
  Award,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import type { PortfolioData, SectionId } from '../types/portfolio';
import { downloadResume } from '../utils/resumeGenerator';
import { GithubIcon, LinkedinIcon } from './icons/BrandIcons';

interface Classic2DPortfolioProps {
  data: PortfolioData;
  webglSupported: boolean;
  onEnter3DStudio: () => void;
  activeSection?: SectionId;
}

export function Classic2DPortfolio({
  data,
  webglSupported,
  onEnter3DStudio,
}: Classic2DPortfolioProps) {
  const [contactSent, setContactSent] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: 'Flutter / Software Engineering Opportunity',
    message: '',
  });

  const scrollTo = (id: string) => {
    const el = document.getElementById(`sec-2d-${id}`);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-24">
        {/* HERO SECTION */}
        <section
          id="sec-2d-home"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-4"
        >
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/25 text-xs font-mono text-sky-300">
              <MapPin className="w-3.5 h-3.5" />
              <span>{data.profile.location}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]">
              {data.profile.headline}
            </h1>

            <p className="text-lg sm:text-xl font-semibold bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-300 bg-clip-text text-transparent">
              {data.profile.roleSubtitle}
            </p>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              {data.profile.tagline}
            </p>

            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              {data.profile.summary}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollTo('projects')}
                className="px-5 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm shadow-lg shadow-sky-500/20 transition-all cursor-pointer"
              >
                Explore Portfolio
              </button>

              <button
                onClick={() => scrollTo('contact')}
                className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm border border-slate-700 transition-all cursor-pointer"
              >
                Contact Me
              </button>

              {webglSupported && (
                <button
                  onClick={onEnter3DStudio}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-sky-200 border border-sky-400/35 text-sm font-semibold transition-all cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-sky-300" />
                  <span>Enter Interactive 3D Studio</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-72 sm:w-80 aspect-[4/5] rounded-3xl overflow-hidden border border-slate-700/70 shadow-2xl shadow-sky-950/50">
              <img
                src={data.profile.portraitUrl}
                alt={data.profile.fullName}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent">
                <div className="font-display font-bold text-white">{data.profile.fullName}</div>
                <div className="text-xs text-sky-300">Associate Software Engineer</div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT & EDUCATION SECTION */}
        <section id="sec-2d-about" className="space-y-8 scroll-mt-24">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-sky-400">
              01 • About Me
            </span>
            <h2 className="font-display text-3xl font-bold text-white mt-1">
              Profile, Education & Developer Journey
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 p-6 rounded-3xl studio-glass space-y-4">
              <h3 className="font-display text-xl font-bold text-white">Engineering Practical Software</h3>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {data.profile.summary}
              </p>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {data.profile.journeyStory}
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-3xl studio-glass space-y-2">
                <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold">
                  <GraduationCap className="w-4 h-4" />
                  <span>Academic Degree</span>
                </div>
                <div className="font-display font-bold text-white text-base">
                  {data.education.degree}
                </div>
                <div className="text-xs sm:text-sm text-slate-300">
                  {data.education.institution}, {data.education.location}
                </div>
                <div className="pt-2 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">{data.education.period}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    CGPA: {data.education.cgpa}
                  </span>
                </div>
              </div>

              <div className="p-6 rounded-3xl studio-glass space-y-3">
                <div className="flex items-center gap-2 text-sky-300 text-sm font-semibold">
                  <Award className="w-4 h-4" />
                  <span>Certifications</span>
                </div>
                <ul className="space-y-2">
                  {data.certifications.map((c, idx) => (
                    <li key={idx} className="text-xs sm:text-sm text-slate-200 flex justify-between gap-2">
                      <span>
                        {c.title} <span className="text-slate-400">— {c.issuer}</span>
                      </span>
                      <span className="font-mono text-sky-300 shrink-0">{c.year}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* SKILLS SECTION */}
        <section id="sec-2d-skills" className="space-y-8 scroll-mt-24">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-sky-400">
              02 • Technical Stack
            </span>
            <h2 className="font-display text-3xl font-bold text-white mt-1">
              Core Technologies & Capabilities
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.skills.map((skill) => (
              <div
                key={skill.id}
                className="p-5 rounded-2xl studio-glass hover:border-sky-400/40 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: skill.accent }}
                    />
                    <h3 className="font-display font-bold text-white">{skill.name}</h3>
                  </div>
                  <span className="text-xs font-mono text-slate-400">{skill.category}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-3">{skill.summary}</p>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${skill.level}%`, backgroundColor: skill.accent }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section id="sec-2d-projects" className="space-y-8 scroll-mt-24">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-sky-400">
              03 • Featured Projects
            </span>
            <h2 className="font-display text-3xl font-bold text-white mt-1">
              Production Mobile, Desktop & 3D Applications
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.projects.map((proj) => (
              <article
                key={proj.id}
                className="rounded-3xl studio-glass overflow-hidden flex flex-col"
              >
                <div className="h-56 bg-slate-950 relative overflow-hidden">
                  <img
                    src={proj.screenshot}
                    alt={proj.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-mono bg-slate-950/85 text-sky-300 border border-sky-400/30">
                    {proj.category}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs font-mono text-emerald-400">
                        {proj.clientOrContext}
                      </div>
                      <h3 className="font-display text-xl font-bold text-white mt-0.5">
                        {proj.title}
                      </h3>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">{proj.summary}</p>
                    <ul className="space-y-1.5">
                      {proj.features.map((f, i) => (
                        <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex flex-wrap gap-1.5">
                      {proj.technologies.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 rounded-md text-xs font-mono bg-sky-500/10 text-sky-300 border border-sky-500/20"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2.5">
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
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
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500 text-slate-950"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* EXPERIENCE SECTION */}
        <section id="sec-2d-experience" className="space-y-8 scroll-mt-24">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-sky-400">
              04 • Career Timeline
            </span>
            <h2 className="font-display text-3xl font-bold text-white mt-1">
              Professional Experience
            </h2>
          </div>

          <div className="space-y-6">
            {data.experience.map((exp) => (
              <div key={exp.id} className="p-6 sm:p-8 rounded-3xl studio-glass space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{exp.role}</h3>
                    <p className="text-sm font-semibold text-emerald-300 flex items-center gap-1.5 mt-0.5">
                      <Briefcase className="w-4 h-4" />
                      <span>
                        {exp.company} • {exp.location}
                      </span>
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-sky-500/15 text-sky-300 border border-sky-400/25">
                    {exp.period}
                  </span>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {exp.responsibilities.map((r, i) => (
                    <li key={i} className="text-xs sm:text-sm text-slate-300 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-2 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="sec-2d-contact" className="space-y-8 scroll-mt-24">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-sky-400">
              05 • Contact
            </span>
            <h2 className="font-display text-3xl font-bold text-white mt-1">
              Connect with Mohamed Niyas
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3">
              <a
                href={`mailto:${data.profile.email}`}
                className="p-4 rounded-2xl studio-glass flex items-center gap-3 hover:border-sky-400/40"
              >
                <Mail className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Email</div>
                  <div className="text-sm font-semibold text-white">{data.profile.email}</div>
                </div>
              </a>

              <a
                href={`tel:${data.profile.phone.replace(/\s+/g, '')}`}
                className="p-4 rounded-2xl studio-glass flex items-center gap-3 hover:border-sky-400/40"
              >
                <Phone className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Phone</div>
                  <div className="text-sm font-semibold text-white">{data.profile.phone}</div>
                </div>
              </a>

              <a
                href={data.profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-2xl studio-glass flex items-center gap-3 hover:border-sky-400/40"
              >
                <LinkedinIcon className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">LinkedIn</div>
                  <div className="text-sm font-semibold text-white">mohamed-niyas-s</div>
                </div>
              </a>

              <a
                href={data.profile.github}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-2xl studio-glass flex items-center gap-3 hover:border-sky-400/40"
              >
                <GithubIcon className="w-5 h-5 text-purple-300 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">GitHub</div>
                  <div className="text-sm font-semibold text-white">@Mdniyas</div>
                </div>
              </a>

              <button
                onClick={() => downloadResume(data)}
                className="w-full py-3.5 px-4 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Official Resume</span>
              </button>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl studio-glass">
              {contactSent ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Message Ready!</span>
                  </div>
                  <p className="text-sm text-slate-300">
                    Click below to launch your mail client pre-addressed to{' '}
                    <span className="text-sky-300">{data.profile.email}</span>.
                  </p>
                  <div className="flex gap-3">
                    <a
                      href={`mailto:${data.profile.email}?subject=${encodeURIComponent(
                        form.subject
                      )}&body=${encodeURIComponent(
                        `From: ${form.name} (${form.email})\n\n${form.message}`
                      )}`}
                      className="px-4 py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-semibold text-xs"
                    >
                      Open Mail App
                    </a>
                    <button
                      onClick={() => setContactSent(false)}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs"
                    >
                      Edit Message
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSent(true);
                  }}
                  className="space-y-4"
                >
                  <h3 className="font-display text-xl font-bold text-white">Send a Message</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Your Email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Subject"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                  <textarea
                    rows={4}
                    required
                    placeholder="Your message..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
