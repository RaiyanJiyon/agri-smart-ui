'use client';

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { useEffect, useRef } from 'react';

export function CountUp() {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.7 });
  const reduce = useReducedMotion();
  const value = useMotionValue(0);
  const spring = useSpring(value, {
    stiffness: 55,
    damping: 18,
    duration: reduce ? 0 : 1.4,
  });
  const display = useTransform(
    spring,
    (latest) => `${Math.round(latest).toLocaleString()}k+`
  );

  useEffect(() => {
    if (inView) value.set(50);
  }, [inView, reduce, value]);

  return (
    <motion.span
      ref={ref}
      aria-label="50 thousand plus"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.4 }}
    >
      {display}
    </motion.span>
  );
}
