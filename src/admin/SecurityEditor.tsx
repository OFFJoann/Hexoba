import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { Field } from './fields';

/** Cambio de credenciales del panel. La contraseña se guarda como hash scrypt. */
export function SecurityEditor() {
  const auth = useAuth();
  const [current, setCurrent] = useState('');
  const [username, setUsername] = useState(auth.username ?? '');

  useEffect(() => {
    if (auth.username) setUsername(auth.username);
  }, [auth.username]);
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const nextUsername = username.trim();
    if (!nextUsername) {
      setError('El usuario no puede estar vacío.');
      return;
    }
    if (next !== confirm) {
      setError('La confirmación no coincide.');
      return;
    }
    if (next.length < 8) {
      setError('Usa al menos 8 caracteres.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/auth/password', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current, next, username: nextUsername }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || 'No se pudo actualizar la seguridad');
      setMessage('Credenciales actualizadas. Úsalas la próxima vez que ingreses.');
      setCurrent('');
      setNext('');
      setConfirm('');
      await auth.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Error al actualizar las credenciales');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin__card">
        <h2>Usuario administrador</h2>
        <div className="admin__stats">
          <div className="admin__stat">
            <span>Usuario actual</span>
            <strong style={{ fontSize: '1.1rem' }}>{auth.username ?? '—'}</strong>
          </div>
          <div className="admin__stat">
            <span>Estado de la contraseña</span>
            <strong style={{ fontSize: '1.1rem' }}>
              {auth.defaultPassword ? 'Inicial (.env)' : 'Personalizada'}
            </strong>
          </div>
        </div>
        {auth.defaultPassword ? (
          <div className="admin__alert admin__alert--warn" style={{ marginTop: '1rem', marginBottom: 0 }}>
            Estás usando la contraseña inicial configurada en el servidor. Cámbiala antes de publicar el sitio.
          </div>
        ) : null}
      </div>

      <div className="admin__card">
        <h2>Cambiar usuario y contraseña</h2>
        {error ? <div className="admin__alert admin__alert--error">{error}</div> : null}
        {message ? <div className="admin__alert admin__alert--ok">{message}</div> : null}
        <form onSubmit={submit}>
          <div className="admin__grid">
            <Field label="Usuario" value={username} onChange={setUsername} help="Usuario para iniciar sesión en /admin." />
            <Field label="Contraseña actual" type="password" value={current} onChange={setCurrent} />
            <Field label="Contraseña nueva" type="password" value={next} onChange={setNext} help="Mínimo 8 caracteres." />
            <Field label="Confirmar contraseña nueva" type="password" value={confirm} onChange={setConfirm} />
          </div>
          <button type="submit" className="admin__btn admin__btn--primary" disabled={busy}>
            {busy ? 'Actualizando…' : 'Actualizar credenciales'}
          </button>
        </form>
      </div>

      <div className="admin__card">
        <h2>Buenas prácticas</h2>
        <ul className="admin__help" style={{ lineHeight: 1.8, margin: 0 }}>
          <li>Usa una contraseña larga y única para este panel.</li>
          <li>Define <code>SESSION_SECRET</code> en el archivo <code>.env</code> del servidor.</li>
          <li>El usuario y contraseña iniciales se configuran en <code>.env</code> (<code>ADMIN_USERNAME</code> / <code>ADMIN_PASSWORD</code>) y se usan solo en el primer arranque.</li>
          <li>Sirve el sitio por HTTPS en producción (activarás la cookie <code>Secure</code>).</li>
          <li>Haz copias de <code>data/content.json</code> y <code>data/auth.json</code>.</li>
        </ul>
      </div>
    </>
  );
}

export default SecurityEditor;
