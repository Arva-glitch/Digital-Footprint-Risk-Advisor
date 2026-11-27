import { ArrowDownRight, ArrowUpRight, ClipboardCheck, Eye, GitCompare, LineChart as LineIcon, Minus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendLine } from '../charts/Charts';
import { DownloadReportButton } from '../components/ResultView';
import { Card, CardTitle, ErrorBox, PageHeader, Spinner } from '../components/ui';
import { api } from '../services/api';
import { formatDate, levelColor } from '../services/risk';

const CAT_LABELS = { social: 'Social', password: 'Password', privacy: 'Privacy', activity: 'Activity', exposure: 'Exposure' };

function DeltaCell({ delta }) {
  if (delta === null || delta === undefined) return <span className="text-xs text-slate-500">First</span>;
  if (delta === 0) return <span className="inline-flex items-center gap-1 text-xs text-slate-400"><Minus className="h-3 w-3" />0</span>;
  const better = delta < 0;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold ${better ? 'text-emerald-300' : 'text-red-300'}`}>
      {better ? <ArrowDownRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
      {Math.abs(delta)} {better ? 'improved' : 'worse'}
    </span>
  );
}

export default function History() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [a, setA] = useState('');
  const [b, setB] = useState('');

  useEffect(() => {
    api.history().then((d) => {
      setItems(d.assessments);
      if (d.assessments.length >= 2) { setA(String(d.assessments[0].id)); setB(String(d.assessments[1].id)); }
    }).catch((e) => setError(e.message));
  }, []);

  const compare = useMemo(() => {
    if (!items) return null;
    const x = items.find((i) => String(i.id) === a);
    const y = items.find((i) => String(i.id) === b);
    return x && y ? { x, y } : null;
  }, [items, a, b]);

  if (error) return <ErrorBox message={error} />;
  if (!items) return <Spinner label="Loading history…" />;

  if (!items.length) {
    return (
      <div>
        <PageHeader title="Assessment History" />
        <Card className="py-12 text-center">
          <p className="text-slate-400">You haven't completed any assessments yet.</p>
          <Link to="/assessment" className="btn-primary mt-5"><ClipboardCheck className="h-4 w-4" />Start Risk Assessment</Link>
        </Card>
      </div>
    );
  }

  const overall = items.length > 1 ? items[0].score - items[items.length - 1].score : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assessment History"
        subtitle={overall === null ? 'Your completed assessments.'
          : overall < 0 ? `Your risk has dropped ${Math.abs(overall)} points since your first assessment. Keep going!`
          : overall > 0 ? `Your risk has risen ${overall} points since your first assessment.` : 'Your risk score is unchanged since your first assessment.'}
        action={<Link to="/assessment" className="btn-primary"><ClipboardCheck className="h-4 w-4" />New Assessment</Link>}
      />

      {items.length > 1 && (
        <Card>
          <CardTitle icon={LineIcon} title="Score Over Time" />
          <TrendLine items={[...items].reverse()} />
        </Card>
      )}

      <Card className="!p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">#</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Level</th><th className="px-5 py-3">Rules</th><th className="px-5 py-3">Change</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((it) => (
                <tr key={it.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-5 py-3 font-mono text-slate-500">{it.id}</td>
                  <td className="px-5 py-3 text-slate-300">{formatDate(it.created_at)}</td>
                  <td className="px-5 py-3"><span className="font-display text-lg font-semibold" style={{ color: levelColor(it.score) }}>{it.score}</span></td>
                  <td className="px-5 py-3 text-slate-300">{it.level}</td>
                  <td className="px-5 py-3 text-slate-400">{it.rules_fired}</td>
                  <td className="px-5 py-3"><DeltaCell delta={it.delta} /></td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/results/${it.id}`} className="btn-ghost !px-3 !py-1.5 text-xs"><Eye className="h-3.5 w-3.5" />View</Link>
                      <DownloadReportButton id={it.id} className="btn-ghost !px-3 !py-1.5 text-xs" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {items.length > 1 && (
        <Card>
          <CardTitle icon={GitCompare} title="Compare Assessments" subtitle="Pick any two assessments to compare category by category" />
          <div className="grid gap-3 sm:grid-cols-2">
            {[[a, setA, 'Current'], [b, setB, 'Compared with']].map(([val, set, label]) => (
              <div key={label}>
                <label className="label">{label}</label>
                <select value={val} onChange={(e) => set(e.target.value)} className="input">
                  {items.map((it) => <option key={it.id} value={it.id}>#{it.id} · {formatDate(it.created_at)} · {it.score}</option>)}
                </select>
              </div>
            ))}
          </div>
          {compare && (
            <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[['overall', 'Overall', compare.x.score, compare.y.score],
                ...Object.keys(CAT_LABELS).map((k) => [k, CAT_LABELS[k], compare.x.categories[k], compare.y.categories[k]])]
                .map(([k, label, cur, prev]) => (
                  <div key={k} className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <p className="text-xs text-slate-400">{label}</p>
                    <p className="mt-1 font-display text-xl font-semibold text-white">
                      {prev} <span className="text-slate-500">→</span> <span style={{ color: levelColor(cur) }}>{cur}</span>
                    </p>
                    <DeltaCell delta={cur - prev} />
                  </div>
                ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
