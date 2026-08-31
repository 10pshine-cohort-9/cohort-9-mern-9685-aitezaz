import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NoteProvider } from './context/NoteContext';
import { AuthPage } from './components/auth/AuthPage';
import { Dashboard } from './components/dashboard/Dashboard';
import { Loader2 } from 'lucide-react';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-paper-100 dark:bg-obsidian-500 flex flex-col items-center justify-center">
        <div className="w-10 h-10 rounded-xl bg-terracotta-500 flex items-center justify-center text-paper-50 font-serif font-bold text-xl mb-4 shadow-warm-md animate-pulse">
          N
        </div>
        <div className="flex items-center gap-2 text-paper-600 dark:text-paper-400 text-xs font-mono">
          <Loader2 className="w-4 h-4 animate-spin text-terracotta-500" />
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  return isAuthenticated ? (
    <NoteProvider>
      <Dashboard />
    </NoteProvider>
  ) : (
    <AuthPage />
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
