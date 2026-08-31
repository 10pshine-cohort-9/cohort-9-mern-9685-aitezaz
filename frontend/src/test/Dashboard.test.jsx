import React from 'react';
import { render, screen } from '@testing-library/react';
import { Dashboard } from '../components/dashboard/Dashboard';

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Jane Doe', email: 'jane@example.com', avatarColor: '#C85A32' },
    stats: { activeNotes: 5, pinnedNotes: 2, archivedNotes: 1, trashedNotes: 0 },
    logout: jest.fn(),
  }),
}));

jest.mock('../context/ThemeContext', () => ({
  useTheme: () => ({
    theme: 'light',
    toggleTheme: jest.fn(),
  }),
}));

jest.mock('../context/NoteContext', () => ({
  useNotes: () => ({
    notes: [],
    loading: false,
    view: 'all',
    searchQuery: '',
    selectedTag: null,
    selectedCategory: 'All',
    tagsList: [],
    categoriesList: [],
    toastMessage: null,
    clearToast: jest.fn(),
    openNoteEditor: jest.fn(),
  }),
}));

describe('Dashboard Component', () => {
  it('renders dashboard with navbar brand and active view title', () => {
    render(<Dashboard />);

    expect(screen.getByText('Notes')).toBeInTheDocument();
    expect(screen.getByText('All Notes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /New Note/i })).toBeInTheDocument();
  });
});
