import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';

interface MediaFile {
  name: string;
  url: string;
  size: number;
  modified: string;
}

/** Galería de archivos subidos desde el panel. Guardado en /public/images/uploads. */
export function MediaEditor() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/media', { credentials: 'same-origin' });
      if (!response.ok) throw new Error('No se pudo cargar la galería');
      const data = (await response.json()) as { files: MediaFile[] };
      setFiles(data.files);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Error al cargar la galería');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
        reader.readAsDataURL(file);
      });
      const response = await fetch('/api/media', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, dataBase64 }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok) throw new Error(data.error || 'No se pudo subir el archivo');
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Error al subir');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (name: string) => {
    if (!window.confirm(`¿Eliminar ${name}?`)) return;
    const response = await fetch(`/api/media/${encodeURIComponent(name)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    if (!response.ok) {
      setError('No se pudo eliminar el archivo');
      return;
    }
    await load();
  };

  const copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    window.setTimeout(() => setCopied(''), 1800);
  };

  return (
    <>
      {error ? <div className="admin__alert admin__alert--error">{error}</div> : null}

      <div className="admin__card">
        <div className="admin__card-head">
          <div>
            <h2>Subir nueva imagen</h2>
            <span className="admin__help">PNG, JPG, WEBP, SVG, GIF o AVIF · máximo 8 MB</span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif"
            onChange={upload}
            disabled={busy}
          />
        </div>
        {busy ? <span className="admin__help">Subiendo…</span> : null}
      </div>

      <div className="admin__card">
        <div className="admin__card-head">
          <h2>Biblioteca ({files.length})</h2>
        </div>
        {files.length === 0 ? (
          <p className="admin__help">Aún no hay imágenes subidas.</p>
        ) : (
          <div className="admin__media-grid">
            {files.map((file) => (
              <div className="admin__media-item" key={file.name}>
                <img src={file.url} alt={file.name} />
                <div>
                  <p title={file.name}>{file.name}</p>
                  <div className="admin__media-actions">
                    <button type="button" className="admin__btn admin__btn--small" onClick={() => copy(file.url)}>
                      {copied === file.url ? 'Copiado' : 'Copiar URL'}
                    </button>
                    <button type="button" className="admin__btn admin__btn--small admin__btn--danger" onClick={() => remove(file.name)}>
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default MediaEditor;
