import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Admin.css';

/** Acceso al panel. Las credenciales se validan en el servidor, nunca en el navegador. */
export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (auth.status === 'authenticated') navigate('/admin', { replace: true });
  }, [auth.status, navigate]);

  if (auth.status === 'authenticated') return <Navigate to="/admin" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const ok = await auth.login(username.trim(), password);
    setBusy(false);
    if (ok) navigate('/admin', { replace: true });
  };

  return (
    <div className="admin-login">
      <form className="admin-login__card" onSubmit={submit}>
        <Link className="admin-login__brand" to="/" aria-label="Volver al sitio">
          <span className="admin-login__brand-mark" aria-hidden="true" />
          <span>Hexoba</span>
        </Link>

        <p className="admin-login__eyebrow">Panel privado</p>
        <h1 className="admin-login__logo">Acceso administrativo</h1>
        <p className="admin-login__subtitle">
          Ingresa con tu usuario y contraseña para gestionar el contenido del sitio.
        </p>

        {auth.error ? <div className="admin-login__error" role="alert">{auth.error}</div> : null}

        <div className="admin__field">
          <label htmlFor="admin-user">Usuario</label>
          <input
            id="admin-user"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>

        <div className="admin__field">
          <label htmlFor="admin-pass">Contraseña</label>
          <input
            id="admin-pass"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <button
          type="submit"
          className="admin__btn admin__btn--primary"
          style={{ width: '100%', marginTop: '0.5rem' }}
          disabled={busy}
        >
          <LockKeyhole size={15} aria-hidden="true" />
          {busy ? 'Ingresando…' : 'Ingresar'}
        </button>

        <div className="admin-login__hint">
          <strong>Primer ingreso:</strong> usuario <code>admin</code> / contraseña{' '}
          <code>Cambiar123!</code>. Cámbiala en <b>Seguridad</b> apenas entres.
        </div>

        <Link className="admin-login__link" to="/">
          ← Volver al sitio
        </Link>
      </form>
    </div>
  );
}

export default LoginPage;
