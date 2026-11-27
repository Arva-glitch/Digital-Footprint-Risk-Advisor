import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Assessment from './pages/Assessment';
import { Login, Register } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import KnowledgeBase from './pages/KnowledgeBase';
import Landing from './pages/Landing';
import Results from './pages/Results';

function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="font-display text-6xl font-bold gradient-text">404</p>
      <p className="mt-2 text-slate-400">This page doesn't exist.</p>
      <Link to="/" className="btn-primary mt-6">Go home</Link>
    </div>
  );
}

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={guard(<Dashboard />)} />
        <Route path="/assessment" element={guard(<Assessment />)} />
        <Route path="/results/:id" element={guard(<Results />)} />
        <Route path="/history" element={guard(<History />)} />
        <Route path="/knowledge-base" element={<KnowledgeBase />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
