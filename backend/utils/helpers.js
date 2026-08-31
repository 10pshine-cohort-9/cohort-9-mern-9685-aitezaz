const stripHtml = (html = '') => {
  if (typeof html !== 'string') return '';
  return html.replace(/<[^>]*>?/gm, '').trim();
};

const calculateWordCount = (text = '') => {
  const cleanText = stripHtml(text).trim();
  if (!cleanText) return 0;
  return cleanText.split(/\s+/).filter(Boolean).length;
};

const calculateReadingTime = (wordCount = 0) => {
  const wordsPerMinute = 200;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return Math.max(1, minutes);
};

const sanitizeTag = (tag = '') => {
  if (typeof tag !== 'string') return '';
  return tag.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
};

module.exports = {
  stripHtml,
  calculateWordCount,
  calculateReadingTime,
  sanitizeTag,
};
