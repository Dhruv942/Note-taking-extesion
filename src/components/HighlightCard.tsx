import React, { useState } from 'react';
import { Highlight } from '../types';
import { storage } from '../utils/storage';
import { Trash2, Edit3, Tag, ExternalLink, Calendar } from 'lucide-react';

interface HighlightCardProps {
  highlight: Highlight;
  onDelete: (id: string) => void;
  onUpdate: (highlight: Highlight) => void;
}

export const HighlightCard: React.FC<HighlightCardProps> = ({
  highlight,
  onDelete,
  onUpdate
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTags, setEditedTags] = useState(highlight.tags.join(', '));

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this highlight?')) {
      try {
        await storage.deleteHighlight(highlight.id);
        onDelete(highlight.id);
      } catch (error) {
        console.error('Error deleting highlight:', error);
      }
    }
  };

  const handleSaveTags = async () => {
    const newTags = editedTags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    try {
      await storage.updateHighlight(highlight.id, { tags: newTags });
      onUpdate({ ...highlight, tags: newTags });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating tags:', error);
    }
  };

  const openUrl = () => {
    chrome.tabs.create({ url: highlight.url });
  };

  return (
    <div className="highlight-card">
      <div className="highlight-header">
        <h3 className="highlight-title" title={highlight.title}>
          {highlight.title}
        </h3>
        <div className="highlight-actions">
          <button
            className="action-btn edit-btn"
            onClick={() => setIsEditing(!isEditing)}
            title="Edit tags"
          >
            <Edit3 size={16} />
          </button>
          <button
            className="action-btn delete-btn"
            onClick={handleDelete}
            title="Delete highlight"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="highlight-content">
        <p className="highlight-text">{highlight.text}</p>
      </div>

      <div className="highlight-meta">
        <div className="meta-item">
          <Calendar size={14} />
          <span>{new Date(highlight.timestamp).toLocaleDateString()}</span>
        </div>
        
        <button className="meta-item link-btn" onClick={openUrl}>
          <ExternalLink size={14} />
          <span>Open Page</span>
        </button>
      </div>

      <div className="highlight-tags">
        <div className="tags-header">
          <Tag size={14} />
          <span>Tags:</span>
        </div>
        
        {isEditing ? (
          <div className="tags-edit">
            <input
              type="text"
              value={editedTags}
              onChange={(e) => setEditedTags(e.target.value)}
              placeholder="Enter tags separated by commas"
              className="tags-input"
            />
            <div className="tags-actions">
              <button className="save-btn" onClick={handleSaveTags}>
                Save
              </button>
              <button 
                className="cancel-btn" 
                onClick={() => {
                  setEditedTags(highlight.tags.join(', '));
                  setIsEditing(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="tags-display">
            {highlight.tags.length > 0 ? (
              highlight.tags.map((tag, index) => (
                <span key={index} className="tag">
                  {tag}
                </span>
              ))
            ) : (
              <span className="no-tags">No tags</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
