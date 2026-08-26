import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';

const AVATAR_COLORS = [
  '#C85A32',
  '#2E473B',
  '#D9822B',
  '#4A6B3D',
  '#8B4513',
  '#5C4033',
];

export const RegisterForm = ({ onToggleMode }) => {
  const { register, authError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      setErrorMessage('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    const res = await register(name, email, password, selectedColor);
    if (!res.success) {
      setErrorMessage(res.error || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="register-form">
      <div>
        <h2 className="text-2xl font-bold font-serif text-paper-900 dark:text-paper-100">
          Create Account
        </h2>
        <p className="text-sm text-paper-600 dark:text-paper-400 mt-1">
          Start capturing your thoughts in a private, mindful space.
        </p>
      </div>

      {(errorMessage || authError) && (
        <div className="p-3 rounded-lg bg-terracotta-50 dark:bg-terracotta-900/30 border border-terracotta-300 text-xs font-medium text-terracotta-700 dark:text-terracotta-300">
          {errorMessage || authError}
        </div>
      )}

      <div className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-paper-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Doe"
              required
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 text-paper-900 dark:text-paper-100 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 transition-all placeholder:text-paper-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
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
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 text-paper-900 dark:text-paper-100 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 transition-all placeholder:text-paper-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
            Password (min 6 characters)
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-paper-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 text-paper-900 dark:text-paper-100 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 transition-all placeholder:text-paper-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-paper-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 text-paper-900 dark:text-paper-100 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 transition-all placeholder:text-paper-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1.5">
            Avatar Accent Color
          </label>
          <div className="flex items-center gap-2">
            {AVATAR_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                style={{ backgroundColor: color }}
                className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                  selectedColor === color ? 'scale-125 ring-2 ring-paper-900 dark:ring-paper-100' : 'opacity-80 hover:opacity-100'
                }`}
                aria-label={`Select avatar color ${color}`}
              />
            ))}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-terracotta-500 hover:bg-terracotta-600 text-paper-50 text-sm font-semibold shadow-warm-md hover:shadow-warm-lg transition-all disabled:opacity-50 mt-2 cursor-pointer"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <span>Create Account</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <div className="text-center pt-1">
        <p className="text-xs text-paper-600 dark:text-paper-400">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onToggleMode}
            className="font-semibold text-terracotta-600 dark:text-terracotta-400 hover:underline cursor-pointer"
          >
            Sign In
          </button>
        </p>
      </div>
    </form>
  );
};
