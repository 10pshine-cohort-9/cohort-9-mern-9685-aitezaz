import React, { useState, useEffect, useRef } from 'react';
import { useNotes } from '../../context/NoteContext';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Code,
  Highlighter,
  Tag as TagIcon,
  Folder,
  Palette,
  Pin,
  Star,
  X,
  Check,
  Loader2,
  Clock,
  FileText,
} from 'lucide-react';

const COLOR_OPTIONS = [
  { id: 'warm-stone', name: 'Warm Stone', color: '#FFFFFF', border: '#E5DFD5' },
  { id: 'terracotta', name: 'Terracotta', color: '#FAF2EE', border: '#EBC7B4' },
  { id: 'forest-sage', name: 'Forest Sage', color: '#F0F5F2', border: '#BED6C8' },
  { id: 'ochre-amber', name: 'Ochre Amber', color: '#FDF8F0', border: '#F4DFBD' },
  { id: 'olive-slate', name: 'Olive Slate', color: '#F4F6F0', border: '#D3DCBE' },
  { id: 'warm-sand', name: 'Warm Sand', color: '#F7F5F0', border: '#DFD7C8' },
  { id: 'espresso', name: 'Espresso', color: '#F2EFEB', border: '#D8D0C5' },
];

export const NoteEditor = () => {
  const {
    activeNote,
    isEditorOpen,
    closeNoteEditor,
    createNote,
    updateNote,
    saving,
  } = useNotes();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [richContent, setRichContent] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [category, setCategory] = useState('General');
  const [color, setColor] = useState('warm-stone');
  const [isPinned, setIsPinned] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState('rich');
  const [wordCount, setWordCount] = useState(0);
  const [readingTime, setReadingTime] = useState(1);

  const editorRef = useRef(null);

  useEffect(() => {
    if (activeNote) {
      setTitle(activeNote.title || '');
      setContent(activeNote.content || '');
      setRichContent(activeNote.richContent || `<p>${activeNote.content || ''}</p>`);
      setTags(activeNote.tags || []);
      setCategory(activeNote.category || 'General');
      setColor(activeNote.color || 'warm-stone');
      setIsPinned(Boolean(activeNote.isPinned));
      setIsFavorite(Boolean(activeNote.isFavorite));
    } else {
      setTitle('');
      setContent('');
      setRichContent('<p></p>');
      setTags([]);
      setCategory('General');
      setColor('warm-stone');
      setIsPinned(false);
      setIsFavorite(false);
    }
  }, [activeNote, isEditorOpen]);

  useEffect(() => {
    if (editorRef.current && activeTab === 'rich') {
      editorRef.current.innerHTML = richContent;
    }
  }, [isEditorOpen, activeTab]);

  const updateMetrics = (html = '') => {
    const text = html.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    setWordCount(words);
    setReadingTime(Math.max(1, Math.ceil(words / 200)));
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      const text = editorRef.current.innerText || '';
      setRichContent(html);
      setContent(text);
      updateMetrics(html);
    }
  };

  const execCommand = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
    if (editorRef.current) {
      editorRef.current.focus();
      handleEditorInput();
    }
  };

  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const sanitized = tagInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
      if (sanitized && !tags.includes(sanitized)) {
        setTags([...tags, sanitized]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSave = async () => {
    const noteData = {
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
      richContent: richContent,
      tags,
      category: category.trim() || 'General',
      color,
      isPinned,
      isFavorite,
    };

    if (activeNote?._id) {
      await updateNote(activeNote._id, noteData);
    } else {
      await createNote(noteData);
    }
    closeNoteEditor();
  };

  if (!isEditorOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-obsidian-900/60 backdrop-blur-xs animate-fade-in">
      <div
        className={`w-full max-w-3xl rounded-2xl border border-paper-300 dark:border-obsidian-100 shadow-warm-lg overflow-hidden flex flex-col max-h-[92vh] bg-paper-100 dark:bg-obsidian-400 note-theme-${color}`}
        onClick={(e) => e.stopPropagation()}
      >
        {}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-paper-300 dark:border-obsidian-100 bg-paper-200/40 dark:bg-obsidian-300/40">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium text-paper-500 uppercase tracking-wider">
              {activeNote ? 'Edit Note' : 'Drafting New Note'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {}
            <button
              onClick={() => setIsPinned((prev) => !prev)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isPinned
                  ? 'border-terracotta-400 bg-terracotta-100 dark:bg-terracotta-900/40 text-terracotta-600'
                  : 'border-transparent text-paper-500 hover:bg-black/5 dark:hover:bg-white/5'
              }`}
              title={isPinned ? 'Unpin note' : 'Pin note to top'}
              aria-label="Toggle pin status"
            >
              <Pin className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} />
            </button>

            {}
            <button
              onClick={() => setIsFavorite((prev) => !prev)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isFavorite
                  ? 'border-ochre-400 bg-ochre-100 dark:bg-ochre-900/40 text-ochre-600'
                  : 'border-transparent text-paper-500 hover:bg-black/5 dark:hover:bg-white/5'
              }`}
              title={isFavorite ? 'Remove favorite' : 'Add to favorites'}
              aria-label="Toggle favorite status"
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>

            {}
            <button
              onClick={closeNoteEditor}
              className="p-1.5 rounded-lg text-paper-500 hover:text-paper-800 dark:hover:text-paper-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              aria-label="Close editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {}
        <div className="px-6 pt-5 pb-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className="w-full text-2xl font-bold font-serif bg-transparent text-paper-900 dark:text-paper-100 focus:outline-none placeholder:text-paper-400"
          />
        </div>

        {}
        <div className="flex flex-wrap items-center gap-1 px-6 py-2 border-y border-paper-300 dark:border-obsidian-100 bg-paper-50/60 dark:bg-obsidian-500/40">
          <button
            onClick={() => execCommand('bold')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Bold (Ctrl+B)"
            type="button"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => execCommand('italic')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Italic (Ctrl+I)"
            type="button"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={() => execCommand('underline')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Underline (Ctrl+U)"
            type="button"
          >
            <Underline className="w-4 h-4" />
          </button>
          <button
            onClick={() => execCommand('strikeThrough')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Strikethrough"
            type="button"
          >
            <Strikethrough className="w-4 h-4" />
          </button>

          <div className="w-px h-4 bg-paper-300 dark:bg-obsidian-100 mx-1" />

          <button
            onClick={() => execCommand('formatBlock', '<h1>')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Heading 1"
            type="button"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            onClick={() => execCommand('formatBlock', '<h2>')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Heading 2"
            type="button"
          >
            <Heading2 className="w-4 h-4" />
          </button>

          <div className="w-px h-4 bg-paper-300 dark:bg-obsidian-100 mx-1" />

          <button
            onClick={() => execCommand('insertUnorderedList')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Bullet List"
            type="button"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => execCommand('insertOrderedList')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Numbered List"
            type="button"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            onClick={() => execCommand('formatBlock', '<blockquote>')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Quote Block"
            type="button"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            onClick={() => execCommand('formatBlock', '<pre>')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Code Block"
            type="button"
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            onClick={() => execCommand('hiliteColor', '#FDF8F0')}
            className="p-1.5 rounded hover:bg-paper-200 dark:hover:bg-obsidian-200 text-paper-700 dark:text-paper-300 cursor-pointer"
            title="Highlight Text"
            type="button"
          >
            <Highlighter className="w-4 h-4" />
          </button>
        </div>

        {}
        <div className="flex-1 px-6 py-4 overflow-y-auto min-h-[240px] max-h-[380px]">
          <div
            ref={editorRef}
            contentEditable
            onInput={handleEditorInput}
            className="note-rich-content focus:outline-none min-h-[220px] text-paper-900 dark:text-paper-100 text-sm leading-relaxed"
            data-placeholder="Write your note here..."
            data-testid="rich-editor"
          />
        </div>

        {}
        <div className="px-6 py-3 border-t border-paper-300 dark:border-obsidian-100 bg-paper-50/50 dark:bg-obsidian-300/30 space-y-3">
          {}
          <div className="flex items-center gap-2 flex-wrap">
            <TagIcon className="w-3.5 h-3.5 text-paper-500" />
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-paper-200 dark:bg-obsidian-200 text-paper-800 dark:text-paper-200 text-xs font-medium"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-terracotta-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="Add tag (press Enter)..."
              className="text-xs bg-transparent border-none focus:outline-none text-paper-900 dark:text-paper-100 placeholder:text-paper-400 min-w-[130px]"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            {}
            <div className="flex items-center gap-4 flex-wrap">
              {}
              <div className="flex items-center gap-1.5 text-xs text-paper-700 dark:text-paper-300">
                <Folder className="w-3.5 h-3.5 text-paper-500" />
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Folder/Category"
                  className="px-2 py-1 rounded border border-paper-300 dark:border-obsidian-100 bg-paper-100 dark:bg-obsidian-200 text-xs focus:outline-none w-28"
                />
              </div>

              {}
              <div className="flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-paper-500" />
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColor(c.id)}
                    style={{ backgroundColor: c.color, borderColor: c.border }}
                    className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                      color === c.id ? 'scale-125 ring-2 ring-terracotta-500' : 'opacity-80 hover:opacity-100'
                    }`}
                    title={c.name}
                    aria-label={`Select ${c.name} note theme`}
                  />
                ))}
              </div>
            </div>

            {}
            <div className="flex items-center gap-3 text-xs text-paper-500 font-mono">
              <span className="flex items-center gap-1">
                <FileText className="w-3 h-3" />
                {wordCount} words
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {readingTime} min
              </span>
            </div>
          </div>
        </div>

        {}
        <div className="flex items-center justify-end gap-3 px-6 py-3.5 border-t border-paper-300 dark:border-obsidian-100 bg-paper-100 dark:bg-obsidian-400">
          <button
            type="button"
            onClick={closeNoteEditor}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-paper-700 dark:text-paper-300 hover:bg-paper-200 dark:hover:bg-obsidian-300 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-terracotta-500 hover:bg-terracotta-600 text-paper-50 text-xs font-semibold shadow-warm-sm hover:shadow-warm-md transition-all disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>Save Note</span>
          </button>
        </div>
      </div>
    </div>
  );
};
