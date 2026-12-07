# DOMCraft

Browser extension for customizing webpages with DOM alterations and CSS overrides.

## Features

- Hide or remove elements by CSS selector
- Modify element styles
- Add custom CSS overrides
- Flexible URL matching (page, path, domain, custom)
- Auto-apply on page load
- Works on Chrome and Firefox

## Installation

### Chrome
1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select this directory

### Firefox
1. Open `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select `manifest.json`

## Usage

1. Navigate to any webpage
2. Click the extension icon
3. Choose URL scope (page/path/domain/custom)
4. Add rules:
   - Enter CSS selector
   - Choose action (hide/remove/style)
   - For style: add CSS properties
5. Add global CSS overrides (optional)
6. Click "Apply Changes"

## Examples

### Hide an element
```
Selector: #ads-banner
Action: Hide
```

### Remove element
```
Selector: .popup-modal
Action: Remove
```

### Style element
```
Selector: .content
Action: Style
Properties:
  max-width: 800px;
  margin: 0 auto;
  font-size: 16px;
```

### Global CSS
```css
body {
  background: #1a1a1a;
  color: #fff;
}

.header {
  position: sticky;
  top: 0;
}
```

## Development

See [AGENTS.md](AGENTS.md) for development guide and enhancement ideas.

## License

MIT
