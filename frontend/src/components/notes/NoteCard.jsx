import React, { useState } from 'react';
import { useNotes } from '../../context/NoteContext';
import {
  Pin,
  Star,
  Archive,
  Trash2,
  Copy,
  MoreVertical,
  RotateCcw,
  Clock,
  BookOpen,
} from 'lucide-react';

export const NoteCard = ({ note, viewMode = 'grid' }) => {
  const {
    openNoteEditor,
    togglePin,
    toggleFavorite,
    toggleArchive,
    softDeleteNote,
    restoreNote,
    permanentlyDeleteNote,
    duplicateNote,
    setSelectedTag,
    view,
  } = useNotes();

  const [menuOpen, setMenuOpen] = useState(false);

  const getCleanSnippet = (html = '', plain = '') => {
    if (plain) return plain.slice(0, 180);
    if (!html) return 'No additional text';
    const text = html.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
    return text.slice(0, 180) || 'No additional text';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  };

  const isTrashView = view === 'trash';
  const colorClass = `note-theme-${note.color || 'warm-stone'}`;

  const handleCardClick = (e) => {
    if (e.target.closest('button') || e.target.closest('.action-menu')) return;
    if (!isTrashView) {
      openNoteEditor(note);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group relative rounded-xl border p-5 transition-all duration-200 cursor-pointer shadow-warm-sm hover:shadow-warm-md hover:-translate-y-0.5 ${colorClass} ${
        viewMode === 'list' ? 'flex flex-col sm:flex-row sm:items-center justify-between gap-4' : 'flex flex-col justify-between'
      }`}
      data-testid="note-card"
    >
      <div className="flex-1 min-w-0">
        {}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h4 className="font-serif font-semibold text-base text-paper-900 dark:text-paper-100 leading-snug line-clamp-2">
            {note.title || 'Untitled Note'}
          </h4>

          <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
            {!isTrashView && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(note._id);
                  }}
                  className={`p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${
                    note.isFavorite ? 'text-ochre-500' : 'text-paper-400 hover:text-ochre-500'
                  }`}
                  title={note.isFavorite ? 'Remove favorite' : 'Add to favorites'}
                  aria-label="Toggle favorite"
                >
                  <Star className={`w-4 h-4 ${note.isFavorite ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePin(note._id);
                  }}
                  className={`p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${
                    note.isPinned ? 'text-terracotta-600 dark:text-terracotta-400' : 'text-paper-400 hover:text-terracotta-500'
                  }`}
                  title={note.isPinned ? 'Unpin note' : 'Pin note to top'}
                  aria-label="Toggle pin"
                >
                  <Pin className={`w-4 h-4 ${note.isPinned ? 'fill-current' : ''}`} />
                </button>
              </>
            )}

            {}
            <div className="relative action-menu">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
                className="p-1 rounded-md text-paper-400 hover:text-paper-800 dark:hover:text-paper-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                aria-label="More actions"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 top-full mt-1 w-44 bg-paper-100 dark:bg-obsidian-300 rounded-lg border border-paper-300 dark:border-obsidian-100 shadow-warm-lg py-1 z-20 text-xs text-paper-800 dark:text-paper-200 animate-fade-in"
                  onClick={(e) => e.stopPropagation()}
                >
                  {!isTrashView ? (
                    <>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          openNoteEditor(note);
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-paper-200 dark:hover:bg-obsidian-200 flex items-center gap-2 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Edit Note</span>
                      </button>

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          duplicateNote(note._id);
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-paper-200 dark:hover:bg-obsidian-200 flex items-center gap-2 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicate</span>
                      </button>

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          toggleArchive(note._id);
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-paper-200 dark:hover:bg-obsidian-200 flex items-center gap-2 cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        <span>{note.isArchived ? 'Unarchive' : 'Archive'}</span>
                      </button>

                      <div className="border-t border-paper-300 dark:border-obsidian-100 my-1" />

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          softDeleteNote(note._id);
                        }}
                        className="w-full px-3 py-1.5 text-left text-terracotta-600 hover:bg-terracotta-50 dark:hover:bg-terracotta-900/20 flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Move to Trash</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          restoreNote(note._id);
                        }}
                        className="w-full px-3 py-1.5 text-left hover:bg-paper-200 dark:hover:bg-obsidian-200 flex items-center gap-2 cursor-pointer text-forest-600 dark:text-forest-400"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore Note</span>
                      </button>

                      <div className="border-t border-paper-300 dark:border-obsidian-100 my-1" />

                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          permanentlyDeleteNote(note._id);
                        }}
                        className="w-full px-3 py-1.5 text-left text-terracotta-600 hover:bg-terracotta-50 dark:hover:bg-terracotta-900/20 flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Forever</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {}
        <p className="text-xs text-paper-600 dark:text-paper-400 line-clamp-3 leading-relaxed mb-4">
          {getCleanSnippet(note.richContent, note.content)}
        </p>

        {}
        {note.tags && note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {note.tags.map((tag) => (
              <span
                key={tag}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedTag(tag);
                }}
                className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-black/5 dark:bg-white/10 text-paper-700 dark:text-paper-300 hover:bg-black/10 dark:hover:bg-white/20 transition-colors"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {}
      <div className="pt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between text-[11px] text-paper-500 font-mono">
        <div className="flex items-center gap-2">
          <span>{formatDate(note.updatedAt)}</span>
          {note.category && note.category !== 'General' && (
            <span className="px-1.5 py-0.2 rounded bg-paper-200 dark:bg-obsidian-100 text-[10px]">
              {note.category}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-3 h-3" />
          <span>{note.readingTime || 1} min read</span>
        </div>
      </div>
    </div>
  );
};
