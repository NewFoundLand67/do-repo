import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface OutputContainerProps {
  isExpanded: boolean;
  children: React.ReactNode;
}

const containerVariants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1], // Framer-like easing
    },
  },
  expanded: {
    height: 'auto',
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1],
    },
  },
};

export function OutputContainer({ isExpanded, children }: OutputContainerProps) {
  return (
    <AnimatePresence mode="wait">
      {isExpanded && (
        <motion.div
          initial="collapsed"
          animate="expanded"
          exit="collapsed"
          variants={containerVariants}
          className="w-full overflow-hidden"
        >
          <div className="border border-border/50 rounded-xl bg-surface/30 backdrop-blur-sm overflow-hidden">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
