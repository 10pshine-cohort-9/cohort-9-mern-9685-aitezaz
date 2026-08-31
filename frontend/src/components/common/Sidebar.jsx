import React from 'react';
import { useNotes } from '../../context/NoteContext';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Pin,
  Star,
  Archive,
  Trash2,
  Tag,
  Folder,
  Plus,
  Trash,
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const {
    view,
    setView,
    selectedTag,
    setSelectedTag,
    selectedCategory,
    setSelectedCategory,
    tagsList,
    categoriesList,
    emptyTrash,
    openNoteEditor,
  } = useNotes();
  const { stats } = useAuth();

  const navItems = [
    { id: 'all', label: 'All Notes', icon: FileText, count: stats?.activeNotes },
    { id: 'pinned', label: 'Pinned', icon: Pin, count: stats?.pinnedNotes },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'archived', label: 'Archive', icon: Archive, count: stats?.archivedNotes },
    { id: 'trash', label: 'Trash', icon: Trash2, count: stats?.trashedNotes },
  ];

  const handleSelectView = (newView) => {
    setView(newView);
    setSelectedTag(null);
    setSelectedCategory('All');
    if (onClose) onClose();
  };

  const handleSelectTag = (tagName) => {
    setSelectedTag((prev) => (prev === tagName ? null : tagName));
    if (onClose) onClose();
  };

  const handleSelectCategory = (catName) => {
    setSelectedCategory(catName);
    if (onClose) onClose();
  };

  return (
    <>
      {}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-obsidian-900/40 md:hidden backdrop-blur-xs"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:sticky top-16 z-30 h-[calc(100vh-4rem)] w-64 border-r border-paper-300 dark:border-obsidian-100 bg-paper-100 dark:bg-obsidian-400 p-4 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="space-y-6 overflow-y-auto pr-1">
          {}
          <div className="space-y-1">
            <div className="px-3 py-1 text-xs font-semibold text-paper-500 uppercase tracking-wider">
              Views
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = view === item.id && !selectedTag;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-terracotta-500 text-paper-50 font-semibold shadow-warm-xs'
                      : 'text-paper-700 dark:text-paper-300 hover:bg-paper-200 dark:hover:bg-obsidian-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-paper-50' : 'text-paper-500'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-mono ${
                        isActive
                          ? 'bg-terracotta-700 text-paper-100'
                          : 'bg-paper-200 dark:bg-obsidian-200 text-paper-700 dark:text-paper-300'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {}
          {categoriesList.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 py-1 text-xs font-semibold text-paper-500 uppercase tracking-wider flex items-center justify-between">
                <span>Folders</span>
                <Folder className="w-3.5 h-3.5" />
              </div>
              <button
                onClick={() => handleSelectCategory('All')}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-paper-300 dark:bg-obsidian-200 text-paper-900 dark:text-paper-100 font-semibold'
                    : 'text-paper-600 dark:text-paper-400 hover:bg-paper-200 dark:hover:bg-obsidian-300'
                }`}
              >
                <span>All Folders</span>
              </button>
              {categoriesList.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => handleSelectCategory(cat.name)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat.name
                      ? 'bg-paper-300 dark:bg-obsidian-200 text-paper-900 dark:text-paper-100 font-semibold'
                      : 'text-paper-600 dark:text-paper-400 hover:bg-paper-200 dark:hover:bg-obsidian-300'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="text-[11px] opacity-75 font-mono">{cat.count}</span>
                </button>
              ))}
            </div>
          )}

          {}
          <div className="space-y-2">
            <div className="px-3 py-1 text-xs font-semibold text-paper-500 uppercase tracking-wider flex items-center justify-between">
              <span>Tags</span>
              <Tag className="w-3.5 h-3.5" />
            </div>

            {tagsList.length === 0 ? (
              <p className="px-3 text-xs text-paper-500 italic">No tags created yet</p>
            ) : (
              <div className="flex flex-wrap gap-1.5 px-2">
                {tagsList.map((tag) => {
                  const isSelected = selectedTag === tag.name;
                  return (
                    <button
                      key={tag.name}
                      onClick={() => handleSelectTag(tag.name)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-forest-500 text-paper-50 shadow-xs'
                          : 'bg-paper-200 dark:bg-obsidian-200 text-paper-700 dark:text-paper-300 hover:bg-paper-300 dark:hover:bg-obsidian-100'
                      }`}
                    >
                      <span>#{tag.name}</span>
                      <span className="text-[10px] opacity-75">({tag.count})</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {}
        <div className="pt-4 border-t border-paper-300 dark:border-obsidian-100 space-y-2">
          {view === 'trash' ? (
            <button
              onClick={emptyTrash}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-terracotta-600 dark:text-terracotta-400 bg-terracotta-50 dark:bg-terracotta-900/20 hover:bg-terracotta-100 dark:hover:bg-terracotta-900/40 transition-colors cursor-pointer"
            >
              <Trash className="w-4 h-4" />
              <span>Empty Trash</span>
            </button>
          ) : (
            <button
              onClick={() => openNoteEditor()}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold text-paper-50 bg-forest-500 hover:bg-forest-600 transition-colors shadow-warm-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Quick Note</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
