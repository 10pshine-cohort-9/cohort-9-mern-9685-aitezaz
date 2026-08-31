import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SearchBar } from '../components/notes/SearchBar';

const mockSetSearchQuery = jest.fn();
const mockSetSortBy = jest.fn();
const mockSetSortOrder = jest.fn();

jest.mock('../context/NoteContext', () => ({
  useNotes: () => ({
    searchQuery: '',
    setSearchQuery: mockSetSearchQuery,
    sortBy: 'updatedAt',
    setSortBy: mockSetSortBy,
    sortOrder: 'desc',
    setSortOrder: mockSetSortOrder,
    selectedTag: null,
    setSelectedTag: jest.fn(),
    selectedCategory: 'All',
    setSelectedCategory: jest.fn(),
  }),
}));

describe('SearchBar Component', () => {
  it('renders search input and view mode buttons', () => {
    const handleViewModeChange = jest.fn();
    render(<SearchBar viewMode="grid" onViewModeChange={handleViewModeChange} />);

    const searchInput = screen.getByPlaceholderText('Search notes by title, content, or tags...');
    expect(searchInput).toBeInTheDocument();

    const listBtn = screen.getByLabelText('List layout');
    fireEvent.click(listBtn);
    expect(handleViewModeChange).toHaveBeenCalledWith('list');
  });
});
