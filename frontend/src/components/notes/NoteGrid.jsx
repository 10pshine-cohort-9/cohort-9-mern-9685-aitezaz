import React from 'react';
import { NoteCard } from './NoteCard';
import { useNotes } from '../../context/NoteContext';
import { FileQuestion, Pin, Plus } from 'lucide-react';

export const NoteGrid = ({ viewMode = 'grid' }) => {
  const { notes, loading, openNoteEditor, view, searchQuery, selectedTag, selectedCategory } = useNotes();

  if (loading) {
    return (
      <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-44 rounded-xl border border-paper-300 dark:border-obsidian-100 bg-paper-200/50 dark:bg-obsidian-300/50 animate-pulse p-5"
          >
            <div className="h-5 bg-paper-300 dark:bg-obsidian-100 rounded w-2/3 mb-4" />
            <div className="h-3 bg-paper-300 dark:bg-obsidian-100 rounded w-full mb-2" />
            <div className="h-3 bg-paper-300 dark:bg-obsidian-100 rounded w-4/5 mb-2" />
            <div className="h-3 bg-paper-300 dark:bg-obsidian-100 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-paper-300 dark:border-obsidian-100 rounded-2xl my-4">
        <div className="w-12 h-12 rounded-full bg-paper-200 dark:bg-obsidian-300 flex items-center justify-center text-paper-500 mb-3">
          <FileQuestion className="w-6 h-6" />
        </div>
        <h3 className="font-serif font-bold text-lg text-paper-900 dark:text-paper-100 mb-1">
          {searchQuery
            ? `No notes matching "${searchQuery}"`
            : selectedTag
            ? `No notes tagged with #${selectedTag}`
            : selectedCategory !== 'All'
            ? `No notes in folder "${selectedCategory}"`
            : view === 'trash'
            ? 'Trash is completely empty'
            : view === 'archived'
            ? 'No archived notes found'
            : view === 'favorites'
            ? 'No favorite notes yet'
            : 'No notes created yet'}
        </h3>
        <p className="text-xs text-paper-600 dark:text-paper-400 max-w-sm mb-5">
          {view === 'trash'
            ? 'Deleted notes will be preserved here until you permanently remove them.'
            : 'Start by writing down your thoughts, ideas, plans, or research.'}
        </p>
        {view !== 'trash' && (
          <button
            onClick={() => openNoteEditor()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-terracotta-500 hover:bg-terracotta-600 text-paper-50 text-xs font-semibold shadow-warm-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Note</span>
          </button>
        )}
      </div>
    );
  }

  const pinnedNotes = notes.filter((n) => n.isPinned && !n.isTrashed && !n.isArchived);
  const otherNotes = notes.filter((n) => !n.isPinned || n.isTrashed || n.isArchived);

  return (
    <div className="space-y-8">
      {}
      {view === 'all' && pinnedNotes.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-paper-600 dark:text-paper-400 uppercase tracking-wider">
            <Pin className="w-3.5 h-3.5 text-terracotta-500 fill-current" />
            <span>Pinned Notes ({pinnedNotes.length})</span>
          </div>

          <div
            className={`grid gap-4 ${
              viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
            }`}
          >
            {pinnedNotes.map((note) => (
              <NoteCard key={note._id} note={note} viewMode={viewMode} />
            ))}
          </div>
        </div>
      )}

      {}
      <div className="space-y-3">
        {view === 'all' && pinnedNotes.length > 0 && otherNotes.length > 0 && (
          <div className="text-xs font-semibold text-paper-600 dark:text-paper-400 uppercase tracking-wider">
            <span>Other Notes ({otherNotes.length})</span>
          </div>
        )}

        <div
          className={`grid gap-4 ${
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
          }`}
        >
          {(view === 'all' && pinnedNotes.length > 0 ? otherNotes : notes).map((note) => (
            <NoteCard key={note._id} note={note} viewMode={viewMode} />
          ))}
        </div>
      </div>
    </div>
  );
};
