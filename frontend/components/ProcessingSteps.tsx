import * as React from 'react';
import { ProcessingStatus } from '@/lib/types';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Loader2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProgressBar } from '@/components/ui/ProgressBar';

interface ProcessingStepsProps {
  status: ProcessingStatus;
}

export function ProcessingSteps({ status }: ProcessingStepsProps) {
  return (
    <div className="w-full space-y-6">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-medium text-slate-300">Processing Progress</h3>
        <span className="text-sm text-indigo-400 font-display">{status.progress}%</span>
      </div>
      
      <ProgressBar progress={status.progress} className="h-2" />

      <div className="space-y-4 mt-6">
        {status.steps.map((step, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={step.name} 
            className="flex items-center gap-3"
          >
            {step.status === 'done' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
            {step.status === 'running' && <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />}
            {step.status === 'pending' && <Circle className="w-5 h-5 text-slate-600" />}
            {step.status === 'error' && <XCircle className="w-5 h-5 text-red-500" />}
            
            <div className="flex-1">
              <span className={cn(
                "text-sm font-medium",
                step.status === 'done' ? "text-slate-300" :
                step.status === 'running' ? "text-indigo-300" :
                step.status === 'error' ? "text-red-400" : "text-slate-500"
              )}>
                {step.name}
              </span>
              {step.detail && (
                <span className="ml-2 text-xs text-slate-500">
                  {step.detail}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
