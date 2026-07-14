import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import ResumeEditor from './components/ResumeEditor';
import AuthModal from './components/AuthModal';
import AdminPanel from './components/AdminPanel';
import { RefreshCw } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals Visibility
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [adminOpen, setAdminOpen] = useState(false);

  // Restore authenticated session from localStorage or simulated cookie
  const restoreSession = () => {
    try {
      const saved = localStorage.getItem('haseeb_resumepro_session');
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch (err) {
      console.error("Session restore error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    restoreSession();
  }, []);

  const handleLoginSuccess = (signedInUser: any) => {
    setUser(signedInUser);
    localStorage.setItem('haseeb_resumepro_session', JSON.stringify(signedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    setActiveResumeId(null);
    setAdminOpen(false);
    localStorage.removeItem('haseeb_resumepro_session');
  };

  const handleUpdateUserPlan = (newPlan: 'Free' | 'Pro' | 'Enterprise') => {
    if (!user) return;
    const updated = { ...user, plan: newPlan };
    setUser(updated);
    localStorage.setItem('haseeb_resumepro_session', JSON.stringify(updated));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs text-slate-400 font-mono">Restoring SaaS session security...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05060F] text-slate-100 flex flex-col relative overflow-x-hidden selection:bg-indigo-500/30 selection:text-white">
      
      {/* Mesh Gradient Background Blobs */}
      <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] left-[-100px] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main viewport Router Switch */}
      {user ? (
        activeResumeId ? (
          <ResumeEditor 
            user={user}
            resumeId={activeResumeId}
            onBack={() => setActiveResumeId(null)}
          />
        ) : (
          <Dashboard 
            user={user}
            onLogout={handleLogout}
            onSelectResume={(id) => setActiveResumeId(id)}
            onOpenAdmin={() => setAdminOpen(true)}
            onUpdateUserPlan={handleUpdateUserPlan}
          />
        )
      ) : (
        <LandingPage 
          user={user}
          onOpenAuth={(mode) => {
            setAuthMode(mode);
            setAuthOpen(true);
          }}
          onStartBuilding={() => {
            setAuthMode('register');
            setAuthOpen(true);
          }}
        />
      )}

      {/* OVERLAY MODAL: Auth Modal */}
      <AuthModal 
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* OVERLAY PANEL: Admin Control Panel */}
      {adminOpen && user?.role === 'admin' && (
        <AdminPanel 
          user={user}
          onClose={() => setAdminOpen(false)}
        />
      )}

    </div>
  );
}
