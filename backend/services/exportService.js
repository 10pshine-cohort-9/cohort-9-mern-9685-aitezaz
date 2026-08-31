const Note = require('../models/Note');
const logger = require('../config/logger');
const { BadRequestError, NotFoundError } = require('../utils/errors');
const { stripHtml, sanitizeTag } = require('../utils/helpers');

const exportNotes = async (userId, format = 'json', noteIds = null) => {
  const query = { user: userId, isTrashed: false };
  if (noteIds && Array.isArray(noteIds) && noteIds.length > 0) {
    query._id = { $in: noteIds };
  }

  const notes = await Note.find(query).sort({ isPinned: -1, updatedAt: -1 });

  logger.info({ userId, count: notes.length, format }, 'Exporting notes');

  if (format === 'json') {
    return {
      contentType: 'application/json',
      filename: `notes-export-${Date.now()}.json`,
      data: JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          totalNotes: notes.length,
          notes: notes.map((n) => ({
            title: n.title,
            content: n.content,
            richContent: n.richContent,
            tags: n.tags,
            category: n.category,
            color: n.color,
            isPinned: n.isPinned,
            isFavorite: n.isFavorite,
            createdAt: n.createdAt,
            updatedAt: n.updatedAt,
          })),
        },
        null,
        2
      ),
    };
  }

  if (format === 'markdown') {
    let mdContent = `# Notes Export\nExported on: ${new Date().toLocaleDateString()}\n\n`;
    notes.forEach((n, idx) => {
      mdContent += `## ${idx + 1}. ${n.title}\n`;
      if (n.tags && n.tags.length > 0) {
        mdContent += `*Tags: ${n.tags.map((t) => `#${t}`).join(' ')}*\n`;
      }
      mdContent += `*Category: ${n.category || 'General'} | Updated: ${new Date(n.updatedAt).toLocaleDateString()}*\n\n`;
      mdContent += `${n.content || stripHtml(n.richContent) || 'No content'}\n\n`;
      mdContent += `---\n\n`;
    });

    return {
      contentType: 'text/markdown',
      filename: `notes-export-${Date.now()}.md`,
      data: mdContent,
    };
  }

  if (format === 'text') {
    let textContent = `NOTES EXPORT\nDate: ${new Date().toLocaleString()}\nTotal: ${notes.length}\n========================================\n\n`;
    notes.forEach((n, idx) => {
      textContent += `[${idx + 1}] ${n.title.toUpperCase()}\n`;
      textContent += `Tags: ${(n.tags || []).join(', ') || 'None'}\n`;
      textContent += `Category: ${n.category || 'General'}\n`;
      textContent += `Date: ${new Date(n.updatedAt).toLocaleString()}\n`;
      textContent += `----------------------------------------\n`;
      textContent += `${n.content || stripHtml(n.richContent) || 'No content'}\n\n`;
      textContent += `========================================\n\n`;
    });

    return {
      contentType: 'text/plain',
      filename: `notes-export-${Date.now()}.txt`,
      data: textContent,
    };
  }

  if (format === 'html') {
    let htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Notes Export</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #FBF9F5; color: #1C1917; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
    h1 { color: #C85A32; border-bottom: 2px solid #E5DFD5; padding-bottom: 12px; }
    .note-card { background: #FFFFFF; border: 1px solid #E5DFD5; border-radius: 8px; padding: 24px; margin-bottom: 24px; box-shadow: 0 2px 4px rgba(0,0,0,0.04); }
    .note-title { color: #2E473B; margin-top: 0; }
    .meta { font-size: 0.85rem; color: #78716C; margin-bottom: 16px; }
    .tag { display: inline-block; background: #F3EFE6; color: #C85A32; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; margin-right: 4px; }
    .content { margin-top: 12px; }
  </style>
</head>
<body>
  <h1>Notes Workspace Export</h1>
  <p class="meta">Exported on ${new Date().toLocaleString()} | Total Notes: ${notes.length}</p>
`;
    notes.forEach((n) => {
      htmlContent += `  <div class="note-card">
    <h2 class="note-title">${n.title}</h2>
    <div class="meta">
      Category: <strong>${n.category || 'General'}</strong> | Updated: ${new Date(n.updatedAt).toLocaleDateString()}
      ${n.tags && n.tags.length > 0 ? `<div>${n.tags.map((t) => `<span class="tag">#${t}</span>`).join('')}</div>` : ''}
    </div>
    <div class="content">${n.richContent || `<p>${n.content || 'No content'}</p>`}</div>
  </div>\n`;
    });
    htmlContent += `</body>\n</html>`;

    return {
      contentType: 'text/html',
      filename: `notes-export-${Date.now()}.html`,
      data: htmlContent,
    };
  }

  throw new BadRequestError('Unsupported export format requested');
};

const importNotes = async (userId, importedData) => {
  let notesToCreate = [];

  if (Array.isArray(importedData)) {
    notesToCreate = importedData;
  } else if (importedData && Array.isArray(importedData.notes)) {
    notesToCreate = importedData.notes;
  } else if (importedData && typeof importedData === 'object') {
    notesToCreate = [importedData];
  } else {
    throw new BadRequestError('Invalid import data format');
  }

  if (notesToCreate.length === 0) {
    throw new BadRequestError('No valid notes found to import');
  }

  const sanitizedNotes = notesToCreate.map((item) => ({
    user: userId,
    title: item.title ? String(item.title).slice(0, 200) : 'Imported Note',
    content: item.content || stripHtml(item.richContent) || '',
    richContent: item.richContent || `<p>${item.content || ''}</p>`,
    tags: Array.isArray(item.tags) ? item.tags.map(sanitizeTag).filter(Boolean) : [],
    category: item.category || 'Imported',
    color: ['warm-stone', 'terracotta', 'forest-sage', 'ochre-amber', 'olive-slate', 'warm-sand', 'espresso'].includes(item.color)
      ? item.color
      : 'warm-stone',
    isPinned: Boolean(item.isPinned),
    isFavorite: Boolean(item.isFavorite),
    isArchived: false,
    isTrashed: false,
  }));

  const inserted = await Note.insertMany(sanitizedNotes);

  logger.info({ userId, count: inserted.length }, 'Successfully imported notes');
  return { message: `Successfully imported ${inserted.length} notes`, count: inserted.length, notes: inserted };
};

module.exports = {
  exportNotes,
  importNotes,
};
