import {
  Activity, AlertOctagon, ArrowDownRight, ArrowUpRight, BarChart3, Brain, ChevronDown,
  Cpu, Download, KeyRound, Lightbulb, Loader2, Minus, PieChart as PieIcon, Radar as RadarIcon,
  Share2, ShieldAlert, Database, Lock,
} from 'lucide-react';
import { useState } from 'react';
import { CategoryPointsPie, CategoryRadar, RiskDistributionBar, SeverityPie } from '../charts/Charts';
import { api } from '../services/api';
import { ANSWER_LABEL, CATEGORY_META, SEVERITY, formatDate, levelColor } from '../services/risk';
import RiskGauge from './RiskGauge';
import { Card, CardTitle, SeverityBadge } from './ui';

const CATEGORY_ICON = { social: Share2, password: KeyRound, privacy: Lock, activity: Activity, exposure: Database };

function Delta({ value, suffix = '' }) {
  if (value === null || value === undefined) return null;
  if (value === 0) return <span className="chip bg-white/5 text-slate-300"><Minus className="h-3 w-3" />No change</span>;
  const better = value < 0; // lower risk is better
  return (
    <span className={`chip ${better ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
      {better ? <ArrowDownRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
      {Math.abs(value)}{suffix} {better ? 'improved' : 'worse'}
    </span>
  );
}

export function DownloadReportButton({ id, className = 'btn-primary' }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    setBusy(true); setErr('');
    try { await api.downloadReport(id); } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  return (
    <div className="flex flex-col items-start gap-2">
      <button onClick={go} disabled={busy} className={className}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        Download PDF Report
      </button>
      {err && <span className="text-xs text-red-300">{err}</span>}
    </div>
  );
}

function CategoryCard({ c, delta }) {
  const Icon = CATEGORY_ICON[c.key];
  const color = levelColor(c.score);
  return (
    <Card className="glass-hover !p-4">
      <div className="flex items-center justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: `${CATEGORY_META[c.key].color}22` }}>
          <Icon className="h-4 w-4" style={{ color: CATEGORY_META[c.key].color }} />
        </span>
        <span className="font-display text-2xl font-semibold" style={{ color }}>{c.score}</span>
      </div>
      <p className="mt-3 text-sm font-medium text-white">{c.name}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${c.score}%`, background: color }} />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-400">
        <span>{c.level} · {c.rules_fired} rule{c.rules_fired === 1 ? '' : 's'}</span>
        {delta !== undefined && delta !== 0 && (
          <span className={delta < 0 ? 'text-emerald-300' : 'text-red-300'}>{delta > 0 ? '+' : ''}{delta}</span>
        )}
      </div>
    </Card>
  );
}

function RuleItem({ rule }) {
  const [open, setOpen] = useState(false);
  const sev = SEVERITY[rule.severity];
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] transition hover:border-white/10" style={{ borderLeft: `3px solid ${sev.color}` }}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-start gap-3 px-4 py-3 text-left">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-slate-500">{rule.rule_id}</span>
            <span className="text-sm font-semibold text-white">{rule.name}</span>
            <SeverityBadge severity={rule.severity} />
            {rule.cycle > 1 && <span className="chip bg-violet-500/15 text-violet-300">Chained · cycle {rule.cycle}</span>}
          </div>
          <p className="mt-1 text-sm text-slate-400">{rule.explanation}</p>
        </div>
        <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-slate-500 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-white/5 px-4 py-3 font-mono text-xs leading-relaxed text-slate-300">
          <p><span className="text-cyan-300">IF</span> {rule.matched_conditions.join(' AND ')}</p>
          <p><span className="text-violet-300">THEN</span> risk_category = {rule.severity} AND risk_type = {rule.name}</p>
        </div>
      )}
    </div>
  );
}

