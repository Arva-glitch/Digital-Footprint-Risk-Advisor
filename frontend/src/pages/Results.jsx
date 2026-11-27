import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import ResultView from '../components/ResultView';
import { ErrorBox, PageHeader, Spinner } from '../components/ui';
import { api } from '../services/api';
import { formatDate } from '../services/risk';

export default function Results() {
  const { id } = useParams();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    setError('');
    api.assessment(id).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="space-y-4"><ErrorBox message={error} /><Link to="/history" className="btn-ghost">Back to history</Link></div>;
  if (!data) return <Spinner label="Running analysis…" />;

  return (
    <div>
      <PageHeader
        title={location.state?.fresh ? 'Your Risk Analysis Is Ready' : `Assessment #${data.id}`}
        subtitle={`Risk analysis for ${data.user.name} · ${formatDate(data.created_at)}`}
        action={
          <div className="flex gap-2">
            <Link to="/history" className="btn-ghost"><ArrowLeft className="h-4 w-4" />History</Link>
            <Link to="/assessment" className="btn-ghost"><RefreshCw className="h-4 w-4" />Re-assess</Link>
          </div>
        }
      />
      <ResultView data={data} />
    </div>
  );
}
