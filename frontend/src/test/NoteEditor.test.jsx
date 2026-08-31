import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NoteEditor } from '../components/notes/NoteEditor';

const mockCloseNoteEditor = jest.fn();
const mockCreateNote = jest.fn();
const mockUpdateNote = jest.fn();

jest.mock('../context/NoteContext', () => ({
  useNotes: () => ({
    activeNote: null,
    isEditorOpen: true,
    closeNoteEditor: mockCloseNoteEditor,
    createNote: mockCreateNote,
    updateNote: mockUpdateNote,
    saving: false,
  }),
}));

describe('NoteEditor Component', () => {
  it('renders editor title input and rich text container', () => {
    render(<NoteEditor />);

    expect(screen.getByPlaceholderText('Note title...')).toBeInTheDocument();
    expect(screen.getByTestId('rich-editor')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Save Note/i })).toBeInTheDocument();
  });

  it('triggers createNote when save button is clicked for a new note', () => {
    render(<NoteEditor />);

    const titleInput = screen.getByPlaceholderText('Note title...');
    fireEvent.change(titleInput, { target: { value: 'My New Note' } });

    const saveButton = screen.getByRole('button', { name: /Save Note/i });
    fireEvent.click(saveButton);

    expect(mockCreateNote).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'My New Note',
      })
    );
  });
});
