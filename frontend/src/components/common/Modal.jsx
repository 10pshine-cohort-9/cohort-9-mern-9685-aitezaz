import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-xl' }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-obsidian-900/60 backdrop-blur-xs animate-fade-in">
      <div
        className={`w-full ${maxWidth} bg-paper-100 dark:bg-obsidian-300 rounded-xl border border-paper-300 dark:border-obsidian-100 shadow-warm-lg overflow-hidden flex flex-col max-h-[90vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-paper-300 dark:border-obsidian-100 bg-paper-200/50 dark:bg-obsidian-200/50">
          <h3 className="text-lg font-semibold text-paper-900 dark:text-paper-100 font-serif">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-paper-500 hover:text-paper-800 dark:hover:text-paper-200 hover:bg-paper-300/40 dark:hover:bg-obsidian-100/40 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
