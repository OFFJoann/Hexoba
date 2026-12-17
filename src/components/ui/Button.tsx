import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './Button.css';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface CommonProps {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  children: ReactNode;
  className?: string;
}

type AnchorProps = CommonProps & { to: string; href?: undefined } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    'href'
  >;
type NativeAnchorProps = CommonProps &
  { href: string; to?: undefined } &
  AnchorHTMLAttributes<HTMLAnchorElement>;
type ButtonProps = CommonProps & { to?: undefined; href?: undefined } & ButtonHTMLAttributes<
    HTMLButtonElement
  >;

export type ButtonLikeProps = AnchorProps | NativeAnchorProps | ButtonProps;

type LooseProps = CommonProps & {
  to?: string;
  href?: string;
} & Record<string, unknown>;

/**
 * Botón unificado con estados hover / active / focus / disabled.
 * - `to`   → renderiza un <Link> interno de React Router.
 * - `href` → renderiza un <a> externo (mailto:, https://...).
 * - resto  → renderiza un <button> nativo.
 */
export function Button(props: ButtonLikeProps) {
  const p = props as unknown as LooseProps;
  const { variant = 'primary', size = 'md', fullWidth = false, className = '', children, to, href, ...rest } = p;

  const cls = ['btn', `btn--${variant}`, `btn--${size}`, fullWidth ? 'btn--block' : '', className]
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link className={cls} to={to} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a className={cls} href={href} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }

  return (
    <button className={cls} type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}

export default Button;
