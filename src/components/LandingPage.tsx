import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  FileText, 
  Cpu, 
  Award, 
  CheckCircle, 
  ArrowRight, 
  ShieldCheck, 
  Layers, 
  Download, 
  RefreshCw,
  Mail,
  User,
  MessageSquare,
  Globe,
  Zap,
  Star
} from 'lucide-react';

interface LandingPageProps {
  onStartBuilding: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  user: any;
}

export default function LandingPage({ onStartBuilding, onOpenAuth, user }: LandingPageProps) {
  // Metric Counters Animation
  const [resumeCount, setResumeCount] = useState(141920);
  const [successRate, setSuccessRate] = useState(94.2);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const resumeInterval = setInterval(() => {
      setResumeCount(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 4000);

    const successInterval = setInterval(() => {
      setSuccessRate(prev => {
        const next = prev + (Math.random() * 0.2 - 0.1);
        return Math.min(100, Math.max(90, parseFloat(next.toFixed(1))));
      });
    }, 10000);

    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 30; // degrees or px offset
      const y = (e.clientY / window.innerHeight - 0.5) * 30;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      clearInterval(resumeInterval);
      clearInterval(successInterval);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactStatus, setContactStatus] = useState<{ type: 'success' | 'error' | null, text: string }>({ type: null, text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) {
      setContactStatus({ type: 'error', text: 'All fields are strictly required.' });
      return;
    }
    setIsSubmitting(true);
    setContactStatus({ type: null, text: '' });

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: contactName, email: contactEmail, message: contactMsg })
      });
      const data = await res.json();
      if (res.ok) {
        setContactStatus({ type: 'success', text: data.message || 'Inquiry sent!' });
        setContactName('');
        setContactEmail('');
        setContactMsg('');
      } else {
        setContactStatus({ type: 'error', text: data.error || 'Failed to submit inquiry.' });
      }
    } catch (err) {
      setContactStatus({ type: 'error', text: 'Network error occurred. Try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const sampleTemplates = [
    { name: 'Developer Pro', desc: 'Tech-focused, structured double-column layouts.', tag: 'Hot' },
    { name: 'Executive Luxury', desc: 'Refined serif typography with delicate golden dividers.', tag: 'Popular' },
    { name: 'ATS Optimized', desc: 'Maximum screen-reader indexing capability and density.', tag: 'Crucial' },
    { name: 'Modern Minimal', desc: 'Generous negative spacing with subtle left rails.', tag: 'Clean' }
  ];

  return (
    <div className="relative overflow-hidden font-sans min-h-screen">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] radial-glow-orange rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] radial-glow-blue rounded-full pointer-events-none z-0" />
      <div className="absolute top-[40%] left-[30%] w-[40%] h-[40%] radial-glow-violet rounded-full pointer-events-none z-0" />

      {/* Floating Particles Simulation */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] z-0" />

      {/* Floating Header */}
      <nav className="sticky top-0 z-50 glass-panel border-b border-white/10 px-6 py-4 mx-auto max-w-7xl mt-4 rounded-2xl flex items-center justify-between shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-xl flex items-center justify-center font-display font-extrabold text-slate-950 text-xl shadow-[0_0_20px_rgba(245,158,11,0.4)]">
            H
          </div>
          <span className="font-display font-bold tracking-tight text-lg text-white">
            Haseeb <span className="bg-gradient-to-r from-amber-400 to-yellow-200 bg-clip-text text-transparent">Resume Pro</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#features" className="hover:text-amber-400 transition-colors">Features</a>
          <a href="#templates" className="hover:text-amber-400 transition-colors">Templates</a>
          <a href="#pricing" className="hover:text-amber-400 transition-colors">Pricing</a>
          <a href="#contact" className="hover:text-amber-400 transition-colors">Contact</a>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <button 
              onClick={onStartBuilding}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-[0_4px_20px_rgba(245,158,11,0.3)] transition-all transform hover:-translate-y-0.5"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button 
                onClick={() => onOpenAuth('login')}
                className="text-slate-300 hover:text-white font-medium px-4 py-2 transition-colors"
              >
                Sign In
              </button>
              <button 
                onClick={() => onOpenAuth('register')}
                className="bg-white/10 hover:bg-white/20 text-white font-bold px-5 py-2.5 rounded-xl border border-white/10 transition-all hover:border-amber-500/50"
              >
                Register
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Main Hero Container */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 grid md:grid-cols-12 gap-12 items-center">
        {/* Left column */}
        <div className="md:col-span-7 flex flex-col gap-6 text-left">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-full text-amber-400 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            Powered by Gemini 3.5 AI Engine
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-white leading-tight">
            Architect Your Career <br />
            With <span className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 bg-clip-text text-transparent">Immersive Luxury</span> Resumes
          </h1>

          <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-2xl">
            Escape cookie-cutter templates. Build a pristine, executive-grade CV evaluated in real-time by our Applicant Tracking System AI audits. Enjoy fluid layouts, custom themes, and beautiful, watermark-free PDF exports.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={onStartBuilding}
              className="group flex items-center justify-center gap-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-extrabold text-base px-8 py-4 rounded-2xl shadow-[0_10px_30px_rgba(245,158,11,0.35)] transition-all transform hover:-translate-y-1"
            >
              Create Free Resume
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="#templates"
              className="flex items-center justify-center gap-2 bg-slate-900/60 hover:bg-slate-900 text-slate-200 font-semibold px-6 py-4 rounded-2xl border border-white/5 hover:border-amber-500/30 transition-all"
            >
              View Elegant Templates
            </a>
          </div>

          {/* Social Stats / Trust */}
          <div className="grid grid-cols-2 gap-6 pt-10 border-t border-white/5 max-w-md">
            <div>
              <span className="block text-2xl sm:text-3xl font-display font-extrabold text-white">
                {resumeCount.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">Resumes Built This Week</span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-display font-extrabold text-amber-400">
                {successRate}%
              </span>
              <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">ATS Interview Pass Rate</span>
            </div>
          </div>
        </div>

        {/* Right column - 3D workspace simulation with CSS transform parallax */}
        <div className="md:col-span-5 relative flex justify-center items-center h-[450px]">
          {/* Interactive Frame Box */}
          <div 
            style={{ 
              transform: `perspective(1000px) rotateY(${mousePos.x}deg) rotateX(${-mousePos.y}deg)`,
              transition: 'transform 0.1s ease-out'
            }}
            className="relative w-full max-w-[360px] h-[400px] rounded-3xl glass-panel p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10"
          >
            {/* Top Workspace Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <span className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                ACTIVE AI WORKSPACE
              </span>
            </div>

            {/* Glowing floating Resume Card */}
            <div className="relative bg-white text-slate-900 rounded-xl p-4 shadow-2xl h-[300px] overflow-hidden flex flex-col gap-2">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-200 to-yellow-500 rounded-bl-[100px] opacity-25" />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-800 text-sm">HA</div>
                <div>
                  <h4 className="font-display font-bold text-xs">Haseeb Ahmad</h4>
                  <p className="text-[9px] text-amber-600 font-medium">Lead Full Stack Engineer</p>
                </div>
              </div>

              {/* Progress Bar simulation */}
              <div className="mt-2 flex items-center justify-between bg-amber-500/10 px-2.5 py-1.5 rounded-lg border border-amber-500/20">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-amber-500 animate-pulse" />
                  <span className="text-[9px] font-mono font-bold text-amber-700">ATS Optimization Score</span>
                </div>
                <span className="text-[10px] font-mono font-extrabold text-amber-700">98%</span>
              </div>

              {/* Line blocks representing sections */}
              <div className="flex flex-col gap-1.5 mt-2">
                <span className="w-16 h-2 bg-slate-300 rounded" />
                <span className="w-full h-1 bg-slate-100 rounded" />
                <span className="w-11/12 h-1 bg-slate-100 rounded" />
                <span className="w-3/4 h-1 bg-slate-100 rounded" />
              </div>

              <div className="flex flex-col gap-1.5 mt-2 pt-2 border-t border-slate-100">
                <span className="w-20 h-2 bg-slate-300 rounded" />
                <div className="grid grid-cols-3 gap-1">
                  <span className="h-4 bg-slate-100 rounded flex items-center justify-center text-[7px] font-semibold text-slate-500">React.js</span>
                  <span className="h-4 bg-slate-100 rounded flex items-center justify-center text-[7px] font-semibold text-slate-500">Node.js</span>
                  <span className="h-4 bg-slate-100 rounded flex items-center justify-center text-[7px] font-semibold text-slate-500">TypeScript</span>
                </div>
              </div>

              {/* Animated Floating Badge */}
              <motion.div 
                animate={{ y: [0, -8, 0], rotate: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="absolute bottom-4 right-4 bg-gradient-to-r from-emerald-500 to-teal-400 text-white font-mono font-bold text-[8px] px-2 py-1 rounded-full shadow-lg flex items-center gap-1 border border-emerald-400/30"
              >
                <CheckCircle className="w-2 h-2" />
                PASSED ATSBOT
              </motion.div>
            </div>

            {/* floating office elements */}
            <div className="absolute -top-6 -right-6 w-12 h-12 bg-slate-900 rounded-2xl border border-white/10 shadow-lg flex items-center justify-center animate-float-slow">
              <FileText className="w-6 h-6 text-amber-400" />
            </div>
            <div className="absolute -bottom-4 -left-6 w-14 h-14 bg-slate-900 rounded-2xl border border-white/10 shadow-lg flex items-center justify-center animate-float-fast">
              <Cpu className="w-7 h-7 text-blue-400" />
            </div>
          </div>
        </div>
      </header>

      {/* Features Grid Section */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">
            ENTERPRISE GRADE TOOLS
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mt-2">
            Engineered For Superior ATS Indexing
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            Succeeding in modern job applications requires high-technology solutions. Haseeb Resume Pro packs high-caliber components.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="glass-panel p-8 rounded-3xl hover:border-amber-500/30 transition-all duration-300 flex flex-col gap-4">
            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">Gemini 3.5 ATS Audits</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Scan your profile keywords, vocabulary intensity, and alignment against automated corporate screening formulas instantly.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-panel p-8 rounded-3xl hover:border-amber-500/30 transition-all duration-300 flex flex-col gap-4">
            <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">Switch Styles Effortlessly</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Switch designs from Executive to Designer or ATS-friendly in one click without losing any entered details or formatting.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-panel p-8 rounded-3xl hover:border-amber-500/30 transition-all duration-300 flex flex-col gap-4">
            <div className="w-12 h-12 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center text-purple-400 shadow-[0_0_15px_rgba(139,92,246,0.1)]">
              <Download className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">Watermark-Free Exports</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Export high-resolution corporate print-ready PDFs and standardized JSON backups with zero annoying watermarks.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass-panel p-8 rounded-3xl hover:border-amber-500/30 transition-all duration-300 flex flex-col gap-4">
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">Real-Time Auto Saving</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Rest easy knowing our background sync mechanics capture every keypress. Edit seamlessly without manually hitting save.
            </p>
          </div>

          {/* Card 5 */}
          <div className="glass-panel p-8 rounded-3xl hover:border-amber-500/30 transition-all duration-300 flex flex-col gap-4">
            <div className="w-12 h-12 bg-pink-500/10 border border-pink-500/20 rounded-2xl flex items-center justify-center text-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.1)]">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">AI Action Verbs</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Transform boring descriptions into energetic metrics-focused bullet points instantly powered by professional recruitment standards.
            </p>
          </div>

          {/* Card 6 */}
          <div className="glass-panel p-8 rounded-3xl hover:border-amber-500/30 transition-all duration-300 flex flex-col gap-4">
            <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.1)]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display font-bold text-lg text-white">Advanced Custom Fields</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Include LinkedIn parameters, direct GitHub tracking repositories, dynamic QR codes, custom margins, and custom text sections.
            </p>
          </div>
        </div>
      </section>

      {/* Templates Slider Section */}
      <section id="templates" className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
          <div>
            <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">
              DESIGN PRESETS
            </span>
            <h2 className="font-display font-extrabold text-3xl text-white mt-1">
              Pruned Professional Templates
            </h2>
          </div>
          <p className="text-slate-400 text-sm max-w-md mt-4 md:mt-0 leading-relaxed">
            Every template is meticulously tuned to comply with corporate ATS screening bot rules. Swap between them freely.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sampleTemplates.map((tmp, idx) => (
            <div key={idx} className="group relative bg-slate-900/40 hover:bg-slate-900 border border-white/5 rounded-2xl p-6 hover:border-amber-500/35 transition-all duration-300">
              <span className="absolute top-4 right-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full">
                {tmp.tag}
              </span>
              <div className="w-12 h-12 bg-white/5 rounded-xl mb-4 flex items-center justify-center font-bold text-white group-hover:bg-amber-500/10 group-hover:text-amber-400 transition-colors">
                0{idx + 1}
              </div>
              <h4 className="font-display font-bold text-white text-base mb-1">{tmp.name}</h4>
              <p className="text-slate-400 text-xs leading-relaxed">{tmp.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">
            CLEAR PRICING PLANS
          </span>
          <h2 className="font-display font-extrabold text-3xl text-white mt-2">
            Elevated Careers, Accessible Prices
          </h2>
          <p className="text-slate-400 text-sm mt-3">
            Whether starting in entry levels or steering global enterprises, pick the plan that suits you best.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Plan 1 */}
          <div className="glass-panel p-8 rounded-3xl flex flex-col justify-between border-white/5 relative">
            <div>
              <span className="text-slate-400 text-xs font-mono font-bold uppercase tracking-wider">STANDARD</span>
              <h3 className="font-display font-bold text-xl text-white mt-1">Free Tier</h3>
              <div className="my-6">
                <span className="text-4xl font-display font-extrabold text-white">$0</span>
                <span className="text-slate-500 text-xs font-medium ml-1">/ lifetime</span>
              </div>
              <p className="text-slate-400 text-xs mb-6">Build basic corporate representations with ease.</p>
              <ul className="flex flex-col gap-3 text-xs text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Up to 3 Resumes Limit</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Classic & ATS Templates</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Standard PDF Download</li>
                <li className="text-slate-500 line-through flex items-center gap-2">No Gemini AI Audits</li>
              </ul>
            </div>
            <button 
              onClick={onStartBuilding}
              className="w-full bg-white/5 hover:bg-white/10 text-white text-xs font-bold py-3 px-4 rounded-xl mt-8 transition-colors border border-white/5"
            >
              Get Started
            </button>
          </div>

          {/* Plan 2 */}
          <div className="glass-panel-glow p-8 rounded-3xl flex flex-col justify-between border-amber-500/30 relative">
            <span className="absolute -top-3.5 right-6 bg-amber-500 text-slate-950 text-[10px] font-mono font-extrabold px-3 py-1 rounded-full shadow-lg tracking-wider">
              MOST POPULAR
            </span>
            <div>
              <span className="text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">CAREER BOOSTER</span>
              <h3 className="font-display font-bold text-xl text-white mt-1">Professional Plan</h3>
              <div className="my-6">
                <span className="text-4xl font-display font-extrabold text-white">$15</span>
                <span className="text-slate-400 text-xs font-medium ml-1">/ one-time</span>
              </div>
              <p className="text-slate-400 text-xs mb-6">Unlimited resumes and powerful Gemini AI recommendations.</p>
              <ul className="flex flex-col gap-3 text-xs text-slate-200">
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Create Unlimited Resumes</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Folder Organization & Backups</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> All Premium & Executive Templates</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> **Full Gemini 3.5 AI Scoring**</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Advanced Bullet Verb Enhancer</li>
              </ul>
            </div>
            <button 
              onClick={onStartBuilding}
              className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 text-xs font-extrabold py-3.5 px-4 rounded-xl mt-8 transition-all transform hover:-translate-y-0.5 shadow-[0_5px_15px_rgba(245,158,11,0.3)]"
            >
              Upgrade Now
            </button>
          </div>

          {/* Plan 3 */}
          <div className="glass-panel p-8 rounded-3xl flex flex-col justify-between border-white/5 relative">
            <div>
              <span className="text-slate-400 text-xs font-mono font-bold uppercase tracking-wider">ENTERPRISE LEADER</span>
              <h3 className="font-display font-bold text-xl text-white mt-1">Elite Suite</h3>
              <div className="my-6">
                <span className="text-4xl font-display font-extrabold text-white">$39</span>
                <span className="text-slate-500 text-xs font-medium ml-1">/ custom plan</span>
              </div>
              <p className="text-slate-400 text-xs mb-6">Designed for executive branding and complete customization.</p>
              <ul className="flex flex-col gap-3 text-xs text-slate-300">
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Everything in Pro</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Dedicated Recruiter Chat Bot</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Customized Font & Layout Request</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Priority Server API Access</li>
              </ul>
            </div>
            <button 
              onClick={onStartBuilding}
              className="w-full bg-white/5 hover:bg-white/10 text-white text-xs font-bold py-3 px-4 rounded-xl mt-8 transition-colors border border-white/5"
            >
              Choose Elite
            </button>
          </div>
        </div>
      </section>

      {/* User Feedback / Testimonials */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl max-w-4xl mx-auto text-center flex flex-col items-center gap-4">
          <div className="flex gap-1 text-amber-400">
            <Star className="w-5 h-5 fill-current" />
            <Star className="w-5 h-5 fill-current" />
            <Star className="w-5 h-5 fill-current" />
            <Star className="w-5 h-5 fill-current" />
            <Star className="w-5 h-5 fill-current" />
          </div>
          <p className="font-display italic text-lg sm:text-xl text-white max-w-2xl leading-relaxed">
            "The AI feedback was extremely brutal but highly accurate. I improved my work bullet descriptions based on the suggested metrics and secured 3 high-profile interviews within 8 days."
          </p>
          <div>
            <h5 className="font-display font-bold text-sm text-white">Alexander Vance</h5>
            <span className="text-slate-400 text-xs font-medium">Principal Architect at Stripe</span>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="relative z-10 max-w-7xl mx-auto px-6 py-20 border-t border-white/10">
        <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto items-center">
          <div>
            <span className="text-amber-400 text-xs font-mono font-bold tracking-widest uppercase">
              GET IN TOUCH
            </span>
            <h2 className="font-display font-extrabold text-3xl text-white mt-1">
              Have Questions? Speak to Our Engineers
            </h2>
            <p className="text-slate-400 text-sm mt-3 leading-relaxed">
              We are committed to delivering the ultimate professional cv building software globally. Fill out the contact parameters, and our support department will follow up.
            </p>

            <div className="flex flex-col gap-4 mt-6 text-slate-300 text-sm">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-amber-400" />
                <span>San Francisco HQ & Cloud Servers</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-amber-400" />
                <span>support@haseebresumepro.com</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-8 rounded-3xl border-white/10">
            <h3 className="font-display font-bold text-lg text-white mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-amber-400" />
              Inquiry Form
            </h3>

            <form onSubmit={handleContactSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5 uppercase">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="E.g. Haseeb Ahmad"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3 pl-11 pr-4 text-xs text-white outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5 uppercase">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="email" 
                    placeholder="your-email@example.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3 pl-11 pr-4 text-xs text-white outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5 uppercase">Message Details</label>
                <div className="relative">
                  <MessageSquare className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                  <textarea 
                    rows={4}
                    placeholder="Describe your request..."
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                    className="w-full bg-slate-950/80 border border-white/10 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3 pl-11 pr-4 text-xs text-white outline-none transition-all"
                  />
                </div>
              </div>

              {contactStatus.text && (
                <div className={`p-3 rounded-xl text-xs ${contactStatus.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {contactStatus.text}
                </div>
              )}

              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-lg disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-12 text-center text-slate-500 text-xs">
        <p>© 2026 Haseeb Resume Builder Pro (SaaS Platform). Engineered with high-fidelity React, Node, and Gemini 3.5 AI APIs.</p>
        <p className="mt-2 text-[10px] text-slate-600">All code structures conform strictly to production performance, SEO configurations, and server isolation principles.</p>
      </footer>
    </div>
  );
}
