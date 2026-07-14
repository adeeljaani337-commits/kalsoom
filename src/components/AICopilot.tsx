import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Cpu, 
  Play, 
  CheckCircle, 
  FileText, 
  AlertCircle, 
  HelpCircle, 
  Copy, 
  Check, 
  ArrowRight,
  Zap,
  RefreshCw,
  Award
} from 'lucide-react';
import { Resume, ResumeScore } from '../types';

interface AICopilotProps {
  resume: Resume;
  onUpdateScore: (scoreData: ResumeScore) => void;
  onUpdateSummary: (newSummary: string) => void;
}

export default function AICopilot({ resume, onUpdateScore, onUpdateSummary }: AICopilotProps) {
  const [activeSubTab, setActiveSubTab] = useState<'audit' | 'summary' | 'verbs'>('audit');
  
  // Scoring status
  const [scoring, setScoring] = useState(false);
  const [scoreResult, setScoreResult] = useState<ResumeScore | null>(resume.atsScore || null);

  // Profile Writer Status
  const [jobTitleInput, setJobTitleInput] = useState(resume.personalInfo?.jobTitle || '');
  const [skillsInput, setSkillsInput] = useState(resume.skills?.map(s => s.name).join(', ') || '');
  const [expInput, setExpInput] = useState('');
  const [writingSummary, setWritingSummary] = useState(false);
  const [generatedSummary, setGeneratedSummary] = useState('');

  // Verbs Enhancer Status
  const [weakBullet, setWeakBullet] = useState('');
  const [enhancingBullet, setEnhancingBullet] = useState(false);
  const [enhancedBullet, setEnhancedBullet] = useState('');

  const [copiedText, setCopiedText] = useState('');

  const triggerCopied = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(''), 2000);
  };

  // Run full ATS evaluation
  const handleRunAudit = async () => {
    setScoring(true);
    try {
      const res = await fetch(`/api/gemini/score?user_id=${resume.userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume })
      });
      const data = await res.json();
      if (res.ok) {
        setScoreResult(data);
        onUpdateScore(data);
      } else {
        alert(data.error || "Failed to parse ATS score. System overloaded.");
      }
    } catch (err) {
      alert("Network error running ATS audits.");
    } finally {
      setScoring(false);
    }
  };

  // Write profile summary
  const handleWriteSummary = async () => {
    if (!jobTitleInput) return;
    setWritingSummary(true);
    setGeneratedSummary('');

    try {
      const res = await fetch(`/api/gemini/suggest-summary?user_id=${resume.userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          jobTitle: jobTitleInput, 
          skills: skillsInput, 
          experienceText: expInput 
        })
      });
      const data = await res.json();
      if (res.ok) {
        setGeneratedSummary(data.summary);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setWritingSummary(false);
    }
  };

  // Upgrade weakness
  const handleEnhanceBullet = async () => {
    if (!weakBullet) return;
    setEnhancingBullet(true);
    setEnhancedBullet('');

    try {
      const res = await fetch(`/api/gemini/enhance-bullet?user_id=${resume.userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          bulletText: weakBullet, 
          roleContext: resume.personalInfo?.jobTitle || "Professional" 
        })
      });
      const data = await res.json();
      if (res.ok) {
        setEnhancedBullet(data.enhancedText);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEnhancingBullet(false);
    }
  };

  return (
    <div className="flex flex-col h-full text-left font-sans bg-slate-900/40 backdrop-blur-xl border-l border-white/10">
      {/* Copilot Header */}
      <div className="p-5 border-b border-white/5 flex items-center justify-between bg-slate-950/30">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
          <h4 className="font-display font-extrabold text-sm text-white">AI Career Assistant</h4>
        </div>
        <span className="text-[9px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
          GEMINI-3.5 PRO ACTIVE
        </span>
      </div>

      {/* Mini tabs */}
      <div className="grid grid-cols-3 border-b border-white/5 bg-slate-950/10 text-[10px] font-bold">
        <button 
          onClick={() => setActiveSubTab('audit')}
          className={`py-3 transition-colors ${activeSubTab === 'audit' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-950/40' : 'text-slate-400 hover:text-slate-200'}`}
        >
          ATS Audit
        </button>
        <button 
          onClick={() => setActiveSubTab('summary')}
          className={`py-3 transition-colors ${activeSubTab === 'summary' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-950/40' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Profile Writer
        </button>
        <button 
          onClick={() => setActiveSubTab('verbs')}
          className={`py-3 transition-colors ${activeSubTab === 'verbs' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-950/40' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Bullet Booster
        </button>
      </div>

      {/* Pane Content */}
      <div className="grow overflow-y-auto p-5 text-slate-300">
        <AnimatePresence mode="wait">
          
          {/* ATS AUDIT PANE */}
          {activeSubTab === 'audit' && (
            <motion.div 
              key="audit"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col gap-5 text-left"
            >
              <div>
                <h5 className="font-display font-bold text-xs text-white">ATS Compatibility Score</h5>
                <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                  Our bot analyses resume density, syntax, active verb occurrences, and key tech stack parameters.
                </p>
              </div>

              {/* Run button */}
              <button
                onClick={handleRunAudit}
                disabled={scoring}
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-extrabold text-xs py-3 rounded-xl shadow-[0_4px_15px_rgba(245,158,11,0.25)] flex items-center justify-center gap-2"
              >
                {scoring ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {scoring ? 'Running ATS Diagnostics...' : 'Verify ATS Compatibility'}
              </button>

              {scoreResult ? (
                <div className="flex flex-col gap-4">
                  {/* Score circle layout */}
                  <div className="bg-slate-950/40 p-4.5 rounded-2xl border border-white/5 flex items-center gap-4.5">
                    <div className="w-16 h-16 rounded-full border-4 border-amber-500/20 flex items-center justify-center font-mono font-black text-xl text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.1)] shrink-0">
                      {scoreResult.score}%
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 font-medium">Diagnostic Grade</div>
                      <h4 className="font-display font-bold text-sm text-white">Class {scoreResult.atsGrade} Fit</h4>
                      <p className="text-[10px] text-slate-400 leading-normal mt-0.5">Approved for executive corporate indexes.</p>
                    </div>
                  </div>

                  {/* Recommendations */}
                  {scoreResult.feedback && scoreResult.feedback.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] font-mono font-bold uppercase text-slate-500">Recruiter Insights</span>
                      <ul className="flex flex-col gap-2.5 text-[11px] text-slate-300">
                        {scoreResult.feedback.map((f, i) => (
                          <li key={i} className="flex items-start gap-2 bg-slate-950/20 p-2.5 rounded-xl border border-white/5">
                            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span className="leading-normal">{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Missing tech keywords */}
                  {scoreResult.suggestedKeywords && scoreResult.suggestedKeywords.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] font-mono font-bold uppercase text-slate-500">Suggested Keywords</span>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {scoreResult.suggestedKeywords.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 bg-slate-950 text-amber-400 text-[10px] font-mono border border-amber-500/15 rounded">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 rounded-2xl border border-dashed border-white/10 text-center italic text-slate-500 text-xs">
                  Evaluation pending. Click the diagnostic button above to evaluate this portfolio using Gemini AI.
                </div>
              )}
            </motion.div>
          )}

          {/* PROFILE WRITER PANE */}
          {activeSubTab === 'summary' && (
            <motion.div 
              key="summary"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col gap-4 text-left text-xs"
            >
              <div>
                <h5 className="font-display font-bold text-xs text-white">AI Profile Writer</h5>
                <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                  Write three highly persuasive executive sentences highlighting your professional expertise.
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <div>
                  <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1.5">Target Job Title</label>
                  <input 
                    type="text" 
                    placeholder="E.g. Lead Software Engineer"
                    value={jobTitleInput}
                    onChange={(e) => setJobTitleInput(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 focus:border-amber-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1.5">Core Tech Skills / Keywords</label>
                  <input 
                    type="text" 
                    placeholder="React, Next.js, Cloud architectures"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 focus:border-amber-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1.5">Key Projects / Highlights</label>
                  <textarea 
                    rows={3}
                    placeholder="Managed team of 8. Shipped cloud migration saving $50k yearly."
                    value={expInput}
                    onChange={(e) => setExpInput(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 focus:border-amber-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
                  />
                </div>

                <button
                  onClick={handleWriteSummary}
                  disabled={writingSummary || !jobTitleInput}
                  className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-xs py-2.5 rounded-xl disabled:opacity-50 flex items-center justify-center gap-1"
                >
                  {writingSummary ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Generate Profile Summary
                </button>
              </div>

              {generatedSummary && (
                <div className="flex flex-col gap-2 pt-3 border-t border-white/5">
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-500">Result</span>
                  <p className="bg-slate-950/40 p-3 rounded-xl text-[11px] text-slate-300 border border-white/5 leading-relaxed font-medium">
                    {generatedSummary}
                  </p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onUpdateSummary(generatedSummary)}
                      className="grow bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-lg text-[10px] transition-colors"
                    >
                      Insert Into Resume
                    </button>
                    <button 
                      onClick={() => triggerCopied(generatedSummary)}
                      className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold p-2 rounded-lg text-[10px] transition-colors"
                      title="Copy"
                    >
                      {copiedText === generatedSummary ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* BULLET BOOSTER PANE */}
          {activeSubTab === 'verbs' && (
            <motion.div 
              key="verbs"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col gap-4 text-left text-xs"
            >
              <div>
                <h5 className="font-display font-bold text-xs text-white">Bullet point Booster</h5>
                <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                  Turn weak sentences (e.g. "I did responsive css development") into premium, metrics-focused achievements.
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <div>
                  <label className="block text-slate-400 text-[10px] font-mono uppercase mb-1.5">Weak Bullet Point</label>
                  <textarea 
                    rows={3}
                    placeholder="E.g. wrote react code and integrated backend calls."
                    value={weakBullet}
                    onChange={(e) => setWeakBullet(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 focus:border-amber-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
                  />
                </div>

                <button
                  onClick={handleEnhanceBullet}
                  disabled={enhancingBullet || !weakBullet}
                  className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-xs py-2.5 rounded-xl disabled:opacity-50 flex items-center justify-center gap-1"
                >
                  {enhancingBullet ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-3.5 h-3.5 animate-pulse" />}
                  Upgrade Bullet Point
                </button>
              </div>

              {enhancedBullet && (
                <div className="flex flex-col gap-2 pt-3 border-t border-white/5">
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-500">Result</span>
                  <p className="bg-slate-950/40 p-3 rounded-xl text-[11px] text-slate-300 border border-white/5 leading-relaxed font-medium">
                    {enhancedBullet}
                  </p>
                  <button 
                    onClick={() => triggerCopied(enhancedBullet)}
                    className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-2 rounded-xl text-[10px] transition-colors flex items-center justify-center gap-1.5"
                  >
                    {copiedText === enhancedBullet ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Copied to Clipboard
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Enhanced Bullet
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
