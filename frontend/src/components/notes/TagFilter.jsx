import React from 'react';
import { useNotes } from '../../context/NoteContext';

export const TagFilter = () => {
  const { tagsList, selectedTag, setSelectedTag } = useNotes();

  if (!tagsList || tagsList.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 scrollbar-none">
      <button
        onClick={() => setSelectedTag(null)}
        className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
          !selectedTag
            ? 'bg-paper-900 text-paper-50 dark:bg-paper-100 dark:text-obsidian-500'
            : 'bg-paper-200 dark:bg-obsidian-300 text-paper-700 dark:text-paper-300 hover:bg-paper-300'
        }`}
      >
        All Tags
      </button>

      {tagsList.map((tag) => {
        const isSelected = selectedTag === tag.name;
        return (
          <button
            key={tag.name}
            onClick={() => setSelectedTag(isSelected ? null : tag.name)}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              isSelected
                ? 'bg-terracotta-500 text-paper-50 shadow-xs'
                : 'bg-paper-200 dark:bg-obsidian-300 text-paper-700 dark:text-paper-300 hover:bg-paper-300'
            }`}
          >
            <span>#{tag.name}</span>
            <span className="text-[10px] opacity-75">({tag.count})</span>
          </button>
        );
      })}
    </div>
  );
};
