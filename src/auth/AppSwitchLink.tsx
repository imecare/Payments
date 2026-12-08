import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axiosClient, { extractErrorMessage } from '../shared/api/axiosClient';

export default function AppSwitchLink() {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apps = useQuery({
    queryKey: ['app-switch-apps'],
    queryFn: async () => (await axiosClient.get<{ module: string }[]>('/api/Auth/app-switch/apps')).data,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  const open = async () => {
    setOpening(true);
    setError(null);
    try {
      const { data } = await axiosClient.post<{ url: string }>('/api/Auth/app-switch', { targetModule: 'Catalogs' });
      window.location.assign(data.url);
    } catch (err) {
      setError(extractErrorMessage(err));
      setOpening(false);
    }
  };

  return (
    <div className="px-3">
      {apps.data?.some((app) => app.module === 'Catalogs') && (
        <button type="button" className="btn btn-outline-light w-100 mb-2" onClick={open} disabled={opening}>
          {opening ? 'Abriendo catálogo...' : 'Ir a mi catálogo ↗'}
        </button>
      )}
      {(apps.isError || error) && (
        <div role="alert" className="small text-warning mb-2">
          {error ?? `No se pudieron consultar tus aplicaciones: ${extractErrorMessage(apps.error)}`}
          {apps.isError && (
            <button type="button" className="btn btn-link text-warning btn-sm" onClick={() => void apps.refetch()}>
              Reintentar
            </button>
          )}
        </div>
      )}
    </div>
  );
}
