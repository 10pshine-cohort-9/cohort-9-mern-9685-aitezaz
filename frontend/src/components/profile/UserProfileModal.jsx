import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import {
  User,
  Mail,
  Lock,
  Calendar,
  FileText,
  Pin,
  Archive,
  Trash2,
  Check,
  Loader2,
  KeyRound,
} from 'lucide-react';

const AVATAR_COLORS = [
  '#C85A32',
  '#2E473B',
  '#D9822B',
  '#4A6B3D',
  '#8B4513',
  '#5C4033',
];

export const UserProfileModal = ({ isOpen, onClose }) => {
  const { user, stats, updateProfile, changePassword } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor || '#C85A32');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);
  const [passwordMsg, setPasswordMsg] = useState(null);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);

    const res = await updateProfile({ name, avatarColor });
    if (res.success) {
      setProfileMsg({ type: 'success', text: 'Profile updated successfully' });
    } else {
      setProfileMsg({ type: 'error', text: res.error || 'Failed to update profile' });
    }
    setSavingProfile(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    setSavingPassword(true);
    setPasswordMsg(null);

    const res = await changePassword(currentPassword, newPassword);
    if (res.success) {
      setPasswordMsg({ type: 'success', text: 'Password changed successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setPasswordMsg({ type: 'error', text: res.error || 'Failed to change password' });
    }
    setSavingPassword(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="User Profile & Workspace">
      <div className="space-y-6">
        {}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-paper-500 mb-3">
            Workspace Overview
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-center">
              <div className="flex items-center justify-center gap-1 text-terracotta-500 mb-1">
                <FileText className="w-4 h-4" />
                <span className="text-lg font-bold font-serif">{stats?.activeNotes ?? 0}</span>
              </div>
              <p className="text-[11px] text-paper-500">Active Notes</p>
            </div>

            <div className="p-3 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-center">
              <div className="flex items-center justify-center gap-1 text-ochre-500 mb-1">
                <Pin className="w-4 h-4" />
                <span className="text-lg font-bold font-serif">{stats?.pinnedNotes ?? 0}</span>
              </div>
              <p className="text-[11px] text-paper-500">Pinned</p>
            </div>

            <div className="p-3 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-center">
              <div className="flex items-center justify-center gap-1 text-forest-500 mb-1">
                <Archive className="w-4 h-4" />
                <span className="text-lg font-bold font-serif">{stats?.archivedNotes ?? 0}</span>
              </div>
              <p className="text-[11px] text-paper-500">Archived</p>
            </div>

            <div className="p-3 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-center">
              <div className="flex items-center justify-center gap-1 text-paper-600 mb-1">
                <span className="text-lg font-bold font-serif">{stats?.totalWords ?? 0}</span>
              </div>
              <p className="text-[11px] text-paper-500">Total Words</p>
            </div>
          </div>
        </div>

        {}
        <form onSubmit={handleUpdateProfile} className="space-y-4 pt-2 border-t border-paper-300 dark:border-obsidian-100">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-paper-500">
            Account Details
          </h4>

          {profileMsg && (
            <div
              className={`p-2.5 rounded-lg text-xs font-medium ${
                profileMsg.type === 'success'
                  ? 'bg-forest-50 text-forest-800 dark:bg-forest-900/30 dark:text-forest-200 border border-forest-300'
                  : 'bg-terracotta-50 text-terracotta-800 dark:bg-terracotta-900/30 dark:text-terracotta-200 border border-terracotta-300'
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
              Display Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-paper-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-paper-900 dark:text-paper-100 text-xs focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
              Email Address (Read Only)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-paper-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-200 dark:bg-obsidian-100 text-paper-500 text-xs cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1.5">
              Avatar Color
            </label>
            <div className="flex items-center gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAvatarColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                    avatarColor === c ? 'scale-125 ring-2 ring-paper-900 dark:ring-paper-100' : 'opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`Choose avatar color ${c}`}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-terracotta-500 hover:bg-terracotta-600 text-paper-50 text-xs font-semibold shadow-warm-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            {savingProfile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            <span>Save Profile</span>
          </button>
        </form>

        {}
        <form onSubmit={handleChangePassword} className="space-y-4 pt-4 border-t border-paper-300 dark:border-obsidian-100">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-paper-500 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Security & Password</span>
          </h4>

          {passwordMsg && (
            <div
              className={`p-2.5 rounded-lg text-xs font-medium ${
                passwordMsg.type === 'success'
                  ? 'bg-forest-50 text-forest-800 dark:bg-forest-900/30 dark:text-forest-200 border border-forest-300'
                  : 'bg-terracotta-50 text-terracotta-800 dark:bg-terracotta-900/30 dark:text-terracotta-200 border border-terracotta-300'
              }`}
            >
              {passwordMsg.text}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-paper-900 dark:text-paper-100 text-xs focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-paper-900 dark:text-paper-100 text-xs focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-paper-900 dark:text-paper-100 text-xs focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-500 hover:bg-forest-600 text-paper-50 text-xs font-semibold shadow-warm-xs transition-all disabled:opacity-50 cursor-pointer"
          >
            {savingPassword ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
            <span>Update Password</span>
          </button>
        </form>
      </div>
    </Modal>
  );
};
