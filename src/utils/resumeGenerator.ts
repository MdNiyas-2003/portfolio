import type { PortfolioData } from '../types/portfolio';

export function downloadResume(data: PortfolioData) {
  // If Mohamed Niyas uploaded a custom PDF/DOCX resume in the editor, download that directly
  if (data.profile.customResumeDataUrl) {
    const a = document.createElement('a');
    a.href = data.profile.customResumeDataUrl;
    a.download = data.profile.customResumeFileName || 'S_Mohamed_Niyas_Resume.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  // Otherwise generate a clean, print-ready resume HTML document matching his official resume
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${data.profile.fullName} - Resume</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.5;
      padding: 36px 48px;
      max-width: 860px;
      margin: 0 auto;
    }
    header { text-align: center; border-bottom: 2px solid #1d4ed8; padding-bottom: 14px; margin-bottom: 18px; }
    h1 { font-size: 24px; letter-spacing: 0.04em; color: #1e3a8a; text-transform: uppercase; }
    .role { font-size: 14px; font-weight: 700; color: #1e40af; margin-top: 3px; text-transform: uppercase; }
    .contact { font-size: 12.5px; color: #334155; margin-top: 6px; }
    .contact a { color: #1d4ed8; text-decoration: none; }
    section { margin-bottom: 16px; }
    h2 {
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #1e3a8a;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-bottom: 8px;
    }
    p { font-size: 13px; color: #1e293b; }
    .entry { margin-bottom: 11px; }
    .entry-head { display: flex; justify-content: space-between; font-weight: 700; font-size: 13.5px; color: #0f172a; }
    .entry-sub { font-size: 12.5px; color: #1d4ed8; font-weight: 600; margin-bottom: 4px; }
    ul { padding-left: 18px; }
    li { font-size: 12.5px; color: #1e293b; margin-bottom: 3px; }
    .skills-grid { display: grid; grid-template-columns: 180px 1fr; gap: 5px 14px; font-size: 12.5px; }
    .skills-cat { font-weight: 700; color: #0f172a; }
    @media print {
      body { padding: 18px 24px; }
      .print-banner { display: none; }
    }
    .print-banner {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      color: #1e3a8a;
      padding: 10px 16px;
      border-radius: 8px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
    }
    .print-btn {
      background: #1d4ed8;
      color: #fff;
      border: none;
      padding: 6px 14px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="print-banner">
    <span>Official Resume — <strong>${data.profile.fullName}</strong> (Press Ctrl+P / Save as PDF anytime)</span>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </div>
  <header>
    <h1>${data.profile.fullName}</h1>
    <div class="role">Associate Software Engineer • ${data.profile.roleSubtitle}</div>
    <div class="contact">
      Email: <a href="mailto:${data.profile.email}">${data.profile.email}</a> | Mobile: ${data.profile.phone}<br/>
      Location: ${data.profile.location}<br/>
      LinkedIn: <a href="${data.profile.linkedin}">${data.profile.linkedin}</a> |
      GitHub: <a href="${data.profile.github}">${data.profile.github}</a>
    </div>
  </header>

  <section>
    <h2>Professional Summary</h2>
    <p>${data.profile.summary}</p>
  </section>

  <section>
    <h2>Experience</h2>
    ${data.experience
      .map(
        (exp) => `
      <div class="entry">
        <div class="entry-head">
          <span>${exp.role} — ${exp.company}, ${exp.location}</span>
          <span>${exp.period}</span>
        </div>
        <ul>
          ${exp.responsibilities.map((r) => `<li>${r}</li>`).join('')}
        </ul>
      </div>`
      )
      .join('')}
  </section>

  <section>
    <h2>Technical Skills</h2>
    <div class="skills-grid">
      <div class="skills-cat">Core Stack:</div>
      <div>${data.skills.map((s) => s.name).join(', ')}</div>
      <div class="skills-cat">Deployment & Tools:</div>
      <div>Play Store Deployment, APK/AAB Generation, App Signing, Android Studio, VS Code, Postman</div>
    </div>
  </section>

  <section>
    <h2>Projects</h2>
    ${data.projects
      .map(
        (proj) => `
      <div class="entry">
        <div class="entry-head">
          <span>${proj.title} — ${proj.clientOrContext}</span>
          <span>${proj.technologies.slice(0, 4).join(', ')}</span>
        </div>
        <ul>
          ${proj.features.map((f) => `<li>${f}</li>`).join('')}
        </ul>
      </div>`
      )
      .join('')}
  </section>

  <section>
    <h2>Education</h2>
    <div class="entry">
      <div class="entry-head">
        <span>${data.education.degree}</span>
        <span>${data.education.period}</span>
      </div>
      <div class="entry-sub">${data.education.institution}, ${data.education.location} • CGPA: ${data.education.cgpa}</div>
    </div>
  </section>

  <section>
    <h2>Certifications</h2>
    <ul>
      ${data.certifications.map((c) => `<li>${c.title} – ${c.issuer} (${c.year})</li>`).join('')}
    </ul>
  </section>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'S_Mohamed_Niyas_Resume.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
