import React, { useState, useEffect } from 'react';
import { Highlight } from '../types';
import { storage } from '../utils/storage';
import { exportHighlights } from '../utils/export';
import { HighlightCard } from './HighlightCard';
import { 
  Search, 
  Download, 
  Trash2, 
  Filter, 
  BookOpen,
  AlertCircle
} from 'lucide-react';

export const Popup: React.FC = () => {
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [filteredHighlights, setFilteredHighlights] = useState<Highlight[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHighlights();
  }, []);

  useEffect(() => {
    filterHighlights();
  }, [highlights, searchTerm, selectedTag]);

  const loadHighlights = async () => {
    try {
      setIsLoading(true);
      const data = await storage.getHighlights();
      setHighlights(data);
      setError(null);
    } catch (err) {
      setError('Failed to load highlights');
      console.error('Error loading highlights:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filterHighlights = () => {
    let filtered = highlights;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(highlight =>
        highlight.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
        highlight.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        highlight.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by tag
    if (selectedTag) {
      filtered = filtered.filter(highlight =>
        highlight.tags.includes(selectedTag)
      );
    }

    setFilteredHighlights(filtered);
  };

  const handleDelete = (id: string) => {
    setHighlights(prev => prev.filter(h => h.id !== id));
  };

  const handleUpdate = (updatedHighlight: Highlight) => {
    setHighlights(prev => 
      prev.map(h => h.id === updatedHighlight.id ? updatedHighlight : h)
    );
  };

  const handleExport = () => {
    exportHighlights(filteredHighlights);
  };

  const handleClearAll = async () => {
    if (confirm('Are you sure you want to delete all highlights? This action cannot be undone.')) {
      try {
        await storage.clearAllHighlights();
        setHighlights([]);
      } catch (error) {
        console.error('Error clearing highlights:', error);
        setError('Failed to clear highlights');
      }
    }
  };

  const getAllTags = (): string[] => {
    const tags = new Set<string>();
    highlights.forEach(highlight => {
      highlight.tags.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  };

  if (isLoading) {
    return (
      <div className="popup-container">
        <div className="loading">
          <BookOpen size={24} className="loading-icon" />
          <p>Loading highlights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="popup-container">
      <div className="popup-header">
        <div className="header-content">
          <BookOpen size={24} className="header-icon" />
          <h1>Text Highlighter Pro</h1>
        </div>
        <div className="header-actions">
          <button
            className="action-btn export-btn"
            onClick={handleExport}
            title="Export highlights"
          >
            <Download size={18} />
          </button>
          {highlights.length > 0 && (
            <button
              className="action-btn clear-btn"
              onClick={handleClearAll}
              title="Clear all highlights"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="error-message">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="search-section">
        <div className="search-container">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search highlights..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {getAllTags().length > 0 && (
        <div className="filter-section">
          <div className="filter-header">
            <Filter size={14} />
            <span>Filter by tag:</span>
          </div>
          <div className="tag-filters">
            <button
              className={`tag-filter ${selectedTag === '' ? 'active' : ''}`}
              onClick={() => setSelectedTag('')}
            >
              All
            </button>
            {getAllTags().map(tag => (
              <button
                key={tag}
                className={`tag-filter ${selectedTag === tag ? 'active' : ''}`}
                onClick={() => setSelectedTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="highlights-section">
        <div className="highlights-header">
          <h2>Highlights ({filteredHighlights.length})</h2>
        </div>

        {filteredHighlights.length === 0 ? (
          <div className="empty-state">
            {highlights.length === 0 ? (
              <>
                <BookOpen size={48} className="empty-icon" />
                <h3>No highlights yet</h3>
                <p>Select text on any webpage and click the extension icon to save highlights!</p>
              </>
            ) : (
              <>
                <Search size={48} className="empty-icon" />
                <h3>No matches found</h3>
                <p>Try adjusting your search terms or filters.</p>
              </>
            )}
          </div>
        ) : (
          <div className="highlights-list">
            {filteredHighlights.map(highlight => (
              <HighlightCard
                key={highlight.id}
                highlight={highlight}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
