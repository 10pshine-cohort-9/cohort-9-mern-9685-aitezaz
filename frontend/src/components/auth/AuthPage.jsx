import React, { useState } from 'react';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { BookOpen, ShieldCheck, Zap, Sparkles, Feather } from 'lucide-react';

export const AuthPage = () => {
  const [isRegistering, setIsRegistering] = useState(false);

  return (
    <div className="min-h-screen bg-paper-100 dark:bg-obsidian-500 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-2xl border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-400 shadow-warm-lg overflow-hidden">
        
        {}
        <div className="hidden md:flex flex-col justify-between p-8 bg-forest-500 text-paper-50 relative overflow-hidden">
          {}
          <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-forest-400/20 pointer-events-none" />
          <div className="absolute right-8 top-12 w-32 h-32 rounded-full bg-forest-600/30 pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-2.5 mb-8">
              <div className="w-9 h-9 rounded-lg bg-terracotta-500 flex items-center justify-center text-paper-50 shadow-warm-sm">
                <Feather className="w-5 h-5" />
              </div>
              <span className="font-serif font-bold text-2xl tracking-tight">Notes App</span>
            </div>

            <h1 className="text-3xl font-bold font-serif leading-tight mb-4 text-paper-50">
              Your thoughts, organized with clarity and care.
            </h1>
            <p className="text-forest-100 text-sm leading-relaxed mb-6">
              A private, distraction-free workspace designed for structured thinking, fast note taking, and effortless formatting.
            </p>
          </div>

          <div className="space-y-4 relative z-10">
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-md bg-forest-600/60 text-ochre-300">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-paper-100">Private & Secure</h4>
                <p className="text-xs text-forest-200">Notes are strictly scoped to your authenticated account.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-md bg-forest-600/60 text-ochre-300">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-paper-100">Rich Text & Fast Search</h4>
                <p className="text-xs text-forest-200">Full markdown and HTML formatting with instant keyword search.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded-md bg-forest-600/60 text-ochre-300">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-paper-100">Organized by Tags & Pins</h4>
                <p className="text-xs text-forest-200">Group by categories, assign custom colors, and pin priorities.</p>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-forest-300/80 pt-6 relative z-10 border-t border-forest-600">
            Powered by Node.js, Express, MongoDB, Pino Logger, and React.
          </div>
        </div>

        {}
        <div className="p-6 sm:p-10 flex flex-col justify-center bg-paper-100 dark:bg-obsidian-300">
          {isRegistering ? (
            <RegisterForm onToggleMode={() => setIsRegistering(false)} />
          ) : (
            <LoginForm onToggleMode={() => setIsRegistering(true)} />
          )}
        </div>

      </div>
    </div>
  );
};
