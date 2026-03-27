import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  progress: number; // 0 to 100
}

export function ProgressBar({ progress, className, ...props }: ProgressBarProps) {
  // Ensure progress is bounded between 0 and 100
  const boundedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div
      className={cn("w-full h-2 overflow-hidden rounded-full bg-[#1e1e2e]", className)}
      {...props}
    >
      <motion.div
        className="h-full bg-indigo-500 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${boundedProgress}%` }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        style={{
          backgroundImage: "linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.2) 50%, transparent 100%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear"
        }}
      />
    </div>
  );
}
