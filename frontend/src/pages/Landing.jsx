import {
  ArrowRight, BarChart3, Brain, ClipboardList, Cpu, Database, EyeOff, FileText, Fingerprint,
  GitBranch, History, KeyRound, Lock, Menu, ShieldCheck, Sparkles, X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/ui';
import { useAuth } from '../services/AuthContext';

const FEATURES = [
  { icon: ClipboardList, title: '25-Point Footprint Assessment', text: 'A guided questionnaire across social media, passwords, privacy, activity and data exposure.' },
  { icon: Brain, title: 'Rule-Based Expert System', text: '34 expert IF-THEN rules evaluated by a forward-chaining inference engine — no guesswork, no random scores.' },
  { icon: BarChart3, title: 'Interactive Risk Dashboard', text: 'Animated risk gauge plus radar, bar and pie charts built from your actual results.' },
  { icon: Sparkles, title: 'Personalized Recommendations', text: 'Actionable fixes generated from the exact rules your answers triggered, ranked by urgency.' },
  { icon: FileText, title: 'Downloadable PDF Reports', text: 'A complete report with score, vulnerabilities, triggered rules and a security summary.' },
  { icon: History, title: 'Progress Tracking', text: 'Compare assessments over time and see whether your risk is improving or getting worse.' },
];

const STEPS = [
  { icon: Fingerprint, title: 'Answer questions', text: 'Tell us about your online habits. No passwords or OTPs — only behaviour.' },
  { icon: Database, title: 'Facts are created', text: 'Your answers become structured facts in the engine’s working memory.' },
  { icon: GitBranch, title: 'Rules fire', text: 'Forward chaining matches facts to IF-THEN rules and derives new conclusions.' },
  { icon: Cpu, title: 'Score & advise', text: 'A weighted, documented formula calculates your risk and recommendations.' },
];

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const start = () => navigate('/assessment');

  const links = [
    ['Features', '#features'], ['How It Works', '#how'], ['Privacy', '#privacy'],
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
            {links.map(([l, h]) => <a key={h} href={h} className="hover:text-white">{l}</a>)}
            <Link to="/knowledge-base" className="hover:text-white">Knowledge Base</Link>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <Link to="/dashboard" className="btn-primary">Dashboard <ArrowRight className="h-4 w-4" /></Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Log in</Link>
                <Link to="/register" className="btn-primary">Get started</Link>
              </>
            )}
          </div>
          <button className="rounded-lg p-2 text-slate-300 md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menu && (
          <div className="space-y-1 border-t border-white/5 px-4 py-3 md:hidden">
            {links.map(([l, h]) => <a key={h} href={h} onClick={() => setMenu(false)} className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-white/5">{l}</a>)}
            <Link to="/knowledge-base" className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-white/5">Knowledge Base</Link>
            <Link to={user ? '/dashboard' : '/login'} className="btn-primary mt-2 w-full">{user ? 'Dashboard' : 'Log in'}</Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-2 lg:pt-24">
        <div className="animate-fade-up">
          <span className="chip bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-400/20">
            <ShieldCheck className="h-3.5 w-3.5" /> Expert System · Cybersecurity · Privacy
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            How Safe Is Your <span className="gradient-text">Digital Identity?</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-300">
            Every post, sign-up and password leaves a trace. Your <b className="text-white">digital footprint</b> is the trail of data you
            leave online — and attackers use it. Our expert system analyses your habits, identifies privacy and security
            risks, scores them, and tells you exactly how to fix them.
          </p>
          <p className="mt-3 text-sm font-medium text-violet-300">Understand Your Digital Presence. Protect Your Online Identity.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={start} className="btn-primary px-6 py-3 text-base">
              Start Risk Assessment <ArrowRight className="h-5 w-5" />
            </button>
            <a href="#how" className="btn-ghost px-6 py-3 text-base">See how it works</a>
          </div>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-4 text-center">
            {[['25', 'Questions'], ['34', 'Expert rules'], ['5', 'Risk categories']].map(([n, l]) => (
              <div key={l} className="glass px-3 py-3">
                <p className="font-display text-2xl font-bold text-white">{n}</p>
                <p className="text-xs text-slate-400">{l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Hero visual */}
        <div className="relative mx-auto w-full max-w-md animate-float">
          <div className="absolute -inset-10 rounded-full bg-gradient-to-tr from-violet-600/30 to-cyan-500/20 blur-3xl" />
          <div className="glass relative p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Risk Overview</p>
              <span className="chip bg-orange-500/15 text-orange-300">High Risk</span>
            </div>
            <div className="relative mx-auto my-6 grid h-44 w-44 place-items-center">
              <span className="absolute inset-0 rounded-full border-2 border-cyan-400/40 animate-pulse-ring" />
              <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
                <circle cx="60" cy="60" r="52" stroke="rgba(255,255,255,.08)" strokeWidth="10" fill="none" />
                <circle cx="60" cy="60" r="52" stroke="url(#hg)" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray="327" strokeDashoffset="98" />
                <defs><linearGradient id="hg"><stop offset="0" stopColor="#22d3ee" /><stop offset="1" stopColor="#f97316" /></linearGradient></defs>
              </svg>
              <div className="text-center"><p className="font-display text-4xl font-bold text-white">68</p><p className="text-xs text-slate-400">/ 100</p></div>
            </div>
            {[['Password Security', 82, '#ef4444'], ['Social Media', 64, '#f97316'], ['Online Privacy', 38, '#84cc16']].map(([l, v, c]) => (
              <div key={l} className="mb-3">
                <div className="mb-1 flex justify-between text-xs text-slate-400"><span>{l}</span><span>{v}</span></div>
                <div className="h-1.5 rounded-full bg-white/5"><div className="h-full rounded-full" style={{ width: `${v}%`, background: c }} /></div>
              </div>
            ))}
            <p className="mt-4 text-center text-[11px] text-slate-500">Illustration — your results are calculated live by the expert system.</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Everything you need to <span className="gradient-text">see your exposure</span></h2>
          <p className="mt-3 text-slate-400">A complete expert-system platform for understanding and reducing your online risk.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="glass glass-hover p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-600/30 ring-1 ring-white/10">
                <Icon className="h-5 w-5 text-cyan-300" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">How It Works</h2>
          <p className="mt-3 text-slate-400">A transparent pipeline from your answers to your advice.</p>
        </div>
        <div className="relative mt-12 grid gap-5 md:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="glass relative p-6 text-center">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-0.5 text-xs font-bold text-white">Step {i + 1}</span>
              <Icon className="mx-auto mt-2 h-8 w-8 text-violet-300" />
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-slate-400">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <button onClick={start} className="btn-primary px-6 py-3">Start Risk Assessment <ArrowRight className="h-4 w-4" /></button>
        </div>
      </section>

      {/* Privacy */}
      <section id="privacy" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6">
        <div className="glass grid gap-8 p-8 md:grid-cols-2 md:p-12">
          <div>
            <h2 className="text-3xl font-bold">Your privacy comes first</h2>
            <p className="mt-3 text-slate-400">
              A privacy tool should never become a privacy risk. The assessment only asks about behaviour — it never needs
              your real passwords, OTPs or financial details.
            </p>
          </div>
          <ul className="space-y-4 text-sm">
            {[
              [EyeOff, 'No credentials collected', 'Password practices are assessed through behavioural questions only.'],
              [Lock, 'Hashed passwords & secure sessions', 'Account passwords are salted and hashed; sessions use HTTP-only cookies.'],
              [Database, 'Your data stays local', 'Answers are stored in your own SQLite database and never sent to external services.'],
              [KeyRound, 'Private by design', 'Each user can only access their own assessments and reports.'],
            ].map(([Icon, t, d]) => (
              <li key={t} className="flex gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
                <div><p className="font-semibold text-white">{t}</p><p className="text-slate-400">{d}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-ink-950/60">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-3 text-sm text-slate-400">Understand Your Digital Presence. Protect Your Online Identity.</p>
          </div>
          <div className="text-sm text-slate-400">
            <p className="font-semibold text-white">Project</p>
            <p className="mt-2">Personal Digital Footprint Risk Advisor — an academic rule-based Expert System project.</p>
            <p className="mt-1">React · Flask · SQLite · Forward Chaining</p>
          </div>
          <div className="text-sm text-slate-400">
            <p className="font-semibold text-white">Explore</p>
            <div className="mt-2 flex flex-col gap-1">
              <Link to="/assessment" className="hover:text-white">Start Assessment</Link>
              <Link to="/knowledge-base" className="hover:text-white">How the expert system works</Link>
              <Link to={user ? '/dashboard' : '/register'} className="hover:text-white">{user ? 'Dashboard' : 'Create an account'}</Link>
            </div>
          </div>
        </div>
        <p className="border-t border-white/5 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Digital Footprint Risk Advisor · Educational guidance, not a professional security audit.
        </p>
      </footer>
    </div>
  );
}
