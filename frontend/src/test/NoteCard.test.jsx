import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NoteCard } from '../components/notes/NoteCard';

const mockTogglePin = jest.fn();
const mockOpenNoteEditor = jest.fn();

jest.mock('../context/NoteContext', () => ({
  useNotes: () => ({
    openNoteEditor: mockOpenNoteEditor,
    togglePin: mockTogglePin,
    toggleFavorite: jest.fn(),
    toggleArchive: jest.fn(),
    softDeleteNote: jest.fn(),
    restoreNote: jest.fn(),
    permanentlyDeleteNote: jest.fn(),
    duplicateNote: jest.fn(),
    setSelectedTag: jest.fn(),
    view: 'all',
  }),
}));

describe('NoteCard Component', () => {
  const sampleNote = {
    _id: 'note-101',
    title: 'Architecture Review',
    content: 'Reviewing microservice boundaries and API contracts.',
    tags: ['architecture', 'backend'],
    category: 'Engineering',
    color: 'terracotta',
    isPinned: false,
    isFavorite: false,
    isArchived: false,
    isTrashed: false,
    wordCount: 7,
    readingTime: 1,
    updatedAt: new Date().toISOString(),
  };

  it('renders note title, tags, and reading time correctly', () => {
    render(<NoteCard note={sampleNote} />);

    expect(screen.getByText('Architecture Review')).toBeInTheDocument();
    expect(screen.getByText('#architecture')).toBeInTheDocument();
    expect(screen.getByText('#backend')).toBeInTheDocument();
    expect(screen.getByText('1 min read')).toBeInTheDocument();
  });

  it('calls togglePin when pin button is clicked', () => {
    render(<NoteCard note={sampleNote} />);

    const pinButton = screen.getByLabelText('Toggle pin');
    fireEvent.click(pinButton);

    expect(mockTogglePin).toHaveBeenCalledWith('note-101');
  });

  it('opens note editor on card click', () => {
    render(<NoteCard note={sampleNote} />);

    const card = screen.getByTestId('note-card');
    fireEvent.click(card);

    expect(mockOpenNoteEditor).toHaveBeenCalledWith(sampleNote);
  });
});
