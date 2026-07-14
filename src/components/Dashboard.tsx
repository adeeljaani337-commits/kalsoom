import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FolderPlus, 
  Folder, 
  Plus, 
  Search, 
  FileText, 
  Copy, 
  Trash2, 
  Edit3, 
  FolderOpen, 
  ArrowRight, 
  Sparkles, 
  ShieldAlert, 
  Bell, 
  CheckCircle,
  Zap
} from 'lucide-react';
import { Resume, Folder as FolderType, Announcement } from '../types';

interface DashboardProps {
  user: any;
  onLogout: () => void;
  onSelectResume: (resumeId: string) => void;
  onOpenAdmin: () => void;
  onUpdateUserPlan: (newPlan: 'Free' | 'Pro' | 'Enterprise') => void;
}

export default function Dashboard({ user, onLogout, onSelectResume, onOpenAdmin, onUpdateUserPlan }: DashboardProps) {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [folders, setFolders] = useState<FolderType[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>(''); // empty = all
  const [searchQuery, setSearchQuery] = useState('');
  
  // Folder Creation State
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderModal, setShowFolderModal] = useState(false);
  
  // Resume Creation State
  const [newResumeTitle, setNewResumeTitle] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('ats');
  const [showResumeModal, setShowResumeModal] = useState(false);

  const [notification, setNotification] = useState<{ type: 'success' | 'error' | null, text: string }>({ type: null, text: '' });
  const [loading, setLoading] = useState(true);

  // Fetch dashboard data
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Resumes
      const rRes = await fetch(`/api/resumes?user_id=${user.id}`);
      const rData = await rRes.json();
      if (rRes.ok) setResumes(rData);

      // Folders
      const fRes = await fetch(`/api/folders?user_id=${user.id}`);
      const fData = await fRes.json();
      if (fRes.ok) setFolders(fData);

      // Announcements
      const aRes = await fetch('/api/announcements');
      const aData = await aRes.json();
      if (aRes.ok) setAnnouncements(aData);

    } catch (err) {
      console.error("Failed to load dashboard parameters:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Upgrade Plan
  const handleUpgrade = async () => {
    try {
      const res = await fetch(`/api/admin/users/${user.id}?user_id=${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: 'Pro' })
      });
      if (res.ok) {
        onUpdateUserPlan('Pro');
        setNotification({ type: 'success', text: 'Success! Your account was upgraded to Pro. Unlimited resume creating is now active.' });
        setTimeout(() => setNotification({ type: null, text: '' }), 4000);
      }
    } catch (err) {
      setNotification({ type: 'error', text: 'Could not contact upgrade server.' });
    }
  };

  // Create Folder
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    try {
      const res = await fetch(`/api/folders?user_id=${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newFolderName })
      });
      const data = await res.json();
      if (res.ok) {
        setFolders(prev => [...prev, data]);
        setNewFolderName('');
        setShowFolderModal(false);
        setNotification({ type: 'success', text: 'Folder created successfully.' });
        setTimeout(() => setNotification({ type: null, text: '' }), 3000);
      } else {
        setNotification({ type: 'error', text: data.error || 'Failed to create folder.' });
      }
    } catch (err) {
      setNotification({ type: 'error', text: 'Connection failed.' });
    }
  };

  // Delete Folder
  const handleDeleteFolder = async (folderId: string) => {
    if (!window.confirm("Are you sure? Resumes inside will be moved to Root.")) return;
    try {
      const res = await fetch(`/api/folders/${folderId}?user_id=${user.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setFolders(prev => prev.filter(f => f.id !== folderId));
        if (selectedFolderId === folderId) setSelectedFolderId('');
        // Resumes' folder id is cleared
        setResumes(prev => prev.map(r => r.folderId === folderId ? { ...r, folderId: '' } : r));
        setNotification({ type: 'success', text: 'Folder deleted.' });
        setTimeout(() => setNotification({ type: null, text: '' }), 3000);
      }
    } catch (err) {
      setNotification({ type: 'error', text: 'Failed to delete.' });
    }
  };

  // Create Resume
  const handleCreateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/resumes?user_id=${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: newResumeTitle || 'My New Resume', 
          templateId: selectedTemplate,
          folderId: selectedFolderId
        })
      });
      const data = await res.json();
      if (res.ok) {
        setResumes(prev => [...prev, data]);
        setShowResumeModal(false);
        setNewResumeTitle('');
        setNotification({ type: 'success', text: 'Resume created successfully! Launching editor...' });
        setTimeout(() => {
          setNotification({ type: null, text: '' });
          onSelectResume(data.id);
        }, 1500);
      } else {
        setNotification({ type: 'error', text: data.error || 'Failed to build resume.' });
        setTimeout(() => setNotification({ type: null, text: '' }), 6000);
      }
    } catch (err) {
      setNotification({ type: 'error', text: 'Failed to communicate with service.' });
    }
  };

  // Duplicate Resume
  const handleDuplicate = async (resumeId: string) => {
    try {
      const res = await fetch(`/api/resumes/${resumeId}/duplicate?user_id=${user.id}`, {
        method: 'POST'
      });
      const data = await res.json();
      if (res.ok) {
        setResumes(prev => [...prev, data]);
        setNotification({ type: 'success', text: 'Resume duplicated successfully.' });
        setTimeout(() => setNotification({ type: null, text: '' }), 3000);
      } else {
        setNotification({ type: 'error', text: data.error || 'Failed to duplicate.' });
      }
    } catch (err) {
      setNotification({ type: 'error', text: 'Connection error.' });
    }
  };

  // Delete Resume
  const handleDeleteResume = async (resumeId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this resume? This is irreversible.")) return;
    try {
      const res = await fetch(`/api/resumes/${resumeId}?user_id=${user.id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setResumes(prev => prev.filter(r => r.id !== resumeId));
        setNotification({ type: 'success', text: 'Resume permanently deleted.' });
        setTimeout(() => setNotification({ type: null, text: '' }), 3000);
      }
    } catch (err) {
      setNotification({ type: 'error', text: 'Failed to delete resume.' });
    }
  };

  // Filter & Search Resumes
  const filteredResumes = resumes.filter(r => {
    const matchesFolder = selectedFolderId === '' || r.folderId === selectedFolderId;
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (r.personalInfo?.fullName || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 relative z-10 font-sans">
      
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 pb-6 border-b border-white/5">
        <div>
          <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
            SaaS User Terminal
          </span>
          <h2 className="font-display font-extrabold text-3xl text-white mt-1">
            Welcome, {user.name}
          </h2>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={`text-[10px] font-mono font-extrabold px-2.5 py-0.5 rounded-full uppercase border ${user.plan === 'Free' ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
              Plan: {user.plan}
            </span>
            {user.role === 'admin' && (
              <span className="text-[10px] font-mono font-extrabold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                Admin Privilege
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user.role === 'admin' && (
            <button 
              onClick={onOpenAdmin}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-blue-500/20 transition-all shadow-lg"
            >
              <ShieldAlert className="w-4 h-4 animate-pulse" />
              Admin Portal
            </button>
          )}

          {user.plan === 'Free' && (
            <button 
              onClick={handleUpgrade}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-extrabold text-xs px-4.5 py-2.5 rounded-xl shadow-[0_4px_15px_rgba(245,158,11,0.25)] transition-all"
            >
              <Zap className="w-4 h-4" />
              Upgrade to Pro
            </button>
          )}

          <button 
            onClick={onLogout}
            className="bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 font-bold text-xs px-4 py-2.5 rounded-xl transition-all"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Notifications banner */}
      <AnimatePresence mode="wait">
        {notification.text && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-2xl text-xs mb-8 flex items-center gap-2.5 ${notification.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}
          >
            {notification.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <ShieldAlert className="w-5 h-5 shrink-0" />}
            <span>{notification.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Folder Tree Structure & Bulletins */}
        <aside className="lg:col-span-3 flex flex-col gap-6">
          {/* Folders List */}
          <div className="glass-panel p-5 rounded-2xl">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
              <h4 className="font-display font-bold text-sm text-slate-200 flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-amber-400" />
                Folders
              </h4>
              <button 
                onClick={() => setShowFolderModal(true)}
                className="p-1 hover:bg-white/5 rounded text-amber-400 hover:text-amber-500 transition-colors"
                title="Create Folder"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5 text-xs">
              <button
                onClick={() => setSelectedFolderId('')}
                className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors ${selectedFolderId === '' ? 'bg-amber-500/15 text-amber-400 font-bold border border-amber-500/10' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
              >
                <span className="flex items-center gap-2">
                  <Folder className="w-4 h-4" />
                  All Resumes
                </span>
                <span className="bg-slate-950 px-2 py-0.5 rounded font-mono font-bold text-[10px] text-slate-500">
                  {resumes.length}
                </span>
              </button>

              <button
                onClick={() => setSelectedFolderId('root')}
                className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors ${selectedFolderId === 'root' ? 'bg-amber-500/15 text-amber-400 font-bold border border-amber-500/10' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
              >
                <span className="flex items-center gap-2">
                  <Folder className="w-4 h-4" />
                  Root Workspace
                </span>
                <span className="bg-slate-950 px-2 py-0.5 rounded font-mono font-bold text-[10px] text-slate-500">
                  {resumes.filter(r => !r.folderId).length}
                </span>
              </button>

              {folders.map(f => (
                <div key={f.id} className="group flex items-center justify-between w-full">
                  <button
                    onClick={() => setSelectedFolderId(f.id)}
                    className={`grow text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors ${selectedFolderId === f.id ? 'bg-amber-500/15 text-amber-400 font-bold border border-amber-500/10' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
                  >
                    <span className="flex items-center gap-2 truncate max-w-[140px]">
                      <Folder className="w-4 h-4 text-amber-500/70" />
                      {f.name}
                    </span>
                    <span className="bg-slate-950 px-2 py-0.5 rounded font-mono font-bold text-[10px] text-slate-500">
                      {resumes.filter(r => r.folderId === f.id).length}
                    </span>
                  </button>
                  <button 
                    onClick={() => handleDeleteFolder(f.id)}
                    className="p-1 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                    title="Delete Folder"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Announcements Bulletins */}
          <div className="glass-panel p-5 rounded-2xl flex flex-col gap-3">
            <h4 className="font-display font-bold text-sm text-slate-200 flex items-center gap-2 pb-2 border-b border-white/5">
              <Bell className="w-4 h-4 text-amber-400" />
              Announcements
            </h4>
            
            {announcements.length === 0 ? (
              <span className="text-[10px] text-slate-500 italic">No system bulletins available.</span>
            ) : (
              <div className="flex flex-col gap-3">
                {announcements.slice(0, 2).map(ann => (
                  <div key={ann.id} className="text-left">
                    <span className={`inline-block text-[8px] font-mono font-extrabold uppercase px-1.5 py-0.5 rounded border mb-1.5 ${ann.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : ann.type === 'warning' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                      {ann.type}
                    </span>
                    <h5 className="font-display font-bold text-xs text-white leading-tight">{ann.title}</h5>
                    <p className="text-[10px] text-slate-400 leading-normal mt-1">{ann.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right Side: Resumes Workspace */}
        <main className="lg:col-span-9 flex flex-col gap-6">
          {/* Workspace Search & Actions Bar */}
          <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search resumes by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/80 border border-white/10 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white outline-none transition-all"
              />
            </div>

            <button
              onClick={() => setShowResumeModal(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-bold text-xs px-5 py-3 rounded-xl shadow-[0_4px_15px_rgba(245,158,11,0.2)] transition-all transform hover:-translate-y-0.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              Create New Resume
            </button>
          </div>

          {/* Resumes Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(n => (
                <div key={n} className="h-44 rounded-2xl bg-slate-900/30 border border-white/5 animate-pulse" />
              ))}
            </div>
          ) : filteredResumes.length === 0 ? (
            <div className="glass-panel p-16 rounded-2xl text-center border-dashed border-white/10 flex flex-col items-center justify-center gap-4">
              <div className="w-16 h-16 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-center">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-base">No Resumes Found</h4>
                <p className="text-slate-400 text-xs mt-1">
                  {searchQuery ? "No matches for your filter string." : "Click the button to create your first executive-grade portfolio."}
                </p>
              </div>
              {!searchQuery && (
                <button 
                  onClick={() => setShowResumeModal(true)}
                  className="bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-bold px-4 py-2 rounded-xl transition-colors mt-2"
                >
                  Create Resume Now
                </button>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResumes.map(r => (
                <div 
                  key={r.id}
                  className="group bg-slate-900/40 hover:bg-slate-900 border border-white/5 rounded-2xl p-5 hover:border-amber-500/30 transition-all duration-300 flex flex-col justify-between h-[210px] relative shadow-lg"
                >
                  {/* Card Header */}
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h4 className="font-display font-bold text-white text-sm line-clamp-1 group-hover:text-amber-400 transition-colors" title={r.title}>
                        {r.title}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-mono text-slate-500">
                      <span className="bg-slate-950 px-2 py-0.5 rounded uppercase">
                        Template: {r.templateId}
                      </span>
                      <span className="bg-slate-950 px-2 py-0.5 rounded">
                        Edited: {new Date(r.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Score or descriptive center */}
                  <div className="my-3">
                    {r.atsScore ? (
                      <div className="flex items-center gap-3 bg-amber-500/5 px-3 py-2 rounded-xl border border-amber-500/10">
                        <Zap className="w-4 h-4 text-amber-500 animate-pulse" />
                        <div>
                          <div className="text-[10px] text-slate-400 font-medium">ATS Optimization Grade</div>
                          <div className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1">
                            <span>Score: {r.atsScore.score}%</span>
                            <span className="bg-amber-500 text-slate-950 text-[9px] font-mono px-1 rounded font-extrabold">{r.atsScore.atsGrade}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-500 bg-slate-950/40 px-3 py-2.5 rounded-xl italic">
                        Not evaluated. Click edit to trigger AI scoring grade.
                      </div>
                    )}
                  </div>

                  {/* Card Actions Bottom */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto">
                    <button 
                      onClick={() => onSelectResume(r.id)}
                      className="flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-500 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit Content
                    </button>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleDuplicate(r.id)}
                        className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-slate-200 transition-colors"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteResume(r.id)}
                        className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-red-400 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* MODAL: CREATE RESUME */}
      {showResumeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowResumeModal(false)} />
          <div className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-10 p-6">
            <h3 className="font-display font-bold text-lg text-white mb-4">Create New Resume</h3>
            
            <form onSubmit={handleCreateResume} className="flex flex-col gap-4">
              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Resume Title</label>
                <input 
                  type="text"
                  required
                  placeholder="E.g. Lead Full Stack Architect CV"
                  value={newResumeTitle}
                  onChange={(e) => setNewResumeTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-amber-500 rounded-xl py-2.5 px-3.5 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Initial Template Styling</label>
                <select 
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-amber-500 rounded-xl py-2.5 px-3 text-xs text-slate-300 outline-none"
                >
                  <option value="ats">Standard ATS Optimized (Default)</option>
                  <option value="developer">Developer Pro (Modern Double-Column)</option>
                  <option value="minimal">Minimal Slate (Extremely Clean)</option>
                  <option value="executive">Executive Luxury (Playfair Serif Accent)</option>
                  <option value="modern">Modern Professional (Fluid layout)</option>
                  <option value="creative">Creative Designer (Visual Left Bar)</option>
                </select>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                  All templates fully support drag-and-drop ordering and customizable margins. You can switch templates freely inside the editor.
                </p>
              </div>

              <div className="flex gap-3 mt-4">
                <button 
                  type="button"
                  onClick={() => setShowResumeModal(false)}
                  className="grow bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 text-xs font-bold py-2.5 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="grow bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-extrabold py-2.5 rounded-xl transition-all"
                >
                  Create Portfolio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE FOLDER */}
      {showFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowFolderModal(false)} />
          <div className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-10 p-6">
            <h3 className="font-display font-bold text-lg text-white mb-4">Create New Folder</h3>
            
            <form onSubmit={handleCreateFolder} className="flex flex-col gap-4">
              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Folder Name</label>
                <input 
                  type="text"
                  required
                  placeholder="E.g. InnovateTech Job Applications"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 focus:border-amber-500 rounded-xl py-2.5 px-3.5 text-xs text-white outline-none"
                />
              </div>

              <div className="flex gap-3 mt-4">
                <button 
                  type="button"
                  onClick={() => setShowFolderModal(false)}
                  className="grow bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 text-xs font-bold py-2.5 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="grow bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-extrabold py-2.5 rounded-xl transition-all"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
