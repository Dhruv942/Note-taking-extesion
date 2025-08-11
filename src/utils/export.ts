import { Highlight } from '../types';

export const exportHighlights = (highlights: Highlight[]): void => {
  if (highlights.length === 0) {
    alert('No highlights to export!');
    return;
  }

  const content = formatHighlightsForExport(highlights);
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `highlights-${timestamp}.txt`;

  chrome.downloads.download({
    url: url,
    filename: filename,
    saveAs: true
  }, () => {
    URL.revokeObjectURL(url);
  });
};

const formatHighlightsForExport = (highlights: Highlight[]): string => {
  let content = 'TEXT HIGHLIGHTER PRO - EXPORTED HIGHLIGHTS\n';
  content += '='.repeat(50) + '\n\n';
  content += `Exported on: ${new Date().toLocaleString()}\n`;
  content += `Total highlights: ${highlights.length}\n\n`;

  highlights.forEach((highlight, index) => {
    content += `[${index + 1}] ${highlight.title}\n`;
    content += `URL: ${highlight.url}\n`;
    content += `Date: ${new Date(highlight.timestamp).toLocaleString()}\n`;
    
    if (highlight.tags.length > 0) {
      content += `Tags: ${highlight.tags.join(', ')}\n`;
    }
    
    content += `Text: "${highlight.text}"\n`;
    content += '-'.repeat(40) + '\n\n';
  });

  return content;
};
