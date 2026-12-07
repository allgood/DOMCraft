# Installation Guide

## Quick Start

### 1. Generate Icons

Open `generate-icons.html` in your browser and download all three icon sizes:
- icon16.png
- icon48.png
- icon128.png

Move them to the `icons/` directory.

### 2. Install in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `site-adapter` directory
5. Extension should appear in the list

### 3. Install in Firefox

1. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select `manifest.json` from the `site-adapter` directory
4. Extension should appear in the list

**Note:** Firefox temporary add-ons are removed when you close the browser.

## Testing

1. Open `test-page.html` in your browser
2. Click the DOMCraft extension icon
3. Try these test scenarios:

### Test 1: Hide Ad Banner
- Click "+ Add Rule"
- Selector: `#ad-banner`
- Action: Hide element
- Click "Save"
- Click "Apply Changes"
- The red ad banner should disappear

### Test 2: Remove Popup
- Click "+ Add Rule"
- Selector: `.popup-modal`
- Action: Remove element
- Click "Save"
- Click "Apply Changes"
- The popup modal should be removed

### Test 3: Style Content
- Click "+ Add Rule"
- Selector: `.content`
- Action: Modify styles
- Properties:
  ```
  max-width: 600px;
  margin: 20px auto;
  background: #fff3cd;
  ```
- Click "Save"
- Click "Apply Changes"
- The content area should be styled

### Test 4: Global CSS
- Switch to "CSS Override" tab
- Add:
  ```css
  body {
    background: #1a1a1a !important;
    color: #fff !important;
  }
  ```
- Click "Save CSS"
- Click "Apply Changes"
- The entire page should have dark theme

### Test 5: URL Scopes
- Change "Apply to" dropdown
- Try "Entire site" to apply to all pages on the domain
- Reload the page - changes should persist

## Troubleshooting

### Extension not loading
- Check browser console for errors
- Verify manifest.json is valid
- Ensure all files are in correct locations

### Changes not applying
- Open browser console (F12)
- Check for "DOMCraft" error messages
- Verify CSS selectors are valid
- Try reloading the page

### Icons not showing
- Ensure PNG files are in `icons/` directory
- File names must match: icon16.png, icon48.png, icon128.png
- Reload extension after adding icons

## Development

### Making Changes

1. Edit the source files
2. Go to `chrome://extensions/` or `about:debugging`
3. Click the reload button on the extension
4. Test your changes

### Debugging

- **Popup UI**: Right-click extension icon → "Inspect popup"
- **Content Script**: Open DevTools on the page → Console
- **Background Script**: Click "Service Worker" link in extensions page

### Testing Custom Patterns

For custom URL patterns, use these formats:
- `*.example.com/*` - All subdomains
- `example.com/path/*` - Specific path
- `*://*.example.com/*` - All protocols and subdomains

## Publishing

### Chrome Web Store

1. Create a ZIP file of the extension (excluding test files)
2. Go to [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole)
3. Pay $5 one-time developer fee
4. Upload ZIP file
5. Fill in store listing details
6. Submit for review (1-3 business days)

### Firefox Add-ons (AMO)

1. Create a ZIP file of the extension
2. Go to [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/)
3. Create an account
4. Submit your add-on
5. Fill in details and upload ZIP
6. Submit for review (1-7 business days)

## File Structure

```
site-adapter/
├── manifest.json          # Extension configuration
├── popup/                 # Popover UI
│   ├── popup.html        # UI structure
│   ├── popup.css         # UI styles
│   └── popup.js          # UI logic
├── content/               # Page injection
│   └── content.js        # DOM manipulation
├── background/            # Background tasks
│   └── background.js     # Service worker
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── test-page.html         # Test page (optional)
├── generate-icons.html    # Icon generator (optional)
├── README.md              # User documentation
└── AGENTS.md              # Developer guide
```

## Next Steps

See [AGENTS.md](AGENTS.md) for enhancement ideas and development roadmap.
