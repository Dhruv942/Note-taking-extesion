import { Highlight, StorageData } from '../types';

const STORAGE_KEY = 'textHighlighterData';

export const storage = {
  async getHighlights(): Promise<Highlight[]> {
    try {
      const result = await chrome.storage.local.get(STORAGE_KEY);
      const data: StorageData = result[STORAGE_KEY] || { highlights: [] };
      return data.highlights.sort((a, b) => b.timestamp - a.timestamp);
    } catch (error) {
      console.error('Error getting highlights:', error);
      return [];
    }
  },

  async saveHighlight(highlight: Omit<Highlight, 'id' | 'timestamp'>): Promise<Highlight> {
    try {
      const newHighlight: Highlight = {
        ...highlight,
        id: generateId(),
        timestamp: Date.now()
      };

      const highlights = await this.getHighlights();
      highlights.unshift(newHighlight);

      await chrome.storage.local.set({
        [STORAGE_KEY]: { highlights }
      });

      return newHighlight;
    } catch (error) {
      console.error('Error saving highlight:', error);
      throw error;
    }
  },

  async deleteHighlight(id: string): Promise<void> {
    try {
      const highlights = await this.getHighlights();
      const filteredHighlights = highlights.filter(h => h.id !== id);

      await chrome.storage.local.set({
        [STORAGE_KEY]: { highlights: filteredHighlights }
      });
    } catch (error) {
      console.error('Error deleting highlight:', error);
      throw error;
    }
  },

  async updateHighlight(id: string, updates: Partial<Highlight>): Promise<void> {
    try {
      const highlights = await this.getHighlights();
      const index = highlights.findIndex(h => h.id === id);
      
      if (index !== -1) {
        highlights[index] = { ...highlights[index], ...updates };
        await chrome.storage.local.set({
          [STORAGE_KEY]: { highlights }
        });
      }
    } catch (error) {
      console.error('Error updating highlight:', error);
      throw error;
    }
  },

  async clearAllHighlights(): Promise<void> {
    try {
      await chrome.storage.local.remove(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing highlights:', error);
      throw error;
    }
  }
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
