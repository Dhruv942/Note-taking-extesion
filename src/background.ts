import { storage } from './utils/storage';
import { HighlightSaveRequest } from './types';

// Debug: Log when background script loads
console.log('Background script loaded successfully');

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'saveHighlight') {
    handleSaveHighlight(message.data, sendResponse);
    return true; // Keep the message channel open for async response
  }
  
  if (message.action === 'getHighlights') {
    handleGetHighlights(sendResponse);
    return true;
  }
  
  if (message.action === 'deleteHighlight') {
    handleDeleteHighlight(message.id, sendResponse);
    return true;
  }
  
  if (message.action === 'updateHighlight') {
    handleUpdateHighlight(message.id, message.updates, sendResponse);
    return true;
  }
});

async function handleSaveHighlight(data: HighlightSaveRequest, sendResponse: (response: any) => void) {
  try {
    const highlight = await storage.saveHighlight({
      text: data.text,
      url: data.url,
      title: data.title,
      tags: data.tags || [],
      color: data.color
    });
    
    sendResponse({ success: true, highlight });
    
    // Show notification
    chrome.action.setBadgeText({ text: '✓' });
    setTimeout(() => {
      chrome.action.setBadgeText({ text: '' });
    }, 2000);
    
  } catch (error) {
    console.error('Error saving highlight:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    sendResponse({ success: false, error: errorMessage });
  }
}

async function handleGetHighlights(sendResponse: (response: any) => void) {
  try {
    const highlights = await storage.getHighlights();
    sendResponse({ success: true, highlights });
  } catch (error) {
    console.error('Error getting highlights:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    sendResponse({ success: false, error: errorMessage });
  }
}

async function handleDeleteHighlight(id: string, sendResponse: (response: any) => void) {
  try {
    await storage.deleteHighlight(id);
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error deleting highlight:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    sendResponse({ success: false, error: errorMessage });
  }
}

async function handleUpdateHighlight(id: string, updates: any, sendResponse: (response: any) => void) {
  try {
    await storage.updateHighlight(id, updates);
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error updating highlight:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    sendResponse({ success: false, error: errorMessage });
  }
}

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set up initial storage
    storage.getHighlights().then(highlights => {
      if (highlights.length === 0) {
        // Add welcome message
        storage.saveHighlight({
          text: "Welcome to Text Highlighter Pro! Select any text on a webpage and click the save button to start highlighting.",
          url: "chrome-extension://" + chrome.runtime.id,
          title: "Welcome to Text Highlighter Pro",
          tags: ["welcome", "getting-started"]
        });
      }
    });
  }
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // This will open the popup automatically due to manifest configuration
  console.log('Extension icon clicked');
});
