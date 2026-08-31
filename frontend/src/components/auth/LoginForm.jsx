import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';

export const LoginForm = ({ onToggleMode }) => {
  const { login, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please fill in all fields');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    const res = await login(email, password);
    if (!res.success) {
      setErrorMessage(res.error || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" data-testid="login-form">
      <div>
        <h2 className="text-2xl font-bold font-serif text-paper-900 dark:text-paper-100">
          Welcome Back
        </h2>
        <p className="text-sm text-paper-600 dark:text-paper-400 mt-1">
          Enter your credentials to access your notes workspace.
        </p>
      </div>

      {(errorMessage || authError) && (
        <div className="p-3 rounded-lg bg-terracotta-50 dark:bg-terracotta-900/30 border border-terracotta-300 text-xs font-medium text-terracotta-700 dark:text-terracotta-300">
          {errorMessage || authError}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-paper-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 text-paper-900 dark:text-paper-100 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 transition-all placeholder:text-paper-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-paper-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 text-paper-900 dark:text-paper-100 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 transition-all placeholder:text-paper-400"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-terracotta-500 hover:bg-terracotta-600 text-paper-50 text-sm font-semibold shadow-warm-md hover:shadow-warm-lg transition-all disabled:opacity-50 cursor-pointer"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <div className="text-center pt-2">
        <p className="text-xs text-paper-600 dark:text-paper-400">
          Don't have an account yet?{' '}
          <button
            type="button"
            onClick={onToggleMode}
            className="font-semibold text-terracotta-600 dark:text-terracotta-400 hover:underline cursor-pointer"
          >
            Create an account
          </button>
        </p>
      </div>
    </form>
  );
};
