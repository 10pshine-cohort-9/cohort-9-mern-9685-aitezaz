import React, { useState, useEffect } from 'react';
import { useNotes } from '../../context/NoteContext';
import { useDebounce } from '../../hooks/useDebounce';
import { Search, X, SlidersHorizontal, LayoutGrid, List } from 'lucide-react';

export const SearchBar = ({ viewMode, onViewModeChange }) => {
  const {
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    selectedTag,
    setSelectedTag,
    selectedCategory,
    setSelectedCategory,
  } = useNotes();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const debouncedSearch = useDebounce(localSearch, 300);

  useEffect(() => {
    setSearchQuery(debouncedSearch);
  }, [debouncedSearch, setSearchQuery]);

  const handleClearSearch = () => {
    setLocalSearch('');
    setSearchQuery('');
  };

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
      {}
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-paper-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search notes by title, content, or tags..."
          className="w-full pl-10 pr-9 py-2 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 text-paper-900 dark:text-paper-100 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta-500 transition-all placeholder:text-paper-400"
        />
        {localSearch && (
          <button
            onClick={handleClearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-paper-400 hover:text-paper-700 dark:hover:text-paper-200"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {}
      <div className="flex items-center gap-2">
        {}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 text-xs font-medium text-paper-700 dark:text-paper-300">
          <SlidersHorizontal className="w-3.5 h-3.5 text-paper-500" />
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="bg-transparent border-none text-xs focus:outline-none cursor-pointer pr-1"
          >
            <option value="updatedAt-desc">Recently Updated</option>
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="title-asc">Title (A to Z)</option>
            <option value="title-desc">Title (Z to A)</option>
            <option value="wordCount-desc">Longest Notes</option>
          </select>
        </div>

        {}
        <div className="flex items-center rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-300 p-0.5">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-paper-200 dark:bg-obsidian-100 text-terracotta-600 dark:text-terracotta-400 shadow-xs'
                : 'text-paper-500 hover:text-paper-800 dark:hover:text-paper-200'
            }`}
            title="Grid View"
            aria-label="Grid layout"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-paper-200 dark:bg-obsidian-100 text-terracotta-600 dark:text-terracotta-400 shadow-xs'
                : 'text-paper-500 hover:text-paper-800 dark:hover:text-paper-200'
            }`}
            title="List View"
            aria-label="List layout"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {}
      {(selectedTag || selectedCategory !== 'All') && (
        <div className="w-full flex items-center gap-2 pt-1">
          <span className="text-xs text-paper-500">Active filter:</span>
          {selectedTag && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-forest-100 dark:bg-forest-900/40 text-forest-800 dark:text-forest-200 text-xs font-medium">
              #{selectedTag}
              <button onClick={() => setSelectedTag(null)} className="hover:text-forest-950 dark:hover:text-forest-100">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {selectedCategory !== 'All' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-ochre-100 dark:bg-ochre-900/40 text-ochre-800 dark:text-ochre-200 text-xs font-medium">
              Folder: {selectedCategory}
              <button onClick={() => setSelectedCategory('All')} className="hover:text-ochre-950 dark:hover:text-ochre-100">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
