import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Container, Form, Spinner } from 'react-bootstrap';
import axiosClient, { extractErrorMessage } from '../shared/api/axiosClient';
import { useAuth } from './AuthContext';

type ChangePasswordResponse = {
  token: string;
  email?: string;
  firstName?: string;
  lastName?: string;
};

export default function ChangePasswordPage() {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmation) {
      setError('La confirmación no coincide con la nueva contraseña.');
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await axiosClient.post<ChangePasswordResponse>('/api/Auth/change-password', {
        currentPassword,
        newPassword,
      });
      login({
        token: data.token,
        email: data.email ?? user?.email,
        firstName: data.firstName ?? user?.firstName,
        lastName: data.lastName ?? user?.lastName,
      });
      navigate('/dashboard', { replace: true });
    } catch (requestError: unknown) {
      setError(extractErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
      <Container className="d-flex justify-content-center">
        <Card className="w-100 shadow-sm" style={{ maxWidth: '440px' }}>
          <Card.Body className="p-4">
            <h1 className="h4 text-center mb-2">Actualiza tu contraseña</h1>
            <p className="text-center text-muted mb-4">
              Por seguridad, debes cambiar la contraseña temporal antes de continuar.
            </p>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={submit}>
              <Form.Group className="mb-3">
                <Form.Label>Contraseña actual</Form.Label>
                <Form.Control
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Nueva contraseña</Form.Label>
                <Form.Control
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-4">
                <Form.Label>Confirmar nueva contraseña</Form.Label>
                <Form.Control
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  required
                />
              </Form.Group>
              <Button type="submit" className="w-100" disabled={isLoading}>
                {isLoading ? <><Spinner as="span" animation="border" size="sm" className="me-2" />Guardando...</> : 'Guardar contraseña'}
              </Button>
            </Form>
            <button type="button" className="btn btn-link w-100 mt-2" onClick={logout}>
              Cerrar sesión
            </button>
          </Card.Body>
        </Card>
      </Container>
    </main>
  );
}
