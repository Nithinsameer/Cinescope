import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Clapperboard } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const hash = window.location.hash;
    const params = new URLSearchParams(hash.substring(1));
    const sessionId = params.get('session_id');

    if (!sessionId) {
      navigate('/', { replace: true });
      return;
    }

    fetch(`${API}/auth/session?session_id=${sessionId}`, { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error('Session exchange failed');
        return res.json();
      })
      .then(userData => {
        setUser(userData);
        navigate('/dashboard', { replace: true, state: { user: userData } });
      })
      .catch(err => {
        console.error('Auth callback error:', err);
        navigate('/', { replace: true });
      });
  }, [navigate, setUser]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <Clapperboard className="h-10 w-10 text-primary animate-pulse" />
      <p className="text-muted-foreground font-body text-sm">Signing you in...</p>
    </div>
  );
}
