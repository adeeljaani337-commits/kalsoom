import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Save, 
  Download, 
  FileJson, 
  Upload, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Trash2, 
  Grid, 
  Printer, 
  Sliders,
  Type,
  Maximize2,
  Check,
  ChevronRight,
  Eye,
  Settings,
  X,
  RefreshCw
} from 'lucide-react';
import { Resume, ResumeScore, WorkExperience, Education, Skill, TechnicalSkill, Language, Certification, Project, CustomSection, CustomSectionItem } from '../types';
import ResumeTemplate from './ResumeTemplate';
import AICopilot from './AICopilot';

interface ResumeEditorProps {
  user: any;
  resumeId: string;
  onBack: () => void;
}

export default function ResumeEditor({ user, resumeId, onBack }: ResumeEditorProps) {
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Sections Collapsible Accordion State
  const [activeAccordion, setActiveAccordion] = useState<string>('personal');
  
  // Right AI Assistant Visible State
  const [aiDrawerOpen, setAiDrawerOpen] = useState(true);

  // Auto-Save Status State
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  // Input backup reference to prevent unnecessary updates
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load Resume Details
  const fetchResume = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/resumes/${resumeId}?user_id=${user.id}`);
      const data = await res.json();
      if (res.ok) {
        setResume(data);
      } else {
        alert("Could not load resume portfolio details.");
        onBack();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResume();
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [resumeId]);

  // Triggers background auto-saving to server
  const triggerAutoSave = (updatedResume: Resume) => {
    setAutoSaveStatus('saving');
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);

    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/resumes/${resumeId}?user_id=${user.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedResume)
        });
        if (res.ok) {
          setAutoSaveStatus('saved');
        } else {
          setAutoSaveStatus('error');
        }
      } catch (err) {
        setAutoSaveStatus('error');
      }
    }, 1500); // 1.5 second throttle
  };

  const handleUpdateResume = (updater: (prev: Resume) => Resume) => {
    if (!resume) return;
    setResume(prev => {
      if (!prev) return prev;
      const next = updater(prev);
      triggerAutoSave(next);
      return next;
    });
  };

  // 1. Action: Trigger direct printable PDF
  const handlePrintExport = () => {
    // Print styling is isolated in CSS media print selectors. Simply call print.
    window.print();
  };

  // 2. Action: Export JSON backup
  const handleExportJSON = () => {
    if (!resume) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(resume, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${resume.title.replace(/\s+/g, '_')}_backup.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // 3. Action: Import JSON backup
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && parsed.personalInfo && parsed.settings) {
          handleUpdateResume((prev) => ({
            ...prev,
            title: parsed.title || prev.title,
            templateId: parsed.templateId || prev.templateId,
            settings: { ...prev.settings, ...parsed.settings },
            personalInfo: { ...prev.personalInfo, ...parsed.personalInfo },
            summary: parsed.summary || '',
            objective: parsed.objective || '',
            workExperience: parsed.workExperience || [],
            education: parsed.education || [],
            skills: parsed.skills || [],
            technicalSkills: parsed.technicalSkills || [],
            languages: parsed.languages || [],
            certifications: parsed.certifications || [],
            projects: parsed.projects || [],
            customSections: parsed.customSections || []
          }));
          alert("Backup successfully parsed and applied!");
        } else {
          alert("Invalid backup file: Essential schema tags missing.");
        }
      } catch (err) {
        alert("Failed to parse backup JSON. Invalid formatting.");
      }
    };
    fileReader.readAsText(file);
  };

  if (loading || !resume) {
    return (
      <div className="h-[75vh] flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
        <span className="text-xs text-slate-400 font-mono">Aligning custom layouts...</span>
      </div>
    );
  }

  // Accordion Toggle Helper
  const toggleAccordion = (sec: string) => {
    setActiveAccordion(prev => prev === sec ? '' : sec);
  };

  // Personal Info Form updater
  const handlePersonalInfoChange = (field: string, value: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value
      }
    }));
  };

  // WORK HISTORY ADD/EDIT/REMOVE
  const handleAddWork = () => {
    const newItem: WorkExperience = {
      id: `work_${Date.now()}`,
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      location: '',
      description: ''
    };
    handleUpdateResume(prev => ({
      ...prev,
      workExperience: [...prev.workExperience, newItem]
    }));
  };

  const handleUpdateWork = (id: string, field: string, value: any) => {
    handleUpdateResume(prev => ({
      ...prev,
      workExperience: prev.workExperience.map(w => w.id === id ? { ...w, [field]: value } : w)
    }));
  };

  const handleRemoveWork = (id: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      workExperience: prev.workExperience.filter(w => w.id !== id)
    }));
  };

  // ACADEMICS ADD/EDIT/REMOVE
  const handleAddEducation = () => {
    const newItem: Education = {
      id: `edu_${Date.now()}`,
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      current: false,
      location: '',
      gpa: '',
      description: ''
    };
    handleUpdateResume(prev => ({
      ...prev,
      education: [...prev.education, newItem]
    }));
  };

  const handleUpdateEducation = (id: string, field: string, value: any) => {
    handleUpdateResume(prev => ({
      ...prev,
      education: prev.education.map(e => e.id === id ? { ...e, [field]: value } : e)
    }));
  };

  const handleRemoveEducation = (id: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      education: prev.education.filter(e => e.id !== id)
    }));
  };

  // SKILLS ADD/EDIT/REMOVE
  const handleAddSkill = () => {
    const newItem: Skill = {
      id: `sk_${Date.now()}`,
      name: '',
      level: 80
    };
    handleUpdateResume(prev => ({
      ...prev,
      skills: [...prev.skills, newItem]
    }));
  };

  const handleUpdateSkill = (id: string, field: string, value: any) => {
    handleUpdateResume(prev => ({
      ...prev,
      skills: prev.skills.map(s => s.id === id ? { ...s, [field]: value } : s)
    }));
  };

  const handleRemoveSkill = (id: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s.id !== id)
    }));
  };

  // TECH SKILLS CATEGORIES ADD/EDIT/REMOVE
  const handleAddTechSkill = () => {
    const newItem: TechnicalSkill = {
      id: `tech_${Date.now()}`,
      category: '',
      skills: ''
    };
    handleUpdateResume(prev => ({
      ...prev,
      technicalSkills: [...prev.technicalSkills, newItem]
    }));
  };

  const handleUpdateTechSkill = (id: string, field: string, value: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      technicalSkills: prev.technicalSkills.map(t => t.id === id ? { ...t, [field]: value } : t)
    }));
  };

  const handleRemoveTechSkill = (id: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter(t => t.id !== id)
    }));
  };

  // LANGUAGES ADD/EDIT/REMOVE
  const handleAddLanguage = () => {
    const newItem: Language = {
      id: `lang_${Date.now()}`,
      name: '',
      proficiency: 'Fluent'
    };
    handleUpdateResume(prev => ({
      ...prev,
      languages: [...prev.languages, newItem]
    }));
  };

  const handleUpdateLanguage = (id: string, field: string, value: any) => {
    handleUpdateResume(prev => ({
      ...prev,
      languages: prev.languages.map(l => l.id === id ? { ...l, [field]: value } : l)
    }));
  };

  const handleRemoveLanguage = (id: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      languages: prev.languages.filter(l => l.id !== id)
    }));
  };

  // CERTIFICATIONS ADD/EDIT/REMOVE
  const handleAddCertification = () => {
    const newItem: Certification = {
      id: `cert_${Date.now()}`,
      name: '',
      issuer: '',
      issueDate: '',
      expirationDate: ''
    };
    handleUpdateResume(prev => ({
      ...prev,
      certifications: [...prev.certifications, newItem]
    }));
  };

  const handleUpdateCertification = (id: string, field: string, value: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      certifications: prev.certifications.map(c => c.id === id ? { ...c, [field]: value } : c)
    }));
  };

  const handleRemoveCertification = (id: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      certifications: prev.certifications.filter(c => c.id !== id)
    }));
  };

  // PROJECTS ADD/EDIT/REMOVE
  const handleAddProject = () => {
    const newItem: Project = {
      id: `proj_${Date.now()}`,
      title: '',
      role: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    };
    handleUpdateResume(prev => ({
      ...prev,
      projects: [...prev.projects, newItem]
    }));
  };

  const handleUpdateProject = (id: string, field: string, value: any) => {
    handleUpdateResume(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === id ? { ...p, [field]: value } : p)
    }));
  };

  const handleRemoveProject = (id: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id)
    }));
  };

  // CUSTOM SECTIONS ADD/EDIT/REMOVE
  const handleAddCustomSection = () => {
    const newSection: CustomSection = {
      id: `cust_${Date.now()}`,
      heading: 'My Custom Section',
      items: []
    };
    handleUpdateResume(prev => ({
      ...prev,
      customSections: [...prev.customSections, newSection]
    }));
  };

  const handleUpdateCustomSectionHeading = (id: string, heading: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      customSections: prev.customSections.map(s => s.id === id ? { ...s, heading } : s)
    }));
  };

  const handleAddCustomItem = (sectionId: string) => {
    const newItem: CustomSectionItem = {
      id: `cust_itm_${Date.now()}`,
      title: '',
      subtitle: '',
      date: '',
      description: ''
    };
    handleUpdateResume(prev => ({
      ...prev,
      customSections: prev.customSections.map(s => s.id === sectionId ? { ...s, items: [...s.items, newItem] } : s)
    }));
  };

  const handleUpdateCustomItem = (sectionId: string, itemId: string, field: string, value: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      customSections: prev.customSections.map(s => s.id === sectionId ? {
        ...s,
        items: s.items.map(itm => itm.id === itemId ? { ...itm, [field]: value } : itm)
      } : s)
    }));
  };

  const handleRemoveCustomItem = (sectionId: string, itemId: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      customSections: prev.customSections.map(s => s.id === sectionId ? {
        ...s,
        items: s.items.filter(itm => itm.id !== itemId)
      } : s)
    }));
  };

  const handleRemoveCustomSection = (id: string) => {
    handleUpdateResume(prev => ({
      ...prev,
      customSections: prev.customSections.filter(s => s.id !== id)
    }));
  };


  return (
    <div className="relative z-10 font-sans flex flex-col h-screen no-print">
      
      {/* Editor Top Navigation Bar */}
      <header className="flex justify-between items-center bg-slate-950/40 border-b border-white/10 px-6 py-3 shrink-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors"
            title="Return to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div>
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                value={resume.title}
                onChange={(e) => handleUpdateResume(prev => ({ ...prev, title: e.target.value }))}
                className="font-display font-bold text-white text-sm bg-transparent border-b border-transparent hover:border-white/10 focus:border-amber-500 focus:ring-0 outline-none max-w-sm px-1"
              />
            </div>
            {/* Save Status Indicators */}
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
              {autoSaveStatus === 'saved' && <span className="text-emerald-400">● Cloud Synced</span>}
              {autoSaveStatus === 'saving' && <span className="text-amber-400 animate-pulse">● Syncing...</span>}
              {autoSaveStatus === 'error' && <span className="text-red-400">● Sync Failed</span>}
            </div>
          </div>
        </div>

        {/* Toolbar items */}
        <div className="flex items-center gap-3">
          {/* JSON backup import */}
          <label className="bg-slate-900 border border-white/5 hover:border-white/15 px-3.5 py-2 rounded-xl text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-slate-850">
            <Upload className="w-4 h-4" />
            Restore (.json)
            <input 
              type="file" 
              accept=".json"
              onChange={handleImportJSON}
              className="hidden" 
            />
          </label>

          <button 
            onClick={handleExportJSON}
            className="bg-slate-900 border border-white/5 hover:border-white/15 text-slate-300 font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 hover:bg-slate-850"
          >
            <FileJson className="w-4 h-4" />
            Backup (.json)
          </button>

          <button 
            onClick={handlePrintExport}
            className="bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-extrabold text-xs px-4.5 py-2.5 rounded-xl flex items-center gap-1.5 shadow-[0_4px_15px_rgba(245,158,11,0.2)] transform active:scale-95 transition-all"
          >
            <Printer className="w-4 h-4" />
            Download PDF
          </button>

          <button
            onClick={() => setAiDrawerOpen(!aiDrawerOpen)}
            className={`p-2.5 rounded-xl border transition-all ${aiDrawerOpen ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-slate-900 border-white/5 text-slate-400'}`}
            title="Toggle AI Copilot"
          >
            <Sparkles className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* Split Workplace Grid */}
      <div className="grow grid grid-cols-12 overflow-hidden bg-slate-950/20">
        
        {/* LEFT COLUMN: MULTI SECTION FORMS */}
        <div className="col-span-12 lg:col-span-4 border-r border-white/10 overflow-y-auto p-5 flex flex-col gap-4">
          
          {/* TEMPLATE SETTING CONTROLS */}
          <div className="glass-panel p-4.5 rounded-2xl flex flex-col gap-4 text-left">
            <h4 className="font-display font-bold text-xs text-slate-200 flex items-center gap-2 pb-1 border-b border-white/5 uppercase tracking-wide">
              <Sliders className="w-4 h-4 text-amber-400" />
              Design Presets
            </h4>

            <div className="grid grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1">Layout Presets</label>
                <select 
                  value={resume.templateId}
                  onChange={(e) => handleUpdateResume(prev => ({ ...prev, templateId: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white outline-none"
                >
                  <option value="ats">Classic ATS Optimized</option>
                  <option value="developer">Developer Pro (Columns)</option>
                  <option value="minimal">Minimal Slate (Compact)</option>
                  <option value="executive">Executive Luxury (Serif)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1">Typography</label>
                <select 
                  value={resume.settings.fontFamily}
                  onChange={(e) => handleUpdateResume(prev => ({
                    ...prev,
                    settings: { ...prev.settings, fontFamily: e.target.value }
                  }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white outline-none"
                >
                  <option value="Inter">Inter (Sans-Serif)</option>
                  <option value="Space Grotesk">Space Grotesk (Tech)</option>
                  <option value="Outfit">Outfit (Geometric)</option>
                  <option value="Playfair Display">Playfair Display (Serif)</option>
                  <option value="JetBrains Mono">JetBrains Mono (Code)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1">Layout Spacing</label>
                <select 
                  value={resume.settings.spacing}
                  onChange={(e) => handleUpdateResume(prev => ({
                    ...prev,
                    settings: { ...prev.settings, spacing: e.target.value as any }
                  }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white outline-none"
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Standard</option>
                  <option value="relaxed">Relaxed</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1">Page Margins</label>
                <select 
                  value={resume.settings.pageMargins}
                  onChange={(e) => handleUpdateResume(prev => ({
                    ...prev,
                    settings: { ...prev.settings, pageMargins: e.target.value as any }
                  }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white outline-none"
                >
                  <option value="narrow">Narrow</option>
                  <option value="normal">Standard</option>
                  <option value="wide">Wide</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1">Primary Color Highlight</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="color" 
                    value={resume.settings.accentColor}
                    onChange={(e) => handleUpdateResume(prev => ({
                      ...prev,
                      settings: { ...prev.settings, accentColor: e.target.value }
                    }))}
                    className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border border-white/10 outline-none"
                  />
                  <input 
                    type="text" 
                    value={resume.settings.accentColor}
                    onChange={(e) => handleUpdateResume(prev => ({
                      ...prev,
                      settings: { ...prev.settings, accentColor: e.target.value }
                    }))}
                    className="grow bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* COLLAPSIBLE FORM ACCORDIONS */}
          <div className="flex flex-col gap-2">
            
            {/* 1. PERSONAL INFORMATION */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('personal')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>1. Personal Information</span>
                {activeAccordion === 'personal' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'personal' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs grid grid-cols-2 gap-3.5">
                  <div className="col-span-2">
                    <label className="block text-slate-400 text-[10px] font-mono mb-1">Full Name</label>
                    <input 
                      type="text" 
                      value={resume.personalInfo.fullName}
                      onChange={(e) => handlePersonalInfoChange('fullName', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-slate-400 text-[10px] font-mono mb-1">Target Professional Role Title</label>
                    <input 
                      type="text" 
                      value={resume.personalInfo.jobTitle}
                      onChange={(e) => handlePersonalInfoChange('jobTitle', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] font-mono mb-1">Email Address</label>
                    <input 
                      type="email" 
                      value={resume.personalInfo.email}
                      onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] font-mono mb-1">Phone Number</label>
                    <input 
                      type="text" 
                      value={resume.personalInfo.phone}
                      onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-slate-400 text-[10px] font-mono mb-1">Location Coordinates</label>
                    <input 
                      type="text" 
                      placeholder="E.g. San Francisco, CA"
                      value={resume.personalInfo.location}
                      onChange={(e) => handlePersonalInfoChange('location', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] font-mono mb-1">LinkedIn Profile</label>
                    <input 
                      type="text" 
                      value={resume.personalInfo.linkedin}
                      onChange={(e) => handlePersonalInfoChange('linkedin', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] font-mono mb-1">GitHub Username</label>
                    <input 
                      type="text" 
                      value={resume.personalInfo.github}
                      onChange={(e) => handlePersonalInfoChange('github', e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 2. SUMMARY & OBJECTIVE */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('profile')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>2. Summary & Objectives</span>
                {activeAccordion === 'profile' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'profile' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-4">
                  <div>
                    <label className="block text-slate-400 text-[10px] font-mono mb-1.5">Executive Summary</label>
                    <textarea 
                      rows={4}
                      value={resume.summary}
                      onChange={(e) => handleUpdateResume(prev => ({ ...prev, summary: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[10px] font-mono mb-1.5">Corporate Career Objectives</label>
                    <textarea 
                      rows={3}
                      value={resume.objective}
                      onChange={(e) => handleUpdateResume(prev => ({ ...prev, objective: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white outline-none leading-relaxed"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 3. WORK HISTORY TIMELINE */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('experience')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>3. Work Experiences ({resume.workExperience.length})</span>
                {activeAccordion === 'experience' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'experience' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-4">
                  {resume.workExperience.map((w, index) => (
                    <div key={w.id} className="p-4 rounded-2xl bg-slate-950 border border-white/5 flex flex-col gap-3 relative">
                      <button 
                        onClick={() => handleRemoveWork(w.id)}
                        className="absolute top-4 right-4 p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-red-400"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <span className="text-[9px] font-mono font-bold uppercase text-slate-500">Record #{index + 1}</span>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Company</label>
                          <input 
                            type="text" 
                            value={w.company}
                            onChange={(e) => handleUpdateWork(w.id, 'company', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Position Role</label>
                          <input 
                            type="text" 
                            value={w.position}
                            onChange={(e) => handleUpdateWork(w.id, 'position', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Start Date</label>
                          <input 
                            type="month" 
                            value={w.startDate}
                            onChange={(e) => handleUpdateWork(w.id, 'startDate', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">End Date</label>
                          <input 
                            type="month" 
                            value={w.endDate}
                            disabled={w.current}
                            onChange={(e) => handleUpdateWork(w.id, 'endDate', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white disabled:opacity-50"
                          />
                        </div>

                        <div className="col-span-2 flex items-center gap-2">
                          <input 
                            type="checkbox" 
                            checked={w.current}
                            onChange={(e) => handleUpdateWork(w.id, 'current', e.target.checked)}
                            className="rounded bg-slate-950 border-white/10 text-amber-500"
                          />
                          <span className="text-[11px] font-semibold text-slate-400">Currently Employed Here</span>
                        </div>

                        <div className="col-span-2">
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Role Description / Achievements</label>
                          <textarea 
                            rows={3}
                            placeholder="• Bullet 1 achievements..."
                            value={w.description}
                            onChange={(e) => handleUpdateWork(w.id, 'description', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button 
                    onClick={handleAddWork}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-2.5 rounded-xl border border-white/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-amber-400" />
                    Add Work History
                  </button>
                </div>
              )}
            </div>

            {/* 4. EDUCATION & SCHOLASTICS */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('education')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>4. Academic Background ({resume.education.length})</span>
                {activeAccordion === 'education' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'education' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-4">
                  {resume.education.map((edu, index) => (
                    <div key={edu.id} className="p-4 rounded-2xl bg-slate-950 border border-white/5 flex flex-col gap-3 relative">
                      <button 
                        onClick={() => handleRemoveEducation(edu.id)}
                        className="absolute top-4 right-4 p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <span className="text-[9px] font-mono font-bold uppercase text-slate-500">Academic #{index + 1}</span>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Institution School Name</label>
                          <input 
                            type="text" 
                            value={edu.institution}
                            onChange={(e) => handleUpdateEducation(edu.id, 'institution', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Degree Title</label>
                          <input 
                            type="text" 
                            placeholder="E.g. Master of Science"
                            value={edu.degree}
                            onChange={(e) => handleUpdateEducation(edu.id, 'degree', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Field of Study</label>
                          <input 
                            type="text" 
                            placeholder="Computer Science"
                            value={edu.fieldOfStudy}
                            onChange={(e) => handleUpdateEducation(edu.id, 'fieldOfStudy', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Start Date</label>
                          <input 
                            type="month" 
                            value={edu.startDate}
                            onChange={(e) => handleUpdateEducation(edu.id, 'startDate', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">End Date</label>
                          <input 
                            type="month" 
                            value={edu.endDate}
                            disabled={edu.current}
                            onChange={(e) => handleUpdateEducation(edu.id, 'endDate', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">GPA / Score</label>
                          <input 
                            type="text" 
                            placeholder="3.8"
                            value={edu.gpa}
                            onChange={(e) => handleUpdateEducation(edu.id, 'gpa', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-2.5 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button 
                    onClick={handleAddEducation}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-2.5 rounded-xl border border-white/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-amber-400" />
                    Add Scholastic Record
                  </button>
                </div>
              )}
            </div>

            {/* 5. SKILLS SPECIFIC RATINGS */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('skills')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>5. Core Competency Skills ({resume.skills.length})</span>
                {activeAccordion === 'skills' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'skills' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-3">
                  {resume.skills.map((s) => (
                    <div key={s.id} className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-white/5">
                      <input 
                        type="text" 
                        placeholder="E.g. React.js"
                        value={s.name}
                        onChange={(e) => handleUpdateSkill(s.id, 'name', e.target.value)}
                        className="grow bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                      />
                      <input 
                        type="number" 
                        min={0}
                        max={100}
                        value={s.level}
                        onChange={(e) => handleUpdateSkill(s.id, 'level', parseInt(e.target.value) || 80)}
                        className="w-16 bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2 text-center text-xs text-amber-400 font-mono"
                      />
                      <button 
                        onClick={() => handleRemoveSkill(s.id)}
                        className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <button 
                    onClick={handleAddSkill}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-2.5 rounded-xl border border-white/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-amber-400" />
                    Add Core Skill
                  </button>
                </div>
              )}
            </div>

            {/* 6. TECHNICAL CATEGORIES SKILLS */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('techSkills')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>6. Technical Sectors Spectrum ({resume.technicalSkills.length})</span>
                {activeAccordion === 'techSkills' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'techSkills' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-4">
                  {resume.technicalSkills.map((t, index) => (
                    <div key={t.id} className="p-3.5 rounded-xl bg-slate-950 border border-white/5 flex flex-col gap-2 relative">
                      <button 
                        onClick={() => handleRemoveTechSkill(t.id)}
                        className="absolute top-3 right-3 p-1 hover:bg-white/5 rounded text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="grid gap-2">
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Category Title</label>
                          <input 
                            type="text" 
                            placeholder="E.g. Languages, Cloud Tools"
                            value={t.category}
                            onChange={(e) => handleUpdateTechSkill(t.id, 'category', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Skills (Comma separated list)</label>
                          <input 
                            type="text" 
                            placeholder="React, Vue, Next.js"
                            value={t.skills}
                            onChange={(e) => handleUpdateTechSkill(t.id, 'skills', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button 
                    onClick={handleAddTechSkill}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-2.5 rounded-xl border border-white/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-amber-400" />
                    Add Technical Sector
                  </button>
                </div>
              )}
            </div>

            {/* 7. LANGUAGES */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('languages')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>7. Languages ({resume.languages.length})</span>
                {activeAccordion === 'languages' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'languages' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-3">
                  {resume.languages.map((l) => (
                    <div key={l.id} className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-white/5">
                      <input 
                        type="text" 
                        placeholder="English"
                        value={l.name}
                        onChange={(e) => handleUpdateLanguage(l.id, 'name', e.target.value)}
                        className="grow bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                      />
                      <select 
                        value={l.proficiency}
                        onChange={(e) => handleUpdateLanguage(l.id, 'proficiency', e.target.value)}
                        className="bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2 text-xs text-white"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Professional">Professional</option>
                        <option value="Fluent">Fluent</option>
                        <option value="Native">Native</option>
                      </select>
                      <button 
                        onClick={() => handleRemoveLanguage(l.id)}
                        className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <button 
                    onClick={handleAddLanguage}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-2.5 rounded-xl border border-white/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-amber-400" />
                    Add Language
                  </button>
                </div>
              )}
            </div>

            {/* 8. CERTIFICATIONS */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('certifications')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>8. Certifications & Licenses ({resume.certifications.length})</span>
                {activeAccordion === 'certifications' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'certifications' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-4">
                  {resume.certifications.map((cert) => (
                    <div key={cert.id} className="p-3.5 rounded-xl bg-slate-950 border border-white/5 flex flex-col gap-2 relative">
                      <button 
                        onClick={() => handleRemoveCertification(cert.id)}
                        className="absolute top-3 right-3 p-1 hover:bg-white/5 rounded text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="grid gap-2">
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Certification Name</label>
                          <input 
                            type="text" 
                            placeholder="AWS Certified Solutions Architect"
                            value={cert.name}
                            onChange={(e) => handleUpdateCertification(cert.id, 'name', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Issuer Provider</label>
                          <input 
                            type="text" 
                            placeholder="Amazon Web Services"
                            value={cert.issuer}
                            onChange={(e) => handleUpdateCertification(cert.id, 'issuer', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button 
                    onClick={handleAddCertification}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-2.5 rounded-xl border border-white/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-amber-400" />
                    Add Certification
                  </button>
                </div>
              )}
            </div>

            {/* 9. PROJECTS */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('projects')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>9. Side Projects & Repos ({resume.projects.length})</span>
                {activeAccordion === 'projects' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'projects' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-4">
                  {resume.projects.map((proj) => (
                    <div key={proj.id} className="p-3.5 rounded-xl bg-slate-950 border border-white/5 flex flex-col gap-2 relative">
                      <button 
                        onClick={() => handleRemoveProject(proj.id)}
                        className="absolute top-3 right-3 p-1 hover:bg-white/5 rounded text-slate-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="grid gap-2">
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Project Name</label>
                          <input 
                            type="text" 
                            placeholder="E.g. AI Content Writer Portal"
                            value={proj.title}
                            onChange={(e) => handleUpdateProject(proj.id, 'title', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Project URL Link</label>
                          <input 
                            type="text" 
                            placeholder="https://github.com/..."
                            value={proj.url}
                            onChange={(e) => handleUpdateProject(proj.id, 'url', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 text-[10px] font-mono mb-1">Short Description</label>
                          <textarea 
                            rows={2}
                            placeholder="Developed serverless architecture..."
                            value={proj.description}
                            onChange={(e) => handleUpdateProject(proj.id, 'description', e.target.value)}
                            className="w-full bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button 
                    onClick={handleAddProject}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-2.5 rounded-xl border border-white/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-amber-400" />
                    Add Side Project
                  </button>
                </div>
              )}
            </div>

            {/* 10. CUSTOM SECTIONS */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
              <button 
                onClick={() => toggleAccordion('custom')}
                className="w-full p-4.5 text-left flex justify-between items-center text-xs font-bold text-slate-200 hover:bg-white/5"
              >
                <span>10. Unlimited Custom Sections ({resume.customSections.length})</span>
                {activeAccordion === 'custom' ? <ChevronUp className="w-4 h-4 text-amber-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {activeAccordion === 'custom' && (
                <div className="p-4.5 bg-slate-950/20 border-t border-white/5 text-left text-xs flex flex-col gap-5">
                  {resume.customSections.map((sec) => (
                    <div key={sec.id} className="p-4 rounded-xl bg-slate-950 border border-white/10 flex flex-col gap-3 relative">
                      <button 
                        onClick={() => handleRemoveCustomSection(sec.id)}
                        className="absolute top-4 right-4 p-1 hover:bg-white/5 rounded text-slate-400 hover:text-red-400"
                        title="Remove Section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div>
                        <label className="block text-slate-400 text-[10px] font-mono mb-1">Section Heading Title</label>
                        <input 
                          type="text" 
                          value={sec.heading}
                          onChange={(e) => handleUpdateCustomSectionHeading(sec.id, e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-lg py-1.5 px-2.5 text-xs text-white font-bold"
                        />
                      </div>

                      {/* Items loop */}
                      <div className="flex flex-col gap-3">
                        {sec.items.map((itm) => (
                          <div key={itm.id} className="p-3 rounded-lg bg-slate-900 border border-white/5 flex flex-col gap-2 relative">
                            <button 
                              onClick={() => handleRemoveCustomItem(sec.id, itm.id)}
                              className="absolute top-2 right-2 text-slate-500 hover:text-red-400"
                            >
                              <X className="w-3 h-3" />
                            </button>

                            <input 
                              type="text" 
                              placeholder="Title (e.g. Patent System)"
                              value={itm.title}
                              onChange={(e) => handleUpdateCustomItem(sec.id, itm.id, 'title', e.target.value)}
                              className="bg-transparent border-b border-white/10 focus:border-amber-500 text-xs text-white py-1 outline-none font-semibold"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input 
                                type="text" 
                                placeholder="Subtitle / Org"
                                value={itm.subtitle}
                                onChange={(e) => handleUpdateCustomItem(sec.id, itm.id, 'subtitle', e.target.value)}
                                className="bg-transparent border-b border-white/10 focus:border-amber-500 text-[10px] text-slate-300 py-0.5 outline-none"
                              />
                              <input 
                                type="text" 
                                placeholder="Date (e.g. 2025)"
                                value={itm.date}
                                onChange={(e) => handleUpdateCustomItem(sec.id, itm.id, 'date', e.target.value)}
                                className="bg-transparent border-b border-white/10 focus:border-amber-500 text-[10px] text-slate-300 py-0.5 outline-none font-mono text-right"
                              />
                            </div>
                            <textarea 
                              rows={2}
                              placeholder="Description details..."
                              value={itm.description}
                              onChange={(e) => handleUpdateCustomItem(sec.id, itm.id, 'description', e.target.value)}
                              className="w-full bg-slate-950 border border-white/5 rounded p-1 text-[10px] text-slate-400 outline-none"
                            />
                          </div>
                        ))}

                        <button 
                          onClick={() => handleAddCustomItem(sec.id)}
                          className="w-full bg-slate-900/50 hover:bg-slate-900 text-slate-300 font-bold py-1.5 rounded-lg text-[10px] border border-dashed border-white/10"
                        >
                          + Add Sub-item
                        </button>
                      </div>
                    </div>
                  ))}

                  <button 
                    onClick={handleAddCustomSection}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold text-xs py-2.5 rounded-xl border border-white/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 text-amber-400" />
                    Create Custom Section
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* CENTER COLUMN: LIVE RENDER VIEWPORT */}
        <div className="col-span-12 lg:col-span-5 p-5 overflow-y-auto flex flex-col gap-4 items-center bg-slate-950/40">
          <div className="w-full max-w-[21.5cm] sticky top-0 bg-slate-900/65 backdrop-blur px-4 py-2.5 rounded-xl border border-white/10 flex justify-between items-center z-10 shadow-lg text-xs">
            <span className="font-mono text-slate-400 text-[10px] flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-amber-500" />
              Real-time Print-ready Preview
            </span>
            <span className="text-slate-500 text-[10px]">Aspect ratio locked at A4 Standard</span>
          </div>

          {/* Actual template rendering frame */}
          <div className="w-full max-w-[21cm] overflow-x-auto shadow-2xl">
            <ResumeTemplate resume={resume} />
          </div>
        </div>

        {/* RIGHT COLUMN: AI DRAWER CONTROLS */}
        {aiDrawerOpen && (
          <div className="col-span-12 lg:col-span-3 h-full">
            <AICopilot 
              resume={resume}
              onUpdateScore={(scoreData) => {
                handleUpdateResume(prev => ({
                  ...prev,
                  atsScore: scoreData
                }));
              }}
              onUpdateSummary={(newSummary) => {
                handleUpdateResume(prev => ({
                  ...prev,
                  summary: newSummary
                }));
              }}
            />
          </div>
        )}

      </div>
    </div>
  );
}