export default function ResultView({ data }) {
  const [showAnswers, setShowAnswers] = useState(false);
  const cmp = data.comparison;
  const catDelta = Object.fromEntries((cmp?.categories || []).map((c) => [c.key, c.delta]));
  const sc = data.severity_counts;

  return (
    <div className="space-y-6">
      {/* Score overview */}
      <div className="grid gap-6 lg:grid-cols-5 [&>*]:min-w-0">
        <Card className="lg:col-span-2 animate-fade-up">
          <CardTitle icon={ShieldAlert} title="Digital Footprint Risk Score" subtitle={`Assessed ${formatDate(data.created_at)}`} />
          <RiskGauge score={data.score} level={data.level} />
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {cmp && <Delta value={cmp.delta} suffix=" pts" />}
            {data.breakdown.critical_override && (
              <span className="chip bg-red-500/15 text-red-300"><AlertOctagon className="h-3 w-3" />Critical override</span>
            )}
          </div>
          {cmp && <p className="mt-2 text-center text-xs text-slate-500">Previous assessment: {cmp.previous_score}/100 on {formatDate(cmp.previous_date, false)}</p>}
        </Card>

        <Card className="lg:col-span-3 animate-fade-up">
          <CardTitle icon={Cpu} title="Inference Summary" subtitle="How the expert system reached this result" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {['Critical', 'High', 'Medium', 'Low'].map((s) => (
              <div key={s} className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-center">
                <p className="font-display text-2xl font-semibold" style={{ color: SEVERITY[s].color }}>{sc[s]}</p>
                <p className="text-xs text-slate-400">{s}</p>
              </div>
            ))}
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-white/[0.03] p-3">
              <dt className="text-xs text-slate-400">Behavioural exposure (60%)</dt>
              <dd className="font-semibold text-white">{data.breakdown.behavioural_exposure} / 100</dd>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <dt className="text-xs text-slate-400">Rule pressure (40%)</dt>
              <dd className="font-semibold text-white">{data.breakdown.rule_pressure} / 100 <span className="text-xs text-slate-500">({data.breakdown.total_rule_points} pts)</span></dd>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <dt className="text-xs text-slate-400">Rules fired / inference cycles</dt>
              <dd className="font-semibold text-white">{data.triggered_rules.length} rules · {data.cycles} cycle{data.cycles === 1 ? '' : 's'}</dd>
            </div>
            <div className="rounded-xl bg-white/[0.03] p-3">
              <dt className="text-xs text-slate-400">Derived facts (forward chaining)</dt>
              <dd className="text-xs font-medium text-cyan-200">{data.derived_facts.length ? data.derived_facts.join(', ') : 'None'}</dd>
            </div>
          </dl>
          <div className="mt-5"><DownloadReportButton id={data.id} /></div>
        </Card>
      </div>

      {/* Category cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {data.categories.map((c) => <CategoryCard key={c.key} c={c} delta={cmp ? catDelta[c.key] : undefined} />)}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <CardTitle icon={RadarIcon} title="Category-wise Risk" subtitle={cmp ? 'Current vs previous assessment' : 'Risk score per assessment category'} />
          <CategoryRadar categories={data.categories} previous={cmp?.categories} />
        </Card>
        <Card>
          <CardTitle icon={BarChart3} title="Risk Distribution" subtitle="Final score (coloured) vs raw behavioural exposure (grey)" />
          <RiskDistributionBar categories={data.categories} />
        </Card>
        <Card>
          <CardTitle icon={PieIcon} title="Risk Categories by Severity" subtitle="Triggered rules grouped by severity" />
          <SeverityPie counts={sc} />
        </Card>
        <Card>
          <CardTitle icon={PieIcon} title="Where Your Risk Comes From" subtitle="Share of rule severity points per category" />
          <CategoryPointsPie categories={data.categories} />
        </Card>
      </div>

      {/* Vulnerabilities and recommendations */}
      <div className="grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <CardTitle icon={Brain} title="Identified Vulnerabilities" subtitle="Rules fired by the inference engine — click a rule to see its IF-THEN logic" />
          <div className="space-y-3">
            {data.triggered_rules.length === 0 && <p className="text-sm text-emerald-300">No vulnerabilities detected. Great job!</p>}
            {data.triggered_rules.map((r) => <RuleItem key={r.rule_id} rule={r} />)}
          </div>
        </Card>
        <Card>
          <CardTitle icon={Lightbulb} title="Personalized Recommendations" subtitle="Generated from the rules that fired, most urgent first" />
          <ol className="space-y-3">
            {data.recommendations.map((rec) => (
              <li key={rec.key} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 text-xs font-bold text-white">{rec.rank}</span>
                  <span className="text-sm font-semibold text-white">{rec.title}</span>
                  <SeverityBadge severity={rec.priority} />
                </div>
                <p className="mt-2 text-sm text-slate-300">{rec.text}</p>
                <ul className="mt-2 space-y-1 text-xs text-slate-400">
                  {rec.steps.map((s) => <li key={s} className="flex gap-2"><span className="text-cyan-400">›</span>{s}</li>)}
                </ul>
                {rec.triggered_by.length > 0 && (
                  <p className="mt-2 text-[11px] text-slate-500">Triggered by: {rec.triggered_by.join(', ')}</p>
                )}
              </li>
            ))}
          </ol>
        </Card>
      </div>

      {/* Answers */}
      <Card>
        <button onClick={() => setShowAnswers(!showAnswers)} className="flex w-full items-center justify-between text-left">
          <span className="font-display font-semibold text-white">Your answers ({data.answers.length})</span>
          <ChevronDown className={`h-4 w-4 text-slate-400 transition ${showAnswers ? 'rotate-180' : ''}`} />
        </button>
        {showAnswers && (
          <div className="mt-4 grid gap-2 md:grid-cols-2">
            {data.answers.map((a) => (
              <div key={a.question_id} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-sm">
                <span className="text-slate-300">{a.question}</span>
                <span className="shrink-0 font-medium text-cyan-300">{ANSWER_LABEL[a.answer]}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
