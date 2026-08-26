import React, { useState } from 'react';
import { Navbar } from '../common/Navbar';
import { Sidebar } from '../common/Sidebar';
import { SearchBar } from '../notes/SearchBar';
import { TagFilter } from '../notes/TagFilter';
import { NoteGrid } from '../notes/NoteGrid';
import { NoteEditor } from '../notes/NoteEditor';
import { UserProfileModal } from '../profile/UserProfileModal';
import { ExportImportModal } from '../export/ExportImportModal';
import { Toast } from '../common/Toast';
import { useNotes } from '../../context/NoteContext';

export const Dashboard = () => {
  const { toastMessage, clearToast, view } = useNotes();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const getViewTitle = () => {
    switch (view) {
      case 'pinned':
        return 'Pinned Notes';
      case 'favorites':
        return 'Favorite Notes';
      case 'archived':
        return 'Archived Notes';
      case 'trash':
        return 'Trash Bin';
      default:
        return 'All Notes';
    }
  };

  return (
    <div className="min-h-screen bg-paper-100 dark:bg-obsidian-500 flex flex-col transition-colors">
      <Navbar
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenExport={() => setExportModalOpen(true)}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="flex-1 flex w-full max-w-7xl mx-auto">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
          {}
          <div className="mb-4">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-paper-900 dark:text-paper-50 tracking-tight">
              {getViewTitle()}
            </h1>
            <p className="text-xs text-paper-600 dark:text-paper-400 mt-0.5">
              {view === 'trash'
                ? 'Items in trash can be restored or deleted permanently.'
                : 'Organize your mind, track todos, and format your thoughts.'}
            </p>
          </div>

          <SearchBar viewMode={viewMode} onViewModeChange={setViewMode} />
          <TagFilter />
          <NoteGrid viewMode={viewMode} />
        </main>
      </div>

      {}
      <NoteEditor />

      {}
      <UserProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />

      {}
      <ExportImportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />

      {}
      <Toast toast={toastMessage} onClose={clearToast} />
    </div>
  );
};
