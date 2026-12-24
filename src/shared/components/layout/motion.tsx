'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { HTMLMotionProps } from 'motion/react';
import type { ReactNode } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  className,
  delay = 0,
  ...props
}: HTMLMotionProps<'div'> & { delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: reduce ? 0 : 0.65,
        delay: reduce ? 0 : delay,
        ease,
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: reduce ? 0 : 0.1 } },
      }}
    >
      {children}
    </motion.div>
  );
}

export const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
};

export const cardHover = {
  y: -4,
  transition: { duration: 0.24, ease },
};

export function MotionItem({
  children,
  className,
  as = 'div',
  variants,
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'article';
  variants?: typeof staggerItem;
  hover?: boolean;
}) {
  const reduce = useReducedMotion();
  const Component = as === 'article' ? motion.article : motion.div;
  return (
    <Component
      className={className}
      variants={
        reduce && variants
          ? {
              hidden: { opacity: 1, y: 0 },
              visible: { opacity: 1, y: 0, transition: { duration: 0 } },
            }
          : variants
      }
      whileHover={hover && !reduce ? cardHover : undefined}
    >
      {children}
    </Component>
  );
}
