import api from './api';

export const notesApi = {
  getNotes: async (params = {}) => {
    const response = await api.get('/notes', { params });
    return response.data;
  },

  getNoteById: async (id) => {
    const response = await api.get(`/notes/${id}`);
    return response.data;
  },

  createNote: async (noteData) => {
    const response = await api.post('/notes', noteData);
    return response.data;
  },

  updateNote: async (id, updateData) => {
    const response = await api.put(`/notes/${id}`, updateData);
    return response.data;
  },

  deleteNote: async (id) => {
    const response = await api.delete(`/notes/${id}`);
    return response.data;
  },

  permanentlyDeleteNote: async (id) => {
    const response = await api.delete(`/notes/${id}/permanent`);
    return response.data;
  },

  restoreNote: async (id) => {
    const response = await api.patch(`/notes/${id}/restore`);
    return response.data;
  },

  emptyTrash: async () => {
    const response = await api.delete('/notes/trash/empty');
    return response.data;
  },

  togglePin: async (id) => {
    const response = await api.patch(`/notes/${id}/pin`);
    return response.data;
  },

  toggleFavorite: async (id) => {
    const response = await api.patch(`/notes/${id}/favorite`);
    return response.data;
  },

  toggleArchive: async (id) => {
    const response = await api.patch(`/notes/${id}/archive`);
    return response.data;
  },

  duplicateNote: async (id) => {
    const response = await api.post(`/notes/${id}/duplicate`);
    return response.data;
  },

  getTags: async () => {
    const response = await api.get('/meta/tags');
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/meta/categories');
    return response.data;
  },

  exportNotes: async (format = 'json', ids = null) => {
    const params = { format };
    if (ids && ids.length > 0) {
      params.ids = ids.join(',');
    }
    const response = await api.get('/data/export', {
      params,
      responseType: 'blob',
    });
    return response;
  },

  importNotes: async (payload) => {
    const response = await api.post('/data/import', payload);
    return response.data;
  },
};
