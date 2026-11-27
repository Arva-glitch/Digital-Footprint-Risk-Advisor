import {
  BookOpen, Brain, Calculator, Cpu, Database, Filter, Fingerprint, GitBranch, Layers, Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Card, CardTitle, ErrorBox, PageHeader, SeverityBadge, Spinner } from '../components/ui';
import { api } from '../services/api';

function Concept({ icon, title, children }) {
  return (
    <Card className="glass-hover">
      <CardTitle icon={icon} title={title} />
      <div className="space-y-2 text-sm leading-relaxed text-slate-300">{children}</div>
    </Card>
  );
}

export default function KnowledgeBase() {
  const [kb, setKb] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');

  useEffect(() => { api.knowledgeBase().then(setKb).catch((e) => setError(e.message)); }, []);

  const rules = useMemo(() => {
    if (!kb) return [];
    const q = query.toLowerCase();
    return kb.rules.filter((r) => (cat === 'all' || r.category === cat)
      && (!q || `${r.id} ${r.name} ${r.if.join(' ')} ${r.explanation}`.toLowerCase().includes(q)));
  }, [kb, query, cat]);

  if (error) return <ErrorBox message={error} />;
  if (!kb) return <Spinner label="Loading knowledge base…" />;
  const s = kb.scoring;

  return (
    <div className="space-y-8">
      <PageHeader title="Expert Knowledge Base" subtitle="Learn how digital footprints work and how this expert system reasons about your risk." />

      <div className="grid gap-5 md:grid-cols-2">
        <Concept icon={Fingerprint} title="What is a digital footprint?">
          <p>Your digital footprint is the trail of data you leave behind when you use the internet — posts, photos, accounts,
            searches, location check-ins, and even data that websites and apps collect about you automatically.</p>
          <p>Attackers, advertisers and data brokers can combine these traces to profile you, guess your passwords, impersonate you or track you.</p>
        </Concept>
        <Concept icon={Layers} title="Types of digital footprints">
          <p><b className="text-white">Active footprint</b> — data you share deliberately: posts, comments, photos, profile details, sign-up forms.</p>
          <p><b className="text-white">Passive footprint</b> — data collected without you actively sharing it: cookies, IP addresses, app permissions, location history, tracking pixels.</p>
          <p>Both kinds are assessed here: social media and activity questions cover the active footprint, privacy and exposure questions cover the passive one.</p>
        </Concept>
        <Concept icon={Brain} title="What is a rule-based expert system?">
          <p>An expert system is a program that imitates the decision-making of a human expert. A <b className="text-white">rule-based</b> expert
            system stores that expertise as IF-THEN production rules and reasons over facts to reach conclusions.</p>
          <p>Unlike a black-box model, every conclusion can be explained by pointing at the exact rules and facts that produced it.</p>
        </Concept>
        <Concept icon={Database} title="What is a knowledge base?">
          <p>The knowledge base holds the domain expertise: the {kb.categories.reduce((n, c) => n + c.questions, 0)} assessment questions,
            how each answer maps to a fact, the weight of each behaviour, and the <b className="text-white">{kb.total_rules} cybersecurity rules</b> listed below.</p>
          <p>It is kept separate from the inference engine, so experts can add or change rules without changing the reasoning code.</p>
        </Concept>
        <Concept icon={Cpu} title="What is an inference engine?">
          <p>The inference engine is the reasoning component. It takes facts from working memory, matches them against rule
            conditions, resolves conflicts when several rules match (most severe first), and fires rules to produce conclusions.</p>
          <p>It also records which facts matched each rule — the explanation facility shown on your results page.</p>
        </Concept>
        <Concept icon={GitBranch} title="How forward chaining works">
          <ol className="list-decimal space-y-1 pl-5">
            <li>Your answers are converted into facts, e.g. <code className="text-cyan-300">password_reuse = yes</code>.</li>
            <li>Every rule whose IF part is satisfied is placed on the agenda and fired.</li>
            <li>Fired rules may <b className="text-white">assert new facts</b>, e.g. <code className="text-cyan-300">credential_weakness = TRUE</code>.</li>
            <li>The engine starts a new cycle — new facts can trigger further rules (e.g. Credential Stuffing Risk).</li>
            <li>It stops when a cycle fires nothing new (a fixed point).</li>
          </ol>
          <p>This data-driven reasoning, from facts toward conclusions, is called forward chaining.</p>
        </Concept>
      </div>

      {/* Scoring */}
      <Card>
        <CardTitle icon={Calculator} title="How risk scores are calculated" subtitle="A deterministic, documented formula — the same answers always produce the same score" />
        <div className="grid gap-6 lg:grid-cols-2">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-300">
            <li><b className="text-white">Answer exposure e(q)</b> — risky behaviour: Yes 1.0, Sometimes 0.6, Not Sure 0.5, No 0. Protective behaviour (2FA, password manager…): No 1.0, Not Sure 0.7, Sometimes 0.5, Yes 0.</li>
            <li><b className="text-white">Behavioural exposure</b> per category = weighted average of e(q) × 100, using question weights 1–5.</li>
            <li><b className="text-white">Rule pressure</b> = 100 × (1 − e<sup>−points/{s.overall_saturation}</sup>), where each fired rule adds severity points (Low {kb.severity_points.Low}, Medium {kb.severity_points.Medium}, High {kb.severity_points.High}, Critical {kb.severity_points.Critical}).</li>
            <li><b className="text-white">Overall score</b> = {s.behaviour_weight * 100}% behavioural exposure (category-weighted) + {s.rule_weight * 100}% rule pressure.</li>
            <li><b className="text-white">Critical override</b> — if any Critical rule fires, the score is at least {s.critical_floor}.</li>
            <li>Category scores use the same blend with a saturation constant of {s.category_saturation}.</li>
          </ol>
          <div>
            <p className="label">Category weights</p>
            <div className="space-y-2">
              {kb.categories.map((c) => (
                <div key={c.key}>
                  <div className="mb-1 flex justify-between text-xs text-slate-400"><span>{c.name}</span><span>{Math.round(c.weight * 100)}%</span></div>
                  <div className="h-1.5 rounded-full bg-white/5"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{ width: `${c.weight * 400}%` }} /></div>
                </div>
              ))}
            </div>
            <p className="label mt-5">Risk levels</p>
            <div className="grid grid-cols-5 gap-1 text-center text-[11px]">
              {s.levels.map((l, i) => (
                <div key={l.label} className="rounded-lg py-2" style={{ background: ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'][i] + '22' }}>
                  <p className="font-semibold text-white">{i === 0 ? 0 : s.levels[i - 1].max + 1}–{l.max}</p>
                  <p className="text-slate-300">{l.label.replace(' Risk', '')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Rules */}
      <Card>
        <CardTitle icon={BookOpen} title={`Production Rules (${kb.total_rules})`} subtitle="Every IF-THEN rule in the knowledge base. Chained rules use facts derived by other rules." />
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search rules…" className="input pl-9" />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="input pl-9 sm:w-56">
              <option value="all">All categories</option>
              {kb.categories.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {rules.map((r) => (
            <div key={r.id} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-slate-500">{r.id}</span>
                <span className="text-sm font-semibold text-white">{r.name}</span>
                <SeverityBadge severity={r.severity} />
                {r.chained && <span className="chip bg-violet-500/15 text-violet-300">Chained</span>}
              </div>
              <div className="mt-3 space-y-0.5 rounded-lg bg-ink-950/60 p-3 font-mono text-xs leading-relaxed">
                {r.if.map((c, i) => <p key={c}><span className="text-cyan-300">{i === 0 ? 'IF  ' : 'AND '}</span><span className="text-slate-300">{c}</span></p>)}
                {r.then.map((t, i) => <p key={t}><span className="text-violet-300">{i === 0 ? 'THEN ' : 'AND  '}</span><span className="text-slate-300">{t}</span></p>)}
              </div>
              <p className="mt-2 text-xs text-slate-400">{r.explanation}</p>
            </div>
          ))}
          {!rules.length && <p className="text-sm text-slate-400">No rules match your search.</p>}
        </div>
      </Card>
    </div>
  );
}
