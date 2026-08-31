import React, { useState } from 'react';
import { useNotes } from '../../context/NoteContext';
import { Modal } from '../common/Modal';
import {
  Download,
  Upload,
  FileJson,
  FileCode,
  FileText,
  Globe,
  Loader2,
  Check,
} from 'lucide-react';

export const ExportImportModal = ({ isOpen, onClose }) => {
  const { exportNotes, importNotes, notes } = useNotes();
  const [selectedFormat, setSelectedFormat] = useState('json');
  const [activeTab, setActiveTab] = useState('export');
  const [importJsonText, setImportJsonText] = useState('');
  const [loading, setLoading] = useState(false);
  const [importStatus, setImportStatus] = useState(null);

  const formats = [
    { id: 'json', label: 'JSON Backup', desc: 'Full metadata, rich formatting, tags & settings', icon: FileJson },
    { id: 'markdown', label: 'Markdown (.md)', desc: 'Clean headings, lists and tags for Obsidian/Notion', icon: FileCode },
    { id: 'text', label: 'Plain Text (.txt)', desc: 'Readable plain text format for any device', icon: FileText },
    { id: 'html', label: 'Styled HTML (.html)', desc: 'Styled standalone web document for viewing or printing', icon: Globe },
  ];

  const handleExport = async () => {
    setLoading(true);
    await exportNotes(selectedFormat);
    setLoading(false);
    onClose();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        setImportJsonText(text);
      } catch (err) {
        setImportStatus({ type: 'error', message: 'Failed to read file content' });
      }
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = async (e) => {
    e.preventDefault();
    if (!importJsonText.trim()) {
      setImportStatus({ type: 'error', message: 'Please provide valid note data to import' });
      return;
    }

    setLoading(true);
    setImportStatus(null);

    try {
      let parsed;
      try {
        parsed = JSON.parse(importJsonText);
      } catch (jsonErr) {
        parsed = [
          {
            title: 'Imported Document',
            content: importJsonText,
            richContent: `<p>${importJsonText.replace(/\n/g, '<br/>')}</p>`,
            category: 'Imported',
            tags: ['import'],
          },
        ];
      }

      await importNotes(parsed);
      setImportStatus({ type: 'success', message: 'Notes imported successfully!' });
      setImportJsonText('');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setImportStatus({ type: 'error', message: err.message || 'Import failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export & Import Workspace">
      <div className="space-y-5">
        {}
        <div className="flex border-b border-paper-300 dark:border-obsidian-100">
          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'export'
                ? 'border-terracotta-500 text-terracotta-600 dark:text-terracotta-400'
                : 'border-transparent text-paper-500 hover:text-paper-800 dark:hover:text-paper-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Notes ({notes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('import')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'import'
                ? 'border-terracotta-500 text-terracotta-600 dark:text-terracotta-400'
                : 'border-transparent text-paper-500 hover:text-paper-800 dark:hover:text-paper-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Notes</span>
          </button>
        </div>

        {activeTab === 'export' ? (
          <div className="space-y-4">
            <p className="text-xs text-paper-600 dark:text-paper-400">
              Select the desired output format to download your notes.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {formats.map((fmt) => {
                const Icon = fmt.icon;
                const isSelected = selectedFormat === fmt.id;
                return (
                  <div
                    key={fmt.id}
                    onClick={() => setSelectedFormat(fmt.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-terracotta-500 bg-terracotta-50 dark:bg-terracotta-900/20 shadow-xs'
                        : 'border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 hover:border-paper-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-terracotta-600' : 'text-paper-500'}`} />
                      <span className="text-xs font-bold text-paper-900 dark:text-paper-100">{fmt.label}</span>
                    </div>
                    <p className="text-[11px] text-paper-500 leading-tight">{fmt.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleExport}
                disabled={loading || notes.length === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-terracotta-500 hover:bg-terracotta-600 text-paper-50 text-xs font-semibold shadow-warm-sm hover:shadow-warm-md transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                <span>Download Export File</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleImportSubmit} className="space-y-4">
            {importStatus && (
              <div
                className={`p-2.5 rounded-lg text-xs font-medium ${
                  importStatus.type === 'success'
                    ? 'bg-forest-50 text-forest-800 dark:bg-forest-900/30 dark:text-forest-200 border border-forest-300'
                    : 'bg-terracotta-50 text-terracotta-800 dark:bg-terracotta-900/30 dark:text-terracotta-200 border border-terracotta-300'
                }`}
              >
                {importStatus.message}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-2">
                Upload File (.json, .md, .txt)
              </label>
              <input
                type="file"
                accept=".json,.md,.txt"
                onChange={handleFileUpload}
                className="w-full text-xs text-paper-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-forest-50 file:text-forest-700 hover:file:bg-forest-100 dark:file:bg-forest-900/30 dark:file:text-forest-300 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-paper-700 dark:text-paper-300 uppercase tracking-wider mb-1">
                Or Paste JSON / Raw Text Content
              </label>
              <textarea
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder='[{"title": "My Note", "content": "Note content..."}]'
                rows={6}
                className="w-full p-3 rounded-lg border border-paper-300 dark:border-obsidian-100 bg-paper-50 dark:bg-obsidian-200 text-paper-900 dark:text-paper-100 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                disabled={loading || !importJsonText.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-forest-500 hover:bg-forest-600 text-paper-50 text-xs font-semibold shadow-warm-sm hover:shadow-warm-md transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                <span>Import Notes</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
