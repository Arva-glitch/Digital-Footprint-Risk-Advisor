import { AlertTriangle, Loader2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEVERITY } from '../services/risk';

export function Logo({ compact = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 shadow-lg shadow-violet-800/40">
        <ShieldCheck className="h-5 w-5 text-white" />
      </span>
      {!compact && (
        <span className="font-display text-[15px] font-semibold leading-tight text-white">
          Digital Footprint
          <span className="block text-xs font-medium text-cyan-300/80">Risk Advisor</span>
        </span>
      )}
    </Link>
  );
}

export function Card({ className = '', children, ...rest }) {
  return <div className={`glass p-5 sm:p-6 ${className}`} {...rest}>{children}</div>;
}

export function CardTitle({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-violet-500/20 ring-1 ring-white/10">
            <Icon className="h-4.5 w-4.5 text-cyan-300" size={18} />
          </span>
        )}
        <div>
          <h3 className="text-base font-semibold">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function SeverityBadge({ severity }) {
  return <span className={`chip ${SEVERITY[severity]?.cls || ''}`}>{severity}</span>;
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-400">
      <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint, accent = 'from-cyan-500 to-blue-600' }) {
  return (
    <Card className="glass-hover animate-fade-up">
      <div className="flex items-center gap-4">
        <span className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${accent} shadow-lg shadow-black/30`}>
          <Icon className="h-5 w-5 text-white" />
        </span>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
          <p className="font-display text-2xl font-semibold text-white">{value}</p>
          {hint && <p className="truncate text-xs text-slate-500">{hint}</p>}
        </div>
      </div>
    </Card>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
