import { HighlightSaveRequest } from './types';
import './content.css';

class TextHighlighter {
  private isActive = false;
  private selectedText = '';
  private saveButton: HTMLDivElement | null = null;

  constructor() {
    this.init();
  }

  private init(): void {
    
    document.addEventListener('mouseup', this.handleTextSelection.bind(this));
    document.addEventListener('keyup', this.handleTextSelection.bind(this));
    
    // Listen for messages from popup/background
    chrome.runtime.onMessage.addListener(this.handleMessage.bind(this));
    
    // Create save button (initially hidden)
    this.createSaveButton();
  }

  private handleTextSelection(): void {
    const selection = window.getSelection();
    
    if (!selection || selection.toString().trim() === '') {
      this.hideSaveButton();
      return;
    }

    const selectedText = selection.toString().trim();
    
    // Only show save button if text is meaningful (more than 3 characters)
    if (selectedText.length > 3) {
      this.selectedText = selectedText;
      this.showSaveButton(selection);
    } else {
      this.hideSaveButton();
    }
  }

  private createSaveButton(): void {
    this.saveButton = document.createElement('div');
    this.saveButton.className = 'text-highlighter-save-btn';
    this.saveButton.innerHTML = `
      <div class="save-btn-content">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
          <polyline points="17,21 17,13 7,13 7,21"></polyline>
          <polyline points="7,3 7,8 15,8"></polyline>
        </svg>
        <span>Save Highlight</span>
      </div>
    `;
    
    this.saveButton.addEventListener('click', this.saveHighlight.bind(this));
    document.body.appendChild(this.saveButton);
  }

  private showSaveButton(selection: Selection): void {
    if (!this.saveButton) return;

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    
    // Position the button near the selection
    const buttonRect = this.saveButton.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    let left = rect.left + window.scrollX;
    let top = rect.bottom + window.scrollY + 10;
    
    // Adjust position if button would go off screen
    if (left + buttonRect.width > viewportWidth) {
      left = viewportWidth - buttonRect.width - 10;
    }
    
    if (top + buttonRect.height > viewportHeight + window.scrollY) {
      top = rect.top + window.scrollY - buttonRect.height - 10;
    }
    
    this.saveButton.style.left = `${left}px`;
    this.saveButton.style.top = `${top}px`;
    this.saveButton.style.display = 'block';
    this.saveButton.style.opacity = '1';
  }

  private hideSaveButton(): void {
    if (this.saveButton) {
      this.saveButton.style.opacity = '0';
      setTimeout(() => {
        if (this.saveButton) {
          this.saveButton.style.display = 'none';
        }
      }, 200);
    }
  }

  private async saveHighlight(): Promise<void> {
    if (!this.selectedText) return;

    try {
      const highlightData: HighlightSaveRequest = {
        text: this.selectedText,
        url: window.location.href,
        title: this.getPageTitle(),
        tags: []
      };

      // Send message to background script to save
      const response = await chrome.runtime.sendMessage({
        action: 'saveHighlight',
        data: highlightData
      });

      if (response.success) {
        this.showNotification('Highlight saved successfully!', 'success');
        this.hideSaveButton();
        this.selectedText = '';
      } else {
        this.showNotification('Failed to save highlight', 'error');
      }
    } catch (error) {
      console.error('Error saving highlight:', error);
      this.showNotification('Error saving highlight', 'error');
    }
  }

  private getPageTitle(): string {
    const title = document.title || window.location.hostname;
    return title.length > 50 ? title.substring(0, 50) + '...' : title;
  }

  private showNotification(message: string, type: 'success' | 'error'): void {
    const notification = document.createElement('div');
    notification.className = `text-highlighter-notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
      notification.style.opacity = '1';
      notification.style.transform = 'translateY(0)';
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transform = 'translateY(-20px)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 200);
    }, 3000);
  }

  private handleMessage(message: any, sender: any, sendResponse: any): void {
    if (message.action === 'getSelectedText') {
      sendResponse({ text: this.selectedText });
    }
  }
}

// Initialize the highlighter when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new TextHighlighter();
  });
} else {
  new TextHighlighter();
}
