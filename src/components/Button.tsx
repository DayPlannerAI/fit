import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground disabled:pointer-events-none disabled:opacity-40 uppercase tracking-wider text-xs',
          {
            'bg-foreground text-background hover:opacity-90': variant === 'default' || variant === 'destructive',
            'bg-secondary text-foreground hover:bg-secondary/80 border border-border': variant === 'secondary',
            'hover:bg-secondary/50': variant === 'ghost',
            'h-11 px-6': size === 'default',
            'h-9 px-4': size === 'sm',
            'h-12 px-10 text-sm': size === 'lg',
          },
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
