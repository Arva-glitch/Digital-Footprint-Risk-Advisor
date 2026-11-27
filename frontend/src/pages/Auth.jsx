import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBox, Logo } from '../components/ui';
import { useAuth } from '../services/AuthContext';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/;

function validate(mode, f) {
  const e = {};
  if (mode === 'register' && (f.name.trim().length < 2 || f.name.trim().length > 100)) e.name = 'Name must be 2-100 characters.';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address.';
  if (mode === 'register') {
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password))
      e.password = 'At least 8 characters with a letter and a number.';
    if (f.password !== f.confirm) e.confirm = 'Passwords do not match.';
  } else if (!f.password) e.password = 'Password is required.';
  return e;
}

function AuthForm({ mode }) {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const isReg = mode === 'register';

  if (user) return <Navigate to={from} replace />;

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(mode, f);
    setErrors(v);
    setServerError('');
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      if (isReg) await register(f.name.trim(), f.email.trim(), f.password);
      else await login(f.email.trim(), f.password);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message);
      setErrors(err.fields || {});
    } finally {
      setBusy(false);
    }
  };

  const field = (k, label, type = 'text', extra = {}) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <div className="relative">
        <input id={k} type={type} value={f[k]} onChange={set(k)} className={`input ${errors[k] ? 'border-red-400/60' : ''}`} {...extra} />
        {k === 'password' && (
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300" aria-label="Toggle password visibility">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {errors[k] && <p className="mt-1 text-xs text-red-300">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="glass p-7 sm:p-8">
          <h1 className="text-2xl font-semibold">{isReg ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mt-1 text-sm text-slate-400">
            {isReg ? 'Start tracking and reducing your digital footprint risk.' : 'Log in to continue to your risk dashboard.'}
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <ErrorBox message={serverError} />
            {isReg && field('name', 'Full name', 'text', { autoComplete: 'name', placeholder: 'Your name' })}
            {field('email', 'Email', 'email', { autoComplete: 'email', placeholder: 'you@example.com' })}
            {field('password', 'Password', show ? 'text' : 'password', { autoComplete: isReg ? 'new-password' : 'current-password', placeholder: '••••••••' })}
            {isReg && field('confirm', 'Confirm password', show ? 'text' : 'password', { autoComplete: 'new-password', placeholder: '••••••••' })}
            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {isReg ? 'Create account' : 'Log in'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            {isReg ? 'Already have an account? ' : "Don't have an account? "}
            <Link to={isReg ? '/login' : '/register'} state={location.state} className="font-semibold text-cyan-300 hover:text-cyan-200">
              {isReg ? 'Log in' : 'Register'}
            </Link>
          </p>
        </div>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5" /> Passwords are hashed — never stored in plain text.
        </p>
        <p className="mt-2 text-center text-xs"><Link to="/" className="text-slate-500 hover:text-slate-300">← Back to home</Link></p>
      </div>
    </div>
  );
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
