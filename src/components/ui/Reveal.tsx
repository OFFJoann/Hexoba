import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  /** Desplazamiento vertical inicial en px. */
  y?: number;
  className?: string;
  /** 'up' aparece desde abajo, 'left' desde la izquierda, 'scale' se acerca. */
  direction?: 'up' | 'left' | 'scale';
  as?: 'div' | 'section' | 'li' | 'article';
}

/**
 * Envoltorio de entrada discreto al entrar en pantalla (whileInView).
 * Respeta `prefers-reduced-motion`: si el usuario lo pide, no anima.
 */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  direction = 'up',
  as = 'div',
}: RevealProps) {
  const reducedMotion = useReducedMotion();
  const MotionTag = motion[as];

  if (reducedMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const initial =
    direction === 'left'
      ? { opacity: 0, x: -y }
      : direction === 'scale'
        ? { opacity: 0, scale: 0.96 }
        : { opacity: 0, y };

  return (
    <MotionTag
      className={className}
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  );
}

export default Reveal;
