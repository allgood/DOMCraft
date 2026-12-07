// Content script - applies DOM changes to the page

let appliedStyles = null;
let appliedAttributes = [];

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'APPLY_CHANGES') {
    applyChanges(message.config);
    sendResponse({ success: true });
  }
  return true;
});

function applyChanges(config) {
  // Remove previously applied styles
  if (appliedStyles) {
    appliedStyles.remove();
    appliedStyles = null;
  }
  
  // Revert removed elements
  appliedAttributes.forEach(({ element, attributeName, originalValue, isComment }) => {
    if (isComment) {
      // Restore element from comment placeholder
      if (element.nodeType === Node.COMMENT_NODE && element.textContent === 'site-adapter-removed') {
        // Can't restore original element, just remove the comment
        element.remove();
      }
    } else if (originalValue === null) {
      element.removeAttribute(attributeName);
    } else {
      element.setAttribute(attributeName, originalValue);
    }
  });
  appliedAttributes = [];
  
  // Apply rules
  if (config.rules && config.rules.length > 0) {
    config.rules.forEach(rule => {
      try {
        const elements = document.querySelectorAll(rule.selector);
        
        elements.forEach(el => {
          switch (rule.action) {
            case 'hide':
              // Add flash effect before hiding
              el.style.transition = 'opacity 0.5s ease';
              el.style.opacity = '0';
              setTimeout(() => {
                el.style.display = 'none';
                el.setAttribute('data-site-adapter-hidden', 'true');
              }, 500);
              break;
              
            case 'remove':
              // Add flash effect before removing
              el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
              el.style.opacity = '0';
              el.style.transform = 'scale(0.9)';
              setTimeout(() => {
                const placeholder = document.createComment('site-adapter-removed');
                el.replaceWith(placeholder);
                // Store reference for reverting
                appliedAttributes.push({
                  element: placeholder,
                  attributeName: 'data-site-adapter-removed',
                  originalValue: null,
                  isComment: true
                });
              }, 500);
              break;
              
            case 'style':
              if (rule.properties) {
                const styles = parseCSSProperties(rule.properties);
                Object.assign(el.style, styles);
              }
              break;
              
            case 'attribute':
              if (rule.attributeName) {
                // Store original value for reverting
                const originalValue = el.getAttribute(rule.attributeName);
                appliedAttributes.push({
                  element: el,
                  attributeName: rule.attributeName,
                  originalValue: originalValue
                });
                
                if (rule.attributeValue !== null && rule.attributeValue !== undefined && rule.attributeValue !== '') {
                  // Add or update attribute
                  el.setAttribute(rule.attributeName, rule.attributeValue);
                } else {
                  // Remove attribute
                  el.removeAttribute(rule.attributeName);
                }
              }
              break;
          }
        });
      } catch (error) {
        console.error('DOMCraft: Error applying rule', rule, error);
      }
    });
  }
  
  // Apply global CSS
  if (config.globalCSS && config.globalCSS.trim()) {
    appliedStyles = document.createElement('style');
    appliedStyles.textContent = config.globalCSS;
    appliedStyles.setAttribute('data-site-adapter', 'true');
    document.head.appendChild(appliedStyles);
  }
}

function parseCSSProperties(cssText) {
  const styles = {};
  const lines = cssText.split(';');
  
  lines.forEach(line => {
    const parts = line.split(':');
    if (parts.length === 2) {
      const property = parts[0].trim();
      const value = parts[1].trim();
      
      if (property && value) {
        // Convert CSS property to camelCase
        const camelCase = property.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase());
        styles[camelCase] = value;
      }
    }
  });
  
  return styles;
}

// Auto-apply on page load with MutationObserver
let autoApplyTimeout = null;
let fallbackTimeout = null;
let observer = null;
let hasApplied = false;

async function autoApply() {
  try {
    const url = new URL(window.location.href);
    console.log('DOMCraft: Auto-applying for', url.href);
    
    // Get all storage entries
    let allConfigs;
    try {
      allConfigs = await chrome.storage.local.get(null);
    } catch (error) {
      console.log('DOMCraft: Cannot access storage - permission not granted for this domain');
      return;
    }
    
    console.log('DOMCraft: Found configs', Object.keys(allConfigs));
    
    // Find matching configs
    for (const [key, config] of Object.entries(allConfigs)) {
      if (!config || !config.urlPattern) {
        console.log('DOMCraft: Skipping invalid config', key);
        continue;
      }
      
      let matches = false;
      
      switch (config.urlPattern) {
        case 'exact':
          matches = key === `page:${url.href}`;
          break;
        case 'path':
          matches = key === `path:${url.origin}${url.pathname}`;
          break;
        case 'domain':
          matches = key === `domain:${url.origin}`;
          break;
        case 'custom':
          matches = matchesCustomPattern(config.customPattern, url);
          console.log('DOMCraft: Custom pattern check', config.customPattern, 'matches:', matches);
          break;
      }
      
      if (matches) {
        console.log('DOMCraft: Match found', key);
        applyChanges(config);
        hasApplied = true;
        console.log('DOMCraft: Applied config', key);
        
        // Set up MutationObserver to reapply on DOM changes
        setupMutationObserver(config);
        break;
      }
    }
  } catch (error) {
    console.error('DOMCraft: Error auto-applying', error);
  }
}

function setupMutationObserver(config) {
  // Debounce rapid changes
  const debouncedApply = () => {
    clearTimeout(autoApplyTimeout);
    autoApplyTimeout = setTimeout(() => {
      console.log('DOMCraft: DOM changed, reapplying rules');
      applyChanges(config);
    }, 500); // Wait 500ms after last change
  };
  
  // Create observer
  observer = new MutationObserver((mutations) => {
    // Check if any mutations added new nodes or changed attributes
    const hasChanges = mutations.some(mutation => 
      mutation.addedNodes.length > 0 || mutation.type === 'attributes'
    );
    
    if (hasChanges) {
      debouncedApply();
    }
  });
  
  // Start observing
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'id', 'style', 'data-theme'] // Common attributes
  });
  
  console.log('DOMCraft: MutationObserver active');
  
  // Fallback: apply after 5s if not already applied
  fallbackTimeout = setTimeout(() => {
    if (!hasApplied) {
      console.log('DOMCraft: Fallback - applying after 5s');
      applyChanges(config);
    }
  }, 5000);
}

function matchesCustomPattern(pattern, url) {
  if (!pattern) return false;
  
  // Convert glob pattern to regex
  const regexStr = pattern
    .replace(/\./g, '\\.')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  
  try {
    const regex = new RegExp(`^${regexStr}$`, 'i');
    return regex.test(url.href);
  } catch {
    return false;
  }
}

// Run on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', autoApply);
} else {
  autoApply();
}
