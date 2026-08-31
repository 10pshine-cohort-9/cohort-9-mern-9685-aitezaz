import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notesApi } from '../services/notesApi';
import { getSocket } from '../services/socket';
import { useAuth } from './AuthContext';

const NoteContext = createContext();

export const NoteProvider = ({ children }) => {
  const { isAuthenticated, refreshProfile } = useAuth();

  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [view, setView] = useState('all');
  const [selectedTag, setSelectedTag] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [tagsList, setTagsList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = 'info') => {
    setToastMessage({ message, type, id: Date.now() });
  };

  const clearToast = () => {
    setToastMessage(null);
  };

  const fetchMeta = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [tagsRes, catRes] = await Promise.all([
        notesApi.getTags(),
        notesApi.getCategories(),
      ]);
      setTagsList(tagsRes.data || []);
      setCategoriesList(catRes.data || []);
    } catch (err) {
      console.error('Failed to load note metadata:', err);
    }
  }, [isAuthenticated]);

  const fetchNotes = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const params = {
        view,
        sortBy,
        order: sortOrder,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }
      if (selectedTag) {
        params.tag = selectedTag;
      }
      if (selectedCategory && selectedCategory !== 'All') {
        params.category = selectedCategory;
      }

      const response = await notesApi.getNotes(params);
      setNotes(response.data || []);
      await fetchMeta();
    } catch (err) {
      showToast(err.message || 'Failed to fetch notes', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, view, sortBy, sortOrder, searchQuery, selectedTag, selectedCategory, fetchMeta]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotes();
    } else {
      setNotes([]);
      setActiveNote(null);
      setIsEditorOpen(false);
    }
  }, [isAuthenticated, fetchNotes]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleCreated = (newNote) => {
      setNotes((prev) => {
        if (prev.some((n) => n._id === newNote._id)) return prev;
        return [newNote, ...prev];
      });
      fetchMeta();
      refreshProfile();
    };

    const handleUpdated = (updatedNote) => {
      setNotes((prev) =>
        prev.map((n) => (n._id === updatedNote._id ? updatedNote : n))
      );
      if (activeNote && activeNote._id === updatedNote._id) {
        setActiveNote(updatedNote);
      }
      fetchMeta();
      refreshProfile();
    };

    const handleTrashed = ({ noteId }) => {
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
      if (activeNote && activeNote._id === noteId) {
        setIsEditorOpen(false);
        setActiveNote(null);
      }
      fetchMeta();
      refreshProfile();
    };

    const handleRestored = (restoredNote) => {
      fetchNotes();
      refreshProfile();
    };

    const handleDeleted = ({ noteId }) => {
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
      fetchMeta();
      refreshProfile();
    };

    const handleTrashEmptied = () => {
      setNotes([]);
      refreshProfile();
    };

    const handleImported = () => {
      fetchNotes();
      refreshProfile();
    };

    socket.on('note:created', handleCreated);
    socket.on('note:updated', handleUpdated);
    socket.on('note:trashed', handleTrashed);
    socket.on('note:restored', handleRestored);
    socket.on('note:deleted', handleDeleted);
    socket.on('trash:emptied', handleTrashEmptied);
    socket.on('notes:imported', handleImported);

    return () => {
      socket.off('note:created', handleCreated);
      socket.off('note:updated', handleUpdated);
      socket.off('note:trashed', handleTrashed);
      socket.off('note:restored', handleRestored);
      socket.off('note:deleted', handleDeleted);
      socket.off('trash:emptied', handleTrashEmptied);
      socket.off('notes:imported', handleImported);
    };
  }, [activeNote, fetchMeta, fetchNotes, refreshProfile]);

  const openNoteEditor = (note = null) => {
    setActiveNote(note);
    setIsEditorOpen(true);
  };

  const closeNoteEditor = () => {
    setActiveNote(null);
    setIsEditorOpen(false);
  };

  const createNote = async (noteData) => {
    setSaving(true);
    try {
      const res = await notesApi.createNote(noteData);
      const newNote = res.data;
      setNotes((prev) => [newNote, ...prev]);
      showToast('Note created successfully', 'success');
      await fetchMeta();
      refreshProfile();
      return newNote;
    } catch (err) {
      showToast(err.message || 'Failed to create note', 'error');
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const updateNote = async (id, updateData) => {
    setSaving(true);
    try {
      const res = await notesApi.updateNote(id, updateData);
      const updatedNote = res.data;
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? updatedNote : n))
      );
      if (activeNote && activeNote._id === id) {
        setActiveNote(updatedNote);
      }
      await fetchMeta();
      return updatedNote;
    } catch (err) {
      showToast(err.message || 'Failed to update note', 'error');
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const deleteNote = async (id) => {
    try {
      await notesApi.deleteNote(id);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (activeNote && activeNote._id === id) {
        closeNoteEditor();
      }
      showToast('Note moved to trash', 'info');
      await fetchMeta();
      refreshProfile();
    } catch (err) {
      showToast(err.message || 'Failed to move note to trash', 'error');
    }
  };

  const permanentlyDeleteNote = async (id) => {
    try {
      await notesApi.permanentlyDeleteNote(id);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (activeNote && activeNote._id === id) {
        closeNoteEditor();
      }
      showToast('Note permanently deleted', 'info');
      await fetchMeta();
      refreshProfile();
    } catch (err) {
      showToast(err.message || 'Failed to permanently delete note', 'error');
    }
  };

  const restoreNote = async (id) => {
    try {
      const res = await notesApi.restoreNote(id);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      showToast('Note restored to active notes', 'success');
      await fetchMeta();
      refreshProfile();
    } catch (err) {
      showToast(err.message || 'Failed to restore note', 'error');
    }
  };

  const emptyTrash = async () => {
    try {
      const res = await notesApi.emptyTrash();
      setNotes([]);
      showToast(res.message || 'Trash emptied', 'info');
      refreshProfile();
    } catch (err) {
      showToast(err.message || 'Failed to empty trash', 'error');
    }
  };

  const togglePin = async (id) => {
    try {
      const res = await notesApi.togglePin(id);
      const updated = res.data;
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? updated : n))
      );
      if (activeNote && activeNote._id === id) {
        setActiveNote(updated);
      }
      showToast(updated.isPinned ? 'Note pinned' : 'Note unpinned', 'info');
      refreshProfile();
    } catch (err) {
      showToast(err.message || 'Failed to toggle pin', 'error');
    }
  };

  const toggleFavorite = async (id) => {
    try {
      const res = await notesApi.toggleFavorite(id);
      const updated = res.data;
      setNotes((prev) =>
        prev.map((n) => (n._id === id ? updated : n))
      );
      if (activeNote && activeNote._id === id) {
        setActiveNote(updated);
      }
      showToast(updated.isFavorite ? 'Added to favorites' : 'Removed from favorites', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to update favorite status', 'error');
    }
  };

  const toggleArchive = async (id) => {
    try {
      const res = await notesApi.toggleArchive(id);
      const updated = res.data;
      if (view === 'archived' && !updated.isArchived) {
        setNotes((prev) => prev.filter((n) => n._id !== id));
      } else if (view !== 'archived' && updated.isArchived) {
        setNotes((prev) => prev.filter((n) => n._id !== id));
      } else {
        setNotes((prev) => prev.map((n) => (n._id === id ? updated : n)));
      }
      if (activeNote && activeNote._id === id) {
        closeNoteEditor();
      }
      showToast(updated.isArchived ? 'Note moved to archive' : 'Note unarchived', 'info');
      refreshProfile();
    } catch (err) {
      showToast(err.message || 'Failed to toggle archive', 'error');
    }
  };

  const duplicateNote = async (id) => {
    try {
      const res = await notesApi.duplicateNote(id);
      const newNote = res.data;
      setNotes((prev) => [newNote, ...prev]);
      showToast('Note duplicated successfully', 'success');
      await fetchMeta();
      refreshProfile();
    } catch (err) {
      showToast(err.message || 'Failed to duplicate note', 'error');
    }
  };

  const exportNotes = async (format = 'json', ids = null) => {
    try {
      const response = await notesApi.exportNotes(format, ids);
      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/octet-stream',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const extension = format === 'markdown' ? 'md' : format === 'text' ? 'txt' : format;
      link.setAttribute('download', `notes-export-${Date.now()}.${extension}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast(`Exported notes as ${format.toUpperCase()}`, 'success');
    } catch (err) {
      showToast('Failed to export notes', 'error');
    }
  };

  const importNotes = async (payload) => {
    try {
      const res = await notesApi.importNotes(payload);
      showToast(res.message || 'Notes imported successfully', 'success');
      fetchNotes();
      refreshProfile();
      return res;
    } catch (err) {
      showToast(err.message || 'Failed to import notes', 'error');
      throw err;
    }
  };

  return (
    <NoteContext.Provider
      value={{
        notes,
        activeNote,
        isEditorOpen,
        view,
        selectedTag,
        selectedCategory,
        searchQuery,
        sortBy,
        sortOrder,
        tagsList,
        categoriesList,
        loading,
        saving,
        toastMessage,
        setView,
        setSelectedTag,
        setSelectedCategory,
        setSearchQuery,
        setSortBy,
        setSortOrder,
        openNoteEditor,
        closeNoteEditor,
        fetchNotes,
        createNote,
        updateNote,
        deleteNote,
        permanentlyDeleteNote,
        restoreNote,
        emptyTrash,
        togglePin,
        toggleFavorite,
        toggleArchive,
        duplicateNote,
        exportNotes,
        importNotes,
        showToast,
        clearToast,
      }}
    >
      {children}
    </NoteContext.Provider>
  );
};

export const useNotes = () => {
  const context = useContext(NoteContext);
  if (!context) {
    throw new Error('useNotes must be used within a NoteProvider');
  }
  return context;
};
