import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  FileText, 
  CreditCard, 
  MessageSquare, 
  Settings, 
  Bell, 
  ShieldCheck, 
  Database, 
  Activity, 
  X, 
  Check, 
  Volume2, 
  UserMinus,
  RefreshCw,
  TrendingUp,
  Download
} from 'lucide-react';
import { SystemSettings, SystemLog, Feedback, User } from '../types';

interface AdminPanelProps {
  user: any;
  onClose: () => void;
}

export default function AdminPanel({ user, onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'feedback' | 'announcements' | 'settings' | 'logs'>('analytics');
  
  // Data States
  const [users, setUsers] = useState<User[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [settings, setSettings] = useState<SystemSettings>({
    siteName: "Haseeb Resume Builder Pro",
    allowRegistrations: true,
    maintenanceMode: false,
    defaultPlanLimit: 3,
    proFeaturesEnabled: true
  });

  // Creation States
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annType, setAnnType] = useState<'info' | 'warning' | 'success'>('info');

  const [notification, setNotification] = useState('');
  const [loading, setLoading] = useState(true);

  // Load Admin Information
  const loadAdminData = async () => {
    try {
      setLoading(true);
      // Users
      const uRes = await fetch(`/api/admin/users?user_id=${user.id}`);
      if (uRes.ok) setUsers(await uRes.json());

      // Feedbacks
      const fRes = await fetch(`/api/admin/feedbacks?user_id=${user.id}`);
      if (fRes.ok) setFeedbacks(await fRes.json());

      // Logs
      const lRes = await fetch(`/api/admin/logs?user_id=${user.id}`);
      if (lRes.ok) setLogs(await lRes.json());

      // Analytics
      const aRes = await fetch(`/api/admin/analytics?user_id=${user.id}`);
      if (aRes.ok) setAnalytics(await aRes.json());

      // Settings
      // For demonstration we will load the standard default configuration which is synchronized on the server
      setSettings({
        siteName: "Haseeb Resume Builder Pro",
        allowRegistrations: true,
        maintenanceMode: false,
        defaultPlanLimit: 3,
        proFeaturesEnabled: true
      });

    } catch (err) {
      console.error("Admin data extraction failure:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // Update User Account parameters
  const handleUpdateUser = async (targetUserId: string, payload: any) => {
    try {
      const res = await fetch(`/api/admin/users/${targetUserId}?user_id=${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setUsers(prev => prev.map(u => u.id === targetUserId ? { ...u, ...updatedUser } : u));
        setNotification('User parameters updated successfully.');
        setTimeout(() => setNotification(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Resolve Message
  const handleResolveFeedback = async (id: string, newStatus: 'read' | 'resolved') => {
    try {
      const res = await fetch(`/api/admin/feedbacks/${id}?user_id=${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
        setNotification('Message status marked.');
        setTimeout(() => setNotification(''), 2000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save announcements
  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;

    try {
      const res = await fetch(`/api/admin/announcements?user_id=${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: annTitle, content: annContent, type: annType })
      });
      if (res.ok) {
        setNotification('Announcement broadcasted successfully to all users.');
        setAnnTitle('');
        setAnnContent('');
        setTimeout(() => setNotification(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/admin/settings?user_id=${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setNotification('System configuration saved successfully.');
        setTimeout(() => setNotification(''), 3500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // JSON Database backup
  const handleExportBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ users, feedbacks, settings }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `haseeb_resumepro_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setNotification('Database schema and table logs exported successfully.');
    setTimeout(() => setNotification(''), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={onClose} />

      {/* Main Admin Box */}
      <div className="relative w-full max-w-6xl h-[90vh] bg-slate-900/55 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-10 flex flex-col">
        
        {/* Top Header */}
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-950/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-extrabold shadow-[0_0_20px_rgba(59,130,246,0.4)]">
              A
            </div>
            <div>
              <h3 className="font-display font-extrabold text-lg text-white">Administrator Terminal</h3>
              <p className="text-slate-400 text-xs">Direct access to system metrics, users, subscriptions, and logs.</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls Bar */}
        <div className="flex border-b border-white/5 bg-slate-950/20 px-6 py-2 overflow-x-auto text-xs font-semibold scrollbar-none">
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg transition-colors shrink-0 ${activeTab === 'analytics' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <TrendingUp className="w-4.5 h-4.5 inline mr-1.5" />
            Analytics Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg transition-colors shrink-0 ${activeTab === 'users' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Users className="w-4.5 h-4.5 inline mr-1.5" />
            Manage Users
          </button>
          <button 
            onClick={() => setActiveTab('feedback')}
            className={`px-4 py-2 rounded-lg transition-colors shrink-0 ${activeTab === 'feedback' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <MessageSquare className="w-4.5 h-4.5 inline mr-1.5" />
            Feedbacks ({feedbacks.filter(f => f.status === 'new').length})
          </button>
          <button 
            onClick={() => setActiveTab('announcements')}
            className={`px-4 py-2 rounded-lg transition-colors shrink-0 ${activeTab === 'announcements' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Bell className="w-4.5 h-4.5 inline mr-1.5" />
            Announcements
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-lg transition-colors shrink-0 ${activeTab === 'settings' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Settings className="w-4.5 h-4.5 inline mr-1.5" />
            System Configurations
          </button>
          <button 
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 rounded-lg transition-colors shrink-0 ${activeTab === 'logs' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Activity className="w-4.5 h-4.5 inline mr-1.5" />
            System Logs
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="grow overflow-y-auto p-6 text-slate-300">
          
          {notification && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-xs mb-6">
              {notification}
            </div>
          )}

          {loading ? (
            <div className="h-full flex items-center justify-center flex-col gap-3">
              <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
              <span className="text-xs text-slate-400">Syncing administrative records...</span>
            </div>
          ) : (
            <>
              {/* ANALYTICS TAB */}
              {activeTab === 'analytics' && analytics && (
                <div className="flex flex-col gap-6">
                  {/* KPI Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="glass-panel p-5 rounded-2xl">
                      <span className="text-slate-400 text-[10px] font-mono uppercase font-bold tracking-wider block">Total Users</span>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-2xl font-display font-extrabold text-white">{analytics.totalUsers}</span>
                        <Users className="w-6 h-6 text-blue-500" />
                      </div>
                    </div>
                    <div className="glass-panel p-5 rounded-2xl">
                      <span className="text-slate-400 text-[10px] font-mono uppercase font-bold tracking-wider block">Active Portfolios</span>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-2xl font-display font-extrabold text-white">{analytics.totalResumes}</span>
                        <FileText className="w-6 h-6 text-amber-500" />
                      </div>
                    </div>
                    <div className="glass-panel p-5 rounded-2xl">
                      <span className="text-slate-400 text-[10px] font-mono uppercase font-bold tracking-wider block">PRO Subscriptions</span>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-2xl font-display font-extrabold text-white">{analytics.totalProUsers}</span>
                        <CreditCard className="w-6 h-6 text-emerald-500" />
                      </div>
                    </div>
                    <div className="glass-panel p-5 rounded-2xl">
                      <span className="text-slate-400 text-[10px] font-mono uppercase font-bold tracking-wider block">Inquiries Received</span>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-2xl font-display font-extrabold text-white">{analytics.totalFeedbacks}</span>
                        <MessageSquare className="w-6 h-6 text-purple-500" />
                      </div>
                    </div>
                  </div>

                  {/* Graphs section */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Graph 1 */}
                    <div className="glass-panel p-5 rounded-2xl">
                      <h4 className="font-display font-bold text-sm text-white mb-4">Template Choice Popularity</h4>
                      <div className="flex flex-col gap-3">
                        {analytics.templatePopularity.map((tmp: any) => (
                          <div key={tmp.templateId} className="text-xs">
                            <div className="flex justify-between items-center text-slate-400 font-mono mb-1">
                              <span className="uppercase">{tmp.templateId}</span>
                              <span className="text-white font-bold">{tmp.count} uses</span>
                            </div>
                            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                              <div 
                                style={{ width: `${(tmp.count / (analytics.totalResumes || 1)) * 100}%` }}
                                className="bg-blue-500 h-full rounded-full" 
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Graph 2 */}
                    <div className="glass-panel p-5 rounded-2xl">
                      <h4 className="font-display font-bold text-sm text-white mb-4">ATS Evaluation Score Spread</h4>
                      <div className="flex flex-col gap-3">
                        {analytics.scoreDistribution.map((score: any) => (
                          <div key={score.label} className="text-xs">
                            <div className="flex justify-between items-center text-slate-400 font-mono mb-1">
                              <span>{score.label}</span>
                              <span className="text-white font-bold">{score.count} CVs</span>
                            </div>
                            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                              <div 
                                style={{ width: `${(score.count / (analytics.totalResumes || 1)) * 100}%` }}
                                className="bg-amber-500 h-full rounded-full" 
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Operations Box */}
                  <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                      <h5 className="font-display font-bold text-sm text-white">Administrative Actions</h5>
                      <p className="text-slate-400 text-xs">Simulate direct system actions such as exporting schemas or flushing temporary cache logs.</p>
                    </div>
                    <button 
                      onClick={handleExportBackup}
                      className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/5 font-bold text-xs px-5 py-3 rounded-xl transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Export Database Backup (.JSON)
                    </button>
                  </div>
                </div>
              )}

              {/* USERS TAB */}
              {activeTab === 'users' && (
                <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 font-mono">
                      <tr>
                        <th className="p-4">Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Plan Status</th>
                        <th className="p-4">System Role</th>
                        <th className="p-4">Account Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-medium">
                      {users.map(u => (
                        <tr key={u.id} className="hover:bg-white/5">
                          <td className="p-4 text-white font-semibold">{u.name}</td>
                          <td className="p-4 font-mono text-slate-400">{u.email}</td>
                          <td className="p-4">
                            <select 
                              value={u.plan}
                              onChange={(e) => handleUpdateUser(u.id, { plan: e.target.value })}
                              className="bg-slate-950 border border-white/10 rounded px-2.5 py-1 text-[11px] text-white"
                            >
                              <option value="Free">Free</option>
                              <option value="Pro">Pro</option>
                              <option value="Enterprise">Enterprise</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <select 
                              value={u.role}
                              onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                              className="bg-slate-950 border border-white/10 rounded px-2.5 py-1 text-[11px] text-white"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${u.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button 
                              onClick={() => handleUpdateUser(u.id, { status: u.status === 'active' ? 'suspended' : 'active' })}
                              className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border ${u.status === 'active' ? 'text-red-400 hover:bg-red-500/10 border-red-500/20' : 'text-emerald-400 hover:bg-emerald-500/10 border-emerald-500/20'}`}
                            >
                              {u.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* FEEDBACK TAB */}
              {activeTab === 'feedback' && (
                <div className="flex flex-col gap-4 text-left">
                  {feedbacks.length === 0 ? (
                    <div className="glass-panel p-12 rounded-2xl text-center italic text-slate-500">No support requests received.</div>
                  ) : (
                    feedbacks.map(f => (
                      <div key={f.id} className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-display font-bold text-white text-sm">{f.name}</h5>
                            <span className="text-[10px] font-mono text-slate-500">({f.email})</span>
                          </div>
                          <p className="text-slate-300 text-xs mt-2 font-medium leading-relaxed bg-slate-950/30 p-3 rounded-xl border border-white/5">{f.message}</p>
                          <span className="text-[9px] font-mono text-slate-500 mt-2 block">Created: {new Date(f.createdAt).toLocaleString()}</span>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          {f.status !== 'resolved' && (
                            <button 
                              onClick={() => handleResolveFeedback(f.id, 'resolved')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Mark Resolved
                            </button>
                          )}
                          {f.status === 'resolved' && (
                            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1.5 rounded-xl font-bold">
                              Resolved Case
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ANNOUNCEMENTS TAB */}
              {activeTab === 'announcements' && (
                <div className="grid md:grid-cols-2 gap-8 items-start">
                  <div className="glass-panel p-6 rounded-2xl text-left">
                    <h4 className="font-display font-bold text-white text-sm mb-4">Create System-wide Announcement</h4>
                    
                    <form onSubmit={handleCreateAnnouncement} className="flex flex-col gap-4">
                      <div>
                        <label className="block text-slate-400 text-xs mb-1.5 font-medium">Broadcast Title</label>
                        <input 
                          type="text" 
                          required
                          placeholder="E.g. Server Maintenance or Plan Features Upgrade"
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-xl py-2.5 px-3.5 text-xs text-white outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 text-xs mb-1.5 font-medium">Message Body Content</label>
                        <textarea 
                          rows={4}
                          required
                          placeholder="Write message details..."
                          value={annContent}
                          onChange={(e) => setAnnContent(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-xl py-2.5 px-3.5 text-xs text-white outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 text-xs mb-1.5 font-medium">Alert Visual Severity</label>
                        <select 
                          value={annType}
                          onChange={(e: any) => setAnnType(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 focus:border-blue-500 rounded-xl py-2.5 px-3 text-xs text-slate-300 outline-none"
                        >
                          <option value="info">Info Bulletin (Blue Badge)</option>
                          <option value="success">Success / Features (Green Badge)</option>
                          <option value="warning">Warning / Outages (Red Badge)</option>
                        </select>
                      </div>

                      <button 
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-lg"
                      >
                        Publish Broadcast Notification
                      </button>
                    </form>
                  </div>

                  <div className="glass-panel p-6 rounded-2xl text-left flex flex-col gap-4">
                    <h4 className="font-display font-bold text-white text-sm pb-2 border-b border-white/5">
                      How Broadcasts Work
                    </h4>
                    <p className="text-slate-400 text-xs leading-relaxed">
                      All broadcasts published here are instantly synchronized inside our databases. Standard users see them active directly on their Workspace Dashboard panel within the Announcement Bulletin module.
                    </p>
                    <div className="flex items-center gap-3 text-blue-400 bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                      <Volume2 className="w-8 h-8 shrink-0 animate-bounce" />
                      <span className="text-[11px] leading-relaxed">
                        <strong>Security Notice:</strong> All broadcasts are logged, tracking administrative ownership. Unapproved notifications will violate system logs guidelines.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* SETTINGS TAB */}
              {activeTab === 'settings' && (
                <form onSubmit={handleSaveSettings} className="glass-panel p-6 rounded-2xl max-w-2xl mx-auto text-left flex flex-col gap-5">
                  <h4 className="font-display font-bold text-white text-sm pb-2 border-b border-white/5 flex items-center gap-2">
                    <Settings className="w-4 h-4 text-blue-500" />
                    Global System Configs
                  </h4>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 text-[10px] font-mono uppercase tracking-wider mb-1.5">Site Brand Name</label>
                      <input 
                        type="text" 
                        value={settings.siteName}
                        onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-[10px] font-mono uppercase tracking-wider mb-1.5">Free Plan Resume Limit</label>
                      <input 
                        type="number" 
                        value={settings.defaultPlanLimit}
                        onChange={(e) => setSettings({ ...settings, defaultPlanLimit: parseInt(e.target.value) || 3 })}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    <label className="flex items-center gap-3 text-xs font-semibold cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings.allowRegistrations}
                        onChange={(e) => setSettings({ ...settings, allowRegistrations: e.target.checked })}
                        className="rounded bg-slate-950 border-white/10 text-blue-500 focus:ring-0"
                      />
                      <span>Allow New Registrations</span>
                    </label>

                    <label className="flex items-center gap-3 text-xs font-semibold cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings.maintenanceMode}
                        onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                        className="rounded bg-slate-950 border-white/10 text-blue-500 focus:ring-0"
                      />
                      <span>Maintenance Mode Outage Screen Active</span>
                    </label>

                    <label className="flex items-center gap-3 text-xs font-semibold cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={settings.proFeaturesEnabled}
                        onChange={(e) => setSettings({ ...settings, proFeaturesEnabled: e.target.checked })}
                        className="rounded bg-slate-950 border-white/10 text-blue-500 focus:ring-0"
                      />
                      <span>Pro Tiers & Premium Gemini AI Activated</span>
                    </label>
                  </div>

                  <button 
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 px-6 rounded-xl mt-4 self-start transition-colors"
                  >
                    Save System Config
                  </button>
                </form>
              )}

              {/* LOGS TAB */}
              {activeTab === 'logs' && (
                <div className="flex flex-col gap-4 text-left">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <h4 className="font-display font-bold text-white text-sm">System Audit Trail</h4>
                    <span className="text-[10px] font-mono text-slate-500">Auto-logged actions</span>
                  </div>

                  <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
                    <div className="max-h-[450px] overflow-y-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead className="bg-slate-950 text-slate-400 font-mono sticky top-0">
                          <tr>
                            <th className="p-3">Time</th>
                            <th className="p-3">Scope</th>
                            <th className="p-3">Event Description</th>
                            <th className="p-3">User Target</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-mono text-[11px] text-slate-400">
                          {logs.map(log => (
                            <tr key={log.id} className="hover:bg-white/5">
                              <td className="p-3 whitespace-nowrap text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${log.type === 'auth' ? 'bg-amber-500/10 text-amber-400' : log.type === 'admin' ? 'bg-blue-500/10 text-blue-400' : log.type === 'ai' ? 'bg-purple-500/10 text-purple-400' : 'bg-slate-800 text-slate-400'}`}>
                                  {log.type}
                                </span>
                              </td>
                              <td className="p-3 text-slate-300 font-medium">{log.message}</td>
                              <td className="p-3 text-slate-500">{log.email || 'N/A'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
