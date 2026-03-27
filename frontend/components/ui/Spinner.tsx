import * as React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface SpinnerProps extends React.SVGProps<SVGSVGElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizes = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
  xl: 'h-12 w-12',
};

export function Spinner({ className, size = 'md', ...props }: SpinnerProps) {
  return (
    <Loader2 
      className={cn("animate-spin text-indigo-500", sizes[size], className)} 
      {...props} 
    />
  );
}
