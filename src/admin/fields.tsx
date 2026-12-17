import type { ReactNode } from 'react';

interface FieldProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'number' | 'url' | 'password';
  help?: string;
  full?: boolean;
  min?: number;
}

/** Campo de texto/número con etiqueta y ayuda opcional. */
export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  help,
  full,
  min,
}: FieldProps) {
  return (
    <div className={`admin__field ${full ? 'admin__field--full' : ''}`}>
      <label>{label}</label>
      <input
        type={type}
        value={value}
        min={min}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {help ? <span className="admin__help">{help}</span> : null}
    </div>
  );
}

interface AreaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  help?: string;
  rows?: number;
  full?: boolean;
}

export function Area({ label, value, onChange, help, rows, full }: AreaProps) {
  return (
    <div className={`admin__field ${full ? 'admin__field--full' : ''}`}>
      <label>{label}</label>
      <textarea
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
      />
      {help ? <span className="admin__help">{help}</span> : null}
    </div>
  );
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  help?: string;
}

export function Toggle({ label, checked, onChange, help }: ToggleProps) {
  return (
    <div className="admin__field">
      <label className="admin__checkbox">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        {label}
      </label>
      {help ? <span className="admin__help">{help}</span> : null}
    </div>
  );
}

interface SelectProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  help?: string;
}

export function Select({ label, value, options, onChange, help }: SelectProps) {
  return (
    <div className="admin__field">
      <label>{label}</label>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {help ? <span className="admin__help">{help}</span> : null}
    </div>
  );
}

interface ListProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  help?: string;
  placeholder?: string;
}

/** Editor de listas simples (beneficios, etiquetas, párrafos...). */
export function StringList({ label, items, onChange, help, placeholder }: ListProps) {
  return (
    <div className="admin__field admin__field--full">
      <label>{label}</label>
      {items.map((item, index) => (
        <div className="admin__list-row" key={`${index}-${item.slice(0, 10)}`}>
          <input
            type="text"
            value={item}
            placeholder={placeholder}
            onChange={(event) => {
              const next = [...items];
              next[index] = event.target.value;
              onChange(next);
            }}
          />
          <button
            type="button"
            className="admin__btn admin__btn--small admin__btn--danger"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
            aria-label={`Eliminar ${label} ${index + 1}`}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className="admin__btn admin__btn--small"
        onClick={() => onChange([...items, ''])}
      >
        + Añadir
      </button>
      {help ? <span className="admin__help">{help}</span> : null}
    </div>
  );
}

/** Bloque colapsable con encabezado y acciones. */
export function Panel({
  title,
  subtitle,
  actions,
  children,
  defaultOpen = true,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="admin__card" open={defaultOpen}>
      <summary className="admin__card-head" style={{ cursor: 'pointer', listStyle: 'none' }}>
        <div>
          <h3 style={{ margin: 0 }}>{title}</h3>
          {subtitle ? <span className="admin__help">{subtitle}</span> : null}
        </div>
        {actions}
      </summary>
      <div style={{ marginTop: '1.1rem' }}>{children}</div>
    </details>
  );
}
