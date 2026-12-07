# DOMCraft - AI Development Guide

## Project Overview

Cross-browser extension (Chrome/Firefox) for DOM manipulation and CSS overrides on webpages.

## Architecture

```
site-adapter/
├── manifest.json          # Extension manifest (WebExtensions API)
├── popup/                 # Popover UI
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── content/               # Content scripts (injected into pages)
│   └── content.js
├── background/            # Service worker
│   └── background.js
└── icons/                 # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Core Features

### 1. DOM Manipulation Rules
- **Hide**: Fade out (0.5s) then set `display: none`
- **Remove**: Fade + scale down (0.5s) then remove from DOM
- **Style**: Apply custom CSS properties
- **Attribute**: Add/update/remove HTML attributes

### 2. URL Matching Scopes
- **Exact**: Single page only (`page:{url}`)
- **Path**: All pages with same path (`path:{origin}{pathname}`)
- **Domain**: Entire website (`domain:{origin}`)
- **Custom**: User-defined glob pattern (`custom:{pattern}`)

### 3. CSS Override
- Global CSS injection via `<style>` tag in document head
- Applied with `data-site-adapter` attribute for tracking

### 4. Auto-Apply System
- Applies rules immediately on page load
- MutationObserver watches for DOM changes (new nodes + attribute changes)
- Reapplies rules 500ms after changes (debounced)
- 5-second fallback if initial apply fails

### 5. Permission System
- Requests host permissions on-demand per domain
- Content scripts inject on all pages via manifest
- Storage API works without host permissions

## Storage Structure

```javascript
{
  "page:https://example.com/page": {
    urlPattern: "exact",
    customPattern: null,
    rules: [
      {
        selector: "#ad-banner",
        action: "hide",
        properties: null,
        attributeName: null,
        attributeValue: null
      },
      {
        selector: ".content",
        action: "style",
        properties: "max-width: 800px;\nmargin: 0 auto;",
        attributeName: null,
        attributeValue: null
      },
      {
        selector: "body",
        action: "attribute",
        properties: null,
        attributeName: "data-theme",
        attributeValue: "dark"
      }
    ],
    globalCSS: "body { background: #f0f0f0; }"
  }
}
```

## Key Files

### popup/popup.js
- Manages UI state and user interactions
- Handles rule CRUD operations
- Saves configuration to storage
- Requests permissions on-demand
- Displays matching configs for current URL
- Tab switching (Elements/CSS)

### content/content.js
- Applies DOM changes to the page
- Manages style injection and attribute tracking
- Auto-applies on page load
- MutationObserver for dynamic content
- Reverts changes before reapplying

### background/background.js
- Service worker for storage management
- Handles cross-tab communication
- Manages configuration retrieval

## UI Components

### Popover Structure
1. **Header**: Title + URL scope selector
2. **Saved Configs**: List of matching configurations with edit/delete
3. **Tabs**: Elements | CSS Override
4. **Elements Tab**: Rule list + rule editor
5. **CSS Tab**: Global CSS textarea
6. **Footer**: Apply/Update button + New Config button + Status

### Color Scheme
- Primary: Aqua (#14b8a6)
- Success: Green (#10b981)
- Error: Red (#dc2626)
- Background: Light gray (#f5f5f5, #f9fafb)

## Rule Actions

### hide
- Sets `display: none` after 0.5s fade
- Marks with `data-site-adapter-hidden` attribute

### remove
- Fades + scales down over 0.5s
- Replaces element with comment node
- Tracked in `appliedAttributes` for cleanup

### style
- Parses CSS properties (semicolon-separated)
- Converts to camelCase for `element.style`
- Applied via `Object.assign()`

### attribute
- If `attributeValue` is empty/null: removes attribute
- Otherwise: sets/updates attribute
- Original values stored for reverting

## MutationObserver Configuration

```javascript
observer.observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['class', 'id', 'style', 'data-theme']
});
```

## Development Rules

### Code Style
- Vanilla JavaScript (no frameworks)
- ES6+ features (async/await, arrow functions, template literals)
- No external dependencies
- Console logging prefixed with "DOMCraft:"

### Browser Compatibility
- Chrome: Manifest V3, service worker
- Firefox: Manifest V3 compatible (gecko settings included)
- Uses `chrome.*` API (Firefox polyfills via WebExtensions)

### Storage Keys
- Format: `{type}:{identifier}`
- Types: `page`, `path`, `domain`, `custom`
- Retrieved via `chrome.storage.local.get(null)` for all entries

### Permission Flow
1. User clicks "Apply Changes"
2. Check if domain permission exists
3. If not, request via `chrome.permissions.request()`
4. User approves → apply changes
5. Future visits auto-apply (permission cached)

### Error Handling
- Invalid selectors: try/catch around `querySelectorAll`
- Storage errors: try/catch around storage operations
- Permission denied: show error status message

## Performance Considerations

- Debounce MutationObserver callbacks (500ms)
- Minimize DOM queries (cache selectors where possible)
- Lazy load content scripts (run_at: document_idle)
- Monitor memory usage with many rules

## Security Considerations

- Validate CSS selectors (prevent XSS)
- Sanitize user input (escapeHtml function)
- No eval() on user content
- CSP compliance
- Permission minimization (on-demand requests)

## Resources

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Firefox Extension Docs](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions)
- [WebExtensions API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API)
- [Manifest V3 Migration](https://developer.chrome.com/docs/extensions/develop/migrate)
