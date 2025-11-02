import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, className }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative z-50 w-full max-w-2xl bg-card border border-border p-0', className)}>
        <div className="flex items-center justify-between border-b border-border px-8 py-6">
          <h2 className="text-xl font-medium tracking-normal">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose} className="!h-auto !p-2">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
};
