import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-forest-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-terracotta-500" />;
      default:
        return <Info className="w-5 h-5 text-ochre-500" />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'success':
        return 'border-forest-400 bg-forest-50 dark:bg-forest-900/30';
      case 'error':
        return 'border-terracotta-400 bg-terracotta-50 dark:bg-terracotta-900/30';
      default:
        return 'border-ochre-400 bg-ochre-50 dark:bg-ochre-900/30';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-warm-lg max-w-md ${getBorderColor()} text-paper-900 dark:text-paper-100 transition-all`}
      >
        {getIcon()}
        <span className="text-sm font-medium">{toast.message}</span>
        <button
          onClick={onClose}
          className="ml-auto text-paper-500 hover:text-paper-800 dark:hover:text-paper-200"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
