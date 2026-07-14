import React from 'react';
import { Mail, Phone, MapPin, Globe, Linkedin, Github, Trophy, Award as CertIcon, BookOpen, Layers } from 'lucide-react';
import { Resume } from '../types';

interface ResumeTemplateProps {
  resume: Resume;
}

export default function ResumeTemplate({ resume }: ResumeTemplateProps) {
  const { settings, personalInfo, summary, objective, workExperience, education, skills, technicalSkills, languages, certifications, awards, projects, publications, internships, volunteerExperience, references, hobbies, interests, portfolioUrl, customSections } = resume;

  // Custom styling settings map
  const fontClass = () => {
    switch (settings.fontFamily) {
      case 'Space Grotesk': return 'font-display';
      case 'Outfit': return 'font-outfit';
      case 'Playfair Display': return 'font-serif';
      case 'JetBrains Mono': return 'font-mono';
      default: return 'font-sans';
    }
  };

  const fontSizeClass = () => {
    switch (settings.fontSize) {
      case 'small': return 'text-[11px] leading-relaxed';
      case 'large': return 'text-[14px] leading-loose';
      default: return 'text-[12px] leading-normal';
    }
  };

  const marginClass = () => {
    switch (settings.pageMargins) {
      case 'narrow': return 'p-6 sm:p-8';
      case 'wide': return 'p-12 sm:p-16';
      default: return 'p-10 sm:p-12';
    }
  };

  const spacingClass = () => {
    switch (settings.spacing) {
      case 'compact': return 'space-y-3';
      case 'relaxed': return 'space-y-6';
      default: return 'space-y-4.5';
    }
  };

  const primaryAccent = settings.accentColor || '#1E3A8A';

  // Helper section title component
  const SectionTitle = ({ title }: { title: string }) => {
    if (resume.templateId === 'executive') {
      return (
        <div className="border-b border-amber-500/20 pb-1 mb-2.5">
          <h3 className="font-serif font-bold text-sm tracking-wide uppercase" style={{ color: primaryAccent }}>{title}</h3>
        </div>
      );
    }
    if (resume.templateId === 'developer') {
      return (
        <div className="flex items-center gap-2 mb-2 pb-1 border-b border-slate-100">
          <span className="w-1.5 h-3.5 rounded" style={{ backgroundColor: primaryAccent }} />
          <h3 className="font-display font-extrabold text-[12px] uppercase tracking-wider text-slate-800">{title}</h3>
        </div>
      );
    }
    return (
      <div className="border-b border-slate-200 pb-1 mb-2">
        <h3 className="font-sans font-bold text-[11px] uppercase tracking-wider text-slate-950">{title}</h3>
      </div>
    );
  };

  // 1. PRESENTS: Executive Preset (Playfair display fonts, centered headers, delicate lines)
  if (resume.templateId === 'executive') {
    return (
      <div className={`bg-white text-slate-900 shadow-2xl rounded-2xl w-full min-h-[29.7cm] text-left border border-slate-100 print-page ${fontClass()} ${fontSizeClass()} ${marginClass()}`}>
        {/* Centered Name Header */}
        <div className="text-center border-b-2 border-slate-100 pb-5 mb-6">
          <h1 className="font-serif font-bold text-3xl tracking-tight text-slate-900">{personalInfo.fullName || 'Full Name'}</h1>
          <p className="font-sans font-semibold text-xs uppercase tracking-widest mt-1" style={{ color: primaryAccent }}>
            {personalInfo.jobTitle || 'Executive Management Specialist'}
          </p>
          
          {/* Contacts Row */}
          <div className="flex flex-wrap items-center justify-center gap-y-1.5 gap-x-4 mt-3 text-[10px] text-slate-500 font-sans">
            {personalInfo.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {personalInfo.email}</span>}
            {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {personalInfo.phone}</span>}
            {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {personalInfo.location}</span>}
            {personalInfo.website && <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> {personalInfo.website}</span>}
          </div>
        </div>

        <div className={spacingClass()}>
          {/* Summary / Objective */}
          {summary && (
            <div>
              <SectionTitle title="Executive Profile Summary" />
              <p className="text-slate-600 leading-relaxed italic pr-2">{summary}</p>
            </div>
          )}

          {/* Experience list */}
          {workExperience.length > 0 && (
            <div>
              <SectionTitle title="Professional Experience" />
              <div className="flex flex-col gap-4">
                {workExperience.map((w) => (
                  <div key={w.id}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-sans font-bold text-slate-900 text-xs">{w.position}</h4>
                        <span className="text-slate-500 font-medium text-[11px]">{w.company}</span>
                      </div>
                      <div className="text-right text-[10px] text-slate-400 font-mono">
                        <span>{w.startDate} — {w.current ? 'Present' : w.endDate}</span>
                        <div className="text-[9px] text-slate-400">{w.location}</div>
                      </div>
                    </div>
                    {w.description && <p className="text-slate-600 leading-normal whitespace-pre-line mt-1.5 pl-2 border-l border-slate-100">{w.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education list */}
          {education.length > 0 && (
            <div>
              <SectionTitle title="Education & Credentials" />
              <div className="flex flex-col gap-3">
                {education.map((edu) => (
                  <div key={edu.id} className="flex justify-between items-start">
                    <div>
                      <h4 className="font-sans font-bold text-slate-900 text-xs">{edu.degree} in {edu.fieldOfStudy}</h4>
                      <span className="text-slate-500 text-[11px]">{edu.institution} {edu.gpa && `| GPA: ${edu.gpa}`}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono shrink-0">{edu.startDate} — {edu.current ? 'Present' : edu.endDate}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills Grid */}
          {skills.length > 0 && (
            <div>
              <SectionTitle title="Core Competencies" />
              <div className="flex flex-wrap gap-2 pt-1">
                {skills.map((s) => (
                  <span key={s.id} className="px-3 py-1 bg-slate-50 border border-slate-100 rounded text-[10px] text-slate-700 font-medium">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Certifications and awards */}
          {certifications.length > 0 && (
            <div>
              <SectionTitle title="Professional Certifications" />
              <div className="grid sm:grid-cols-2 gap-2 text-slate-600">
                {certifications.map((cert) => (
                  <div key={cert.id} className="flex items-start gap-1.5">
                    <CertIcon className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900">{cert.name}</span>
                      <div className="text-[10px] text-slate-400">{cert.issuer} ({cert.issueDate})</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. PRESENTS: Developer Preset (Space Grotesk display, side rail layout, clean tech tags)
  if (resume.templateId === 'developer') {
    return (
      <div className={`bg-white text-slate-900 shadow-2xl rounded-2xl w-full min-h-[29.7cm] text-left border border-slate-100 print-page ${fontClass()} ${fontSizeClass()} grid grid-cols-12 gap-6 p-8 sm:p-10`}>
        {/* Top Header Grid Area */}
        <header className="col-span-12 border-b-2 border-slate-100 pb-4 mb-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-display font-extrabold text-2xl tracking-tight text-slate-950 uppercase">{personalInfo.fullName || 'Haseeb Ahmad'}</h1>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider mt-1" style={{ color: primaryAccent }}>
              &lt; {personalInfo.jobTitle || 'Lead Full Stack Architect'} /&gt;
            </p>
          </div>

          <div className="flex flex-col gap-1 text-[10px] text-slate-500 font-mono">
            {personalInfo.email && <span className="flex items-center gap-1.5 justify-end"><Mail className="w-3 h-3 text-slate-400" /> {personalInfo.email}</span>}
            {personalInfo.phone && <span className="flex items-center gap-1.5 justify-end"><Phone className="w-3 h-3 text-slate-400" /> {personalInfo.phone}</span>}
            {personalInfo.location && <span className="flex items-center gap-1.5 justify-end"><MapPin className="w-3 h-3 text-slate-400" /> {personalInfo.location}</span>}
            {personalInfo.linkedin && <span className="flex items-center gap-1.5 justify-end"><Linkedin className="w-3 h-3 text-slate-400" /> {personalInfo.linkedin}</span>}
          </div>
        </header>

        {/* Left Side Rail: Tech stack and credentials */}
        <aside className="col-span-12 md:col-span-4 flex flex-col gap-5 border-r border-slate-100 pr-4">
          {/* Tech Skills */}
          {technicalSkills.length > 0 && (
            <div>
              <SectionTitle title="Tech Spectrum" />
              <div className="flex flex-col gap-2.5">
                {technicalSkills.map((t) => (
                  <div key={t.id} className="text-left">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400 block">{t.category}</span>
                    <p className="text-[10px] text-slate-700 leading-normal mt-0.5">{t.skills}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div>
              <SectionTitle title="Education" />
              <div className="flex flex-col gap-3">
                {education.map((edu) => (
                  <div key={edu.id} className="text-left">
                    <h5 className="font-bold text-slate-950 text-[11px] leading-snug">{edu.degree}</h5>
                    <div className="text-[10px] text-slate-500">{edu.institution}</div>
                    <div className="text-[9px] text-slate-400 font-mono mt-0.5">{edu.startDate} — {edu.endDate}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <div>
              <SectionTitle title="Languages" />
              <div className="flex flex-col gap-1 text-[10px]">
                {languages.map(lang => (
                  <div key={lang.id} className="flex justify-between items-center text-slate-600">
                    <span className="font-semibold">{lang.name}</span>
                    <span className="text-[9px] font-mono text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Right main column */}
        <main className="col-span-12 md:col-span-8 flex flex-col gap-5 text-left">
          {summary && (
            <div>
              <SectionTitle title="Developer Summary" />
              <p className="text-slate-600 leading-relaxed">{summary}</p>
            </div>
          )}

          {workExperience.length > 0 && (
            <div>
              <SectionTitle title="Work History" />
              <div className="flex flex-col gap-4">
                {workExperience.map((w) => (
                  <div key={w.id} className="relative pl-3.5 border-l-2 border-slate-100">
                    <div className="absolute top-1.5 -left-[6px] w-2.5 h-2.5 rounded-full bg-white border-2 border-slate-400" />
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-950 text-xs">{w.position}</h4>
                        <span className="text-slate-500 font-medium text-[11px]">{w.company}</span>
                      </div>
                      <span className="text-[9px] font-mono text-slate-400 shrink-0">{w.startDate} — {w.current ? 'Present' : w.endDate}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed text-[11px] mt-1.5 whitespace-pre-line font-medium">{w.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {projects.length > 0 && (
            <div>
              <SectionTitle title="Selected Repos & Projects" />
              <div className="grid sm:grid-cols-2 gap-3.5">
                {projects.map((proj) => (
                  <div key={proj.id} className="bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <h5 className="font-bold text-slate-900 text-[11px]">{proj.title}</h5>
                    <span className="text-[9px] font-mono text-slate-400">{proj.url || 'Solo Project'}</span>
                    <p className="text-slate-500 text-[10px] leading-normal mt-1">{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // 3. PRESENTS: Standard ATS Preset (Centered typography, sans or serif, single column, clean separators)
  return (
    <div className={`bg-white text-slate-900 shadow-2xl rounded-2xl w-full min-h-[29.7cm] text-left border border-slate-100 print-page ${fontClass()} ${fontSizeClass()} ${marginClass()}`}>
      {/* Centered ATS Header */}
      <div className="text-center pb-4 mb-4 border-b border-slate-200">
        <h1 className="font-sans font-extrabold text-2xl tracking-tight text-slate-950 uppercase">{personalInfo.fullName || 'Haseeb Ahmad'}</h1>
        <p className="font-sans text-xs font-semibold tracking-wider text-slate-500 uppercase mt-0.5">{personalInfo.jobTitle || 'Professional Candidate'}</p>
        
        {/* Coordinates */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-2 text-[10px] text-slate-600 font-sans">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>• {personalInfo.phone}</span>}
          {personalInfo.location && <span>• {personalInfo.location}</span>}
          {personalInfo.website && <span>• {personalInfo.website}</span>}
          {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
          {personalInfo.github && <span>• {personalInfo.github}</span>}
        </div>
      </div>

      <div className={spacingClass()}>
        {/* Objective */}
        {objective && (
          <div>
            <SectionTitle title="Career Objective" />
            <p className="text-slate-700 leading-normal">{objective}</p>
          </div>
        )}

        {/* Summary */}
        {summary && (
          <div>
            <SectionTitle title="Executive Profile" />
            <p className="text-slate-700 leading-normal">{summary}</p>
          </div>
        )}

        {/* Experience */}
        {workExperience.length > 0 && (
          <div>
            <SectionTitle title="Professional Experience" />
            <div className="flex flex-col gap-4">
              {workExperience.map((w) => (
                <div key={w.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-950 text-xs">{w.position}</h4>
                      <span className="text-slate-600 font-semibold text-[11px]">{w.company} | {w.location}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">{w.startDate} — {w.current ? 'Present' : w.endDate}</span>
                  </div>
                  {w.description && <p className="text-slate-600 leading-normal whitespace-pre-line mt-1">{w.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div>
            <SectionTitle title="Education" />
            <div className="flex flex-col gap-3">
              {education.map((edu) => (
                <div key={edu.id} className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-950 text-xs">{edu.degree} in {edu.fieldOfStudy}</h4>
                    <span className="text-slate-600 text-[11px]">{edu.institution} {edu.gpa && `| GPA: ${edu.gpa}`}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">{edu.startDate} — {edu.current ? 'Present' : edu.endDate}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div>
            <SectionTitle title="Technical Competencies" />
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-slate-700">
              {skills.map((s) => (
                <span key={s.id} className="text-xs">
                  <strong>{s.name}</strong> ({s.level}%)
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Project logs */}
        {projects.length > 0 && (
          <div>
            <SectionTitle title="Key Projects" />
            <div className="flex flex-col gap-3">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-slate-950 text-xs">{proj.title} {proj.url && `(${proj.url})`}</h4>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">{proj.startDate} — {proj.endDate}</span>
                  </div>
                  <p className="text-slate-600 leading-normal mt-1">{proj.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <div>
            <SectionTitle title="Certifications & Licensing" />
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-slate-700">
              {certifications.map((cert) => (
                <span key={cert.id} className="text-xs">
                  <strong>{cert.name}</strong> — {cert.issuer} ({cert.issueDate})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Custom segments */}
        {customSections.map((sec) => (
          <div key={sec.id}>
            <SectionTitle title={sec.heading} />
            <div className="flex flex-col gap-3">
              {sec.items.map((itm) => (
                <div key={itm.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-950 text-xs">{itm.title}</h4>
                      {itm.subtitle && <span className="text-slate-600 text-[11px]">{itm.subtitle}</span>}
                    </div>
                    {itm.date && <span className="text-[10px] font-mono text-slate-500 shrink-0">{itm.date}</span>}
                  </div>
                  {itm.description && <p className="text-slate-600 leading-normal mt-1">{itm.description}</p>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
