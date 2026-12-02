"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

// The very first page load gets no curtain, so server-rendered content is
// visible immediately. Every client-side navigation after that gets one.
let hasNavigated = false;

const EASE = [0.76, 0, 0.24, 1] as const;

export default function Template({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [animate] = useState(() => hasNavigated);

  useEffect(() => {
    hasNavigated = true;
  }, []);

  if (!animate || reduce) return <>{children}</>;

  return (
    <>
      <motion.div
        aria-hidden
        className="page-curtain"
        initial={{ y: "0%" }}
        animate={{ y: "-100%" }}
        transition={{ duration: 0.75, ease: EASE, delay: 0.1 }}
      >
        <motion.span
          className="page-curtain-mark"
          initial={{ opacity: 1, scale: 1 }}
          animate={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          ✳︎
        </motion.span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      >
        {children}
      </motion.div>
    </>
  );
}
