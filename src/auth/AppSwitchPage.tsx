import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import axiosClient, { extractErrorMessage } from '../shared/api/axiosClient';
import { useAuth } from './AuthContext';

interface SwitchSession {
  token: string;
  firstName: string;
  lastName: string;
  email?: string;
  role: string;
}

export default function AppSwitchPage() {
  const [code] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('code'));
  const [error, setError] = useState<string | null>(null);
  const request = useRef<Promise<SwitchSession> | null>(null);
  const completed = useRef(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    if (!request.current) {
      request.current = code
        ? axiosClient.post<SwitchSession>('/api/Auth/app-switch/redeem', { code, targetModule: 'Payments' })
            .then(({ data }) => data)
        : Promise.reject(new Error('El enlace no contiene un codigo de acceso. Vuelve a abrirlo desde el catalogo.'));
    }
    let active = true;
    request.current.then((session) => {
      if (!active || completed.current) return;
      completed.current = true;
      queryClient.clear();
      login(session);
      navigate(session.role === 'Commissionist' ? '/mi-cartera' : '/dashboard', { replace: true });
    }).catch((err: unknown) => {
      if (active) setError(extractErrorMessage(err));
    });
    return () => { active = false; };
  }, [code, login, navigate, queryClient]);

  return (
    <main className="container py-5 text-center">
      <h1 className="h4">Acceso a Payments</h1>
      {error ? (
        <>
          <p role="alert" className="text-danger">{error}</p>
          <Link to="/login">Ir al inicio de sesión</Link>
        </>
      ) : <p role="status">Validando acceso a tu empresa...</p>}
    </main>
  );
}
