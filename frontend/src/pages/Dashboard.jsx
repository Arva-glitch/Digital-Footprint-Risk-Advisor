import { Award, ClipboardCheck, Gauge, LineChart as LineIcon, ShieldCheck, TrendingDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendLine } from '../charts/Charts';
import ResultView from '../components/ResultView';
import { Card, CardTitle, ErrorBox, PageHeader, Spinner, StatCard } from '../components/ui';
import { api } from '../services/api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.dashboard().then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner label="Loading dashboard…" />;

  const first = data.user.name.split(' ')[0];
  const latest = data.latest;

  if (!latest) {
    return (
      <div>
        <PageHeader title={`Welcome, ${first} 👋`} subtitle="Let's find out how exposed your digital identity is." />
        <Card className="mx-auto max-w-2xl py-12 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 shadow-xl shadow-violet-900/40">
            <ShieldCheck className="h-8 w-8 text-white" />
          </span>
          <h2 className="mt-5 text-2xl font-semibold">No assessments yet</h2>
          <p className="mx-auto mt-2 max-w-md text-slate-400">
            Take the 25-question digital footprint assessment. It takes about 5 minutes, and the expert system will produce your
            risk score, vulnerabilities and a personalised action plan.
          </p>
          <Link to="/assessment" className="btn-primary mt-6 px-6 py-3"><ClipboardCheck className="h-4 w-4" />Start Risk Assessment</Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${first}`}
        subtitle="Here is your latest digital footprint risk analysis."
        action={<Link to="/assessment" className="btn-primary"><ClipboardCheck className="h-4 w-4" />New Assessment</Link>}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Gauge} label="Current score" value={`${latest.score}/100`} hint={latest.level} />
        <StatCard icon={ClipboardCheck} label="Assessments" value={data.total_assessments} hint="Completed so far" accent="from-violet-500 to-fuchsia-600" />
        <StatCard icon={TrendingDown} label="Average score" value={data.average_score} hint="Across all assessments" accent="from-blue-500 to-indigo-600" />
        <StatCard icon={Award} label="Best (lowest) score" value={data.best_score} hint="Lower is safer" accent="from-emerald-500 to-teal-600" />
      </div>
      {data.trend.length > 1 && (
        <Card>
          <CardTitle icon={LineIcon} title="Risk Trend" subtitle="Your last assessments — a falling line means improving security" />
          <TrendLine items={data.trend} />
        </Card>
      )}
      <ResultView data={latest} />
    </div>
  );
}
