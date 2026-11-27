import {
  Activity, ArrowLeft, ArrowRight, CheckCircle2, Database, Info, KeyRound, Loader2, Lock, Send, Share2, ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, ErrorBox, PageHeader, Spinner } from '../components/ui';
import { api } from '../services/api';
import { ANSWER_LABEL } from '../services/risk';

const ICONS = { social: Share2, password: KeyRound, privacy: Lock, activity: Activity, exposure: Database };
const DRAFT_KEY = 'dfra-assessment-draft';

const loadDraft = () => {
  try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {}; } catch { return {}; }
};
const saveDraft = (a) => {
  try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(a)); } catch { /* storage unavailable */ }
};

export default function Assessment() {
  const navigate = useNavigate();
  const [schema, setSchema] = useState(null);
  const [answers, setAnswers] = useState(loadDraft);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.questions().then(setSchema).catch((e) => setError(e.message));
  }, []);
  useEffect(() => saveDraft(answers), [answers]);

  const allQuestions = useMemo(() => schema?.categories.flatMap((c) => c.questions) || [], [schema]);
  if (!schema) return error ? <ErrorBox message={error} /> : <Spinner label="Loading assessment…" />;

  const cats = schema.categories;
  const isReview = step === cats.length;
  const cat = cats[step];
  const answered = allQuestions.filter((q) => answers[q.id]).length;
  const progress = Math.round((answered / allQuestions.length) * 100);
  const stepComplete = (i) => cats[i].questions.every((q) => answers[q.id]);

  const choose = (qid, value) => setAnswers((a) => ({ ...a, [qid]: value }));
  const next = () => { if (stepComplete(step)) { setStep(step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
  const back = () => { setStep(Math.max(0, step - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const result = await api.submitAssessment(answers);
      sessionStorage.removeItem(DRAFT_KEY);
      navigate(`/results/${result.id}`, { state: { fresh: true } });
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader title="Digital Footprint Assessment" subtitle="Answer honestly — there are no right or wrong answers, only an accurate picture of your risk." />

      {/* Progress */}
      <Card className="mb-6 !p-4">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="text-slate-300">{answered} of {allQuestions.length} answered</span>
          <span className="font-semibold text-cyan-300">{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/5">
          <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-4 grid grid-cols-6 gap-2">
          {[...cats, { key: 'review', short: 'Review' }].map((c, i) => {
            const Icon = ICONS[c.key] || CheckCircle2;
            const done = i < cats.length ? stepComplete(i) : false;
            const reachable = i === 0 || cats.slice(0, i).every((_, j) => stepComplete(j));
            return (
              <button
                key={c.key} disabled={!reachable} onClick={() => setStep(i)}
                className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[11px] transition disabled:opacity-40 ${
                  i === step ? 'bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-white ring-1 ring-white/15' : 'text-slate-400 hover:bg-white/5'}`}
              >
                <span className={`grid h-7 w-7 place-items-center rounded-full ${done ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5'}`}>
                  {done ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-3.5 w-3.5" />}
                </span>
                <span className="hidden text-center leading-tight sm:block">{c.short}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/5 px-4 py-3 text-xs text-cyan-100">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        Never enter real passwords, OTPs or financial details anywhere in this assessment — we only ask about your habits.
      </div>

      {!isReview ? (
        <Card key={cat.key} className="animate-fade-up">
          <div className="mb-6 flex items-start gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600">
              {(() => { const I = ICONS[cat.key]; return <I className="h-5 w-5 text-white" />; })()}
            </span>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">Step {step + 1} of {cats.length}</p>
              <h2 className="text-xl font-semibold">{cat.name}</h2>
              <p className="text-sm text-slate-400">{cat.description}</p>
            </div>
          </div>
          <div className="space-y-5">
            {cat.questions.map((q, i) => (
              <div key={q.id} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="font-medium text-white"><span className="mr-2 text-cyan-400">{i + 1}.</span>{q.text}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><Info className="h-3 w-3" />{q.hint}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {schema.options.map((o) => {
                    const active = answers[q.id] === o.value;
                    return (
                      <button
                        key={o.value} type="button" onClick={() => choose(q.id, o.value)} aria-pressed={active}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                          active
                            ? 'border-cyan-400/60 bg-gradient-to-r from-cyan-500/25 to-violet-500/25 text-white shadow-lg shadow-cyan-900/30'
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.06]'}`}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-between gap-3">
            <button onClick={back} disabled={step === 0} className="btn-ghost"><ArrowLeft className="h-4 w-4" />Back</button>
            {!stepComplete(step) && <span className="hidden text-xs text-slate-500 sm:block">Answer all questions to continue</span>}
            <button onClick={next} disabled={!stepComplete(step)} className="btn-primary">
              {step === cats.length - 1 ? 'Review answers' : 'Next'}<ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Card>
      ) : (
        <Card className="animate-fade-up">
          <h2 className="text-xl font-semibold">Review your answers</h2>
          <p className="mt-1 text-sm text-slate-400">Check everything, then submit to run the expert system.</p>
          <div className="mt-5 space-y-5">
            {cats.map((c, i) => (
              <div key={c.key}>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-cyan-200">{c.name}</h3>
                  <button onClick={() => setStep(i)} className="text-xs text-violet-300 hover:text-violet-200">Edit</button>
                </div>
                <div className="grid gap-2 md:grid-cols-2">
                  {c.questions.map((q) => (
                    <div key={q.id} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-sm">
                      <span className="text-slate-300">{q.text}</span>
                      <span className="shrink-0 font-medium text-white">{ANSWER_LABEL[answers[q.id]]}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6"><ErrorBox message={error} /></div>
          <div className="mt-4 flex items-center justify-between">
            <button onClick={back} className="btn-ghost"><ArrowLeft className="h-4 w-4" />Back</button>
            <button onClick={submit} disabled={submitting || answered < allQuestions.length} className="btn-primary px-6 py-3">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Submit Assessment
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}
