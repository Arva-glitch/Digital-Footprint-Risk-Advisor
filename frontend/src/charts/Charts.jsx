import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts';
import { CATEGORY_META, SEVERITY, formatDate, levelColor } from '../services/risk';

const tooltipStyle = {
  contentStyle: {
    background: 'rgba(10,15,44,.95)', border: '1px solid rgba(255,255,255,.12)',
    borderRadius: 12, color: '#e2e8f0', fontSize: 12,
  },
  itemStyle: { color: '#e2e8f0' },
  labelStyle: { color: '#94a3b8' },
  cursor: { fill: 'rgba(139,92,246,.08)' },
};
const axisTick = { fill: '#94a3b8', fontSize: 12 };

// Radar chart: category-wise risk scores
export function CategoryRadar({ categories, previous }) {
  const data = categories.map((c) => ({
    category: c.short, score: c.score,
    ...(previous ? { previous: previous.find((p) => p.key === c.key)?.previous ?? 0 } : {}),
  }));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data} outerRadius="78%">
        <PolarGrid stroke="rgba(255,255,255,.1)" />
        <PolarAngleAxis dataKey="category" tick={axisTick} />
        <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} />
        {previous && (
          <Radar name="Previous" dataKey="previous" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.08} strokeDasharray="4 4" />
        )}
        <Radar name="Current" dataKey="score" stroke="#22d3ee" fill="url(#radarFill)" fillOpacity={0.55} strokeWidth={2} />
        <defs>
          <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.7} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.6} />
          </linearGradient>
        </defs>
        <Tooltip {...tooltipStyle} />
        {previous && <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />}
      </RadarChart>
    </ResponsiveContainer>
  );
}

// Bar chart: risk distribution across categories (score + rule severity points)
export function RiskDistributionBar({ categories }) {
  const data = categories.map((c) => ({
    name: c.short, score: c.score, behaviour: Math.round(c.behaviour_exposure), rules: c.rules_fired, key: c.key,
  }));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
        <XAxis dataKey="name" tick={axisTick} interval={0} tickLine={false} axisLine={false}
          tickFormatter={(v) => (v.length > 10 ? v.split(' ')[0] : v)} />
        <YAxis domain={[0, 100]} tick={axisTick} tickLine={false} axisLine={false} />
        <Tooltip {...tooltipStyle} formatter={(v, n) => [v, n === 'score' ? 'Risk score' : 'Behavioural exposure']} />
        <Bar dataKey="behaviour" radius={[6, 6, 0, 0]} fill="rgba(148,163,184,.25)" />
        <Bar dataKey="score" radius={[6, 6, 0, 0]}>
          {data.map((d) => <Cell key={d.key} fill={levelColor(d.score)} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// Pie chart: triggered rules by severity category
export function SeverityPie({ counts }) {
  const data = ['Critical', 'High', 'Medium', 'Low']
    .map((s) => ({ name: s, value: counts[s] || 0 }))
    .filter((d) => d.value > 0);
  if (!data.length) {
    return <div className="grid h-[300px] place-items-center text-sm text-emerald-300">No risk rules triggered 🎉</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={100} paddingAngle={3} stroke="none">
          {data.map((d) => <Cell key={d.name} fill={SEVERITY[d.name].color} />)}
        </Pie>
        <Tooltip {...tooltipStyle} formatter={(v, n) => [`${v} rule${v > 1 ? 's' : ''}`, n]} />
        <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// Pie chart: share of rule severity points per assessment category
export function CategoryPointsPie({ categories }) {
  const data = categories.filter((c) => c.rule_points > 0).map((c) => ({ name: c.short, value: c.rule_points, key: c.key }));
  if (!data.length) return <div className="grid h-[260px] place-items-center text-sm text-slate-400">No rule points</div>;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" outerRadius={90} stroke="none">
          {data.map((d) => <Cell key={d.key} fill={CATEGORY_META[d.key].color} />)}
        </Pie>
        <Tooltip {...tooltipStyle} formatter={(v, n) => [`${v} severity points`, n]} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// Line chart: score trend over time
export function TrendLine({ items, height = 260 }) {
  const data = items.map((a) => ({ date: `#${a.id} · ${formatDate(a.created_at, false)}`, score: a.score, id: a.id }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 14, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
        <XAxis dataKey="date" tick={axisTick} tickLine={false} axisLine={false} />
        <YAxis domain={[0, 100]} tick={axisTick} tickLine={false} axisLine={false} />
        <Tooltip {...tooltipStyle} formatter={(v) => [v, 'Risk score']} />
        <Line type="monotone" dataKey="score" stroke="url(#lineGrad)" strokeWidth={3}
          dot={{ r: 4, fill: '#0a0f2c', stroke: '#22d3ee', strokeWidth: 2 }} activeDot={{ r: 6 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
