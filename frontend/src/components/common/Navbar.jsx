import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotes } from '../../context/NoteContext';
import {
  PenSquare,
  Sun,
  Moon,
  User,
  Download,
  LogOut,
  Menu,
  Sparkles,
} from 'lucide-react';

export const Navbar = ({ onOpenProfile, onOpenExport, onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { openNoteEditor } = useNotes();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const getInitials = (name = 'User') => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-paper-300 dark:border-obsidian-100 bg-paper-100/90 dark:bg-obsidian-400/90 backdrop-blur-md transition-colors">
      <div className="flex items-center justify-between px-4 sm:px-6 h-16">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 rounded-lg text-paper-700 dark:text-paper-300 hover:bg-paper-200 dark:hover:bg-obsidian-300"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-terracotta-500 flex items-center justify-center text-paper-100 font-bold shadow-warm-sm">
              <span className="font-serif text-lg">N</span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-lg text-paper-900 dark:text-paper-50 tracking-tight leading-tight">
                Notes
              </span>
              <span className="text-[10px] text-paper-600 dark:text-paper-400 uppercase tracking-widest font-mono">
                Workspace
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {}
          <button
            onClick={() => openNoteEditor()}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-terracotta-500 hover:bg-terracotta-600 text-paper-50 text-sm font-medium transition-all shadow-warm-sm hover:shadow-warm-md cursor-pointer"
          >
            <PenSquare className="w-4 h-4" />
            <span className="hidden sm:inline">New Note</span>
          </button>

          {}
          <button
            onClick={onOpenExport}
            className="p-2 rounded-lg text-paper-700 dark:text-paper-300 hover:bg-paper-200 dark:hover:bg-obsidian-300 transition-colors cursor-pointer"
            title="Export / Import Notes"
            aria-label="Export or import notes"
          >
            <Download className="w-4 h-4" />
          </button>

          {}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-paper-700 dark:text-paper-300 hover:bg-paper-200 dark:hover:bg-obsidian-300 transition-colors cursor-pointer"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle theme mode"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-paper-700" />
            ) : (
              <Sun className="w-4 h-4 text-ochre-400" />
            )}
          </button>

          {}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 p-1 rounded-full border border-paper-300 dark:border-obsidian-100 hover:ring-2 hover:ring-terracotta-400 transition-all cursor-pointer"
              aria-label="Open profile menu"
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-xs"
                style={{ backgroundColor: user?.avatarColor || '#C85A32' }}
              >
                {getInitials(user?.name)}
              </div>
            </button>

            {dropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-56 bg-paper-100 dark:bg-obsidian-300 rounded-xl border border-paper-300 dark:border-obsidian-100 shadow-warm-lg py-1.5 z-50 animate-fade-in"
                onClick={() => setDropdownOpen(false)}
              >
                <div className="px-4 py-2 border-b border-paper-300 dark:border-obsidian-100">
                  <p className="text-xs font-medium text-paper-600 dark:text-paper-400">Signed in as</p>
                  <p className="text-sm font-bold text-paper-900 dark:text-paper-100 truncate">{user?.name}</p>
                  <p className="text-xs text-paper-600 dark:text-paper-400 truncate">{user?.email}</p>
                </div>

                <button
                  onClick={onOpenProfile}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-paper-800 dark:text-paper-200 hover:bg-paper-200 dark:hover:bg-obsidian-200 transition-colors text-left cursor-pointer"
                >
                  <User className="w-4 h-4 text-terracotta-500" />
                  <span>Profile & Account</span>
                </button>

                <div className="border-t border-paper-300 dark:border-obsidian-100 my-1"></div>

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-terracotta-600 dark:text-terracotta-400 hover:bg-terracotta-50 dark:hover:bg-terracotta-900/20 transition-colors text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
