// Import configuration
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');

importBtn.addEventListener('click', () => {
  importFile.click();
});

importFile.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  try {
    const text = await file.text();
    const config = JSON.parse(text);
    
    // Validate config structure
    if (!config.urlPattern || !Array.isArray(config.rules)) {
      throw new Error('Invalid configuration file');
    }
    
    // Load imported config
    currentConfigKey = null;
    urlPatternSelect.value = config.urlPattern || 'exact';
    customPatternInput.value = config.customPattern || '';
    customPatternInput.style.display = config.urlPattern === 'custom' ? 'block' : 'none';
    currentRules = config.rules || [];
    renderRules();
    globalCSSInput.value = config.globalCSS || '';
    applyBtn.textContent = 'Apply Imported Config';
    
    showStatus('Configuration imported - review and apply', 'success');
  } catch (error) {
    showStatus('Import failed: ' + error.message, 'error');
  }
  
  // Reset file input
  importFile.value = '';
});

// Tab switching
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const targetTab = tab.dataset.tab;
    
    tabs.forEach(t => t.classList.remove('active'));
    tabContents.forEach(tc => tc.classList.remove('active'));
    
    tab.classList.add('active');
    document.getElementById(`${targetTab}Tab`).classList.add('active');
  });
});

// URL pattern handling
const urlPatternSelect = document.getElementById('urlPattern');
const customPatternInput = document.getElementById('customPattern');

urlPatternSelect.addEventListener('change', () => {
  customPatternInput.style.display = urlPatternSelect.value === 'custom' ? 'block' : 'none';
});

// Rule management
let currentRules = [];
let editingRuleIndex = -1;

const ruleList = document.getElementById('ruleList');
const ruleEditor = document.getElementById('ruleEditor');
const addRuleBtn = document.getElementById('addRuleBtn');
const saveRuleBtn = document.getElementById('saveRuleBtn');
const cancelRuleBtn = document.getElementById('cancelRuleBtn');

const selectorInput = document.getElementById('selector');
const actionSelect = document.getElementById('action');
const styleProperties = document.getElementById('styleProperties');
const propertiesInput = document.getElementById('properties');
const attributeFields = document.getElementById('attributeFields');
const attributeNameInput = document.getElementById('attributeName');
const attributeValueInput = document.getElementById('attributeValue');

actionSelect.addEventListener('change', () => {
  styleProperties.style.display = actionSelect.value === 'style' ? 'block' : 'none';
  attributeFields.style.display = actionSelect.value === 'attribute' ? 'block' : 'none';
});

addRuleBtn.addEventListener('click', () => {
  editingRuleIndex = -1;
  selectorInput.value = '';
  actionSelect.value = 'hide';
  propertiesInput.value = '';
  attributeNameInput.value = '';
  attributeValueInput.value = '';
  styleProperties.style.display = 'none';
  attributeFields.style.display = 'none';
  ruleEditor.style.display = 'block';
  addRuleBtn.style.display = 'none';
});

cancelRuleBtn.addEventListener('click', () => {
  ruleEditor.style.display = 'none';
  addRuleBtn.style.display = 'block';
  editingRuleIndex = -1;
});

saveRuleBtn.addEventListener('click', () => {
  const rule = {
    selector: selectorInput.value.trim(),
    action: actionSelect.value,
    properties: actionSelect.value === 'style' ? propertiesInput.value.trim() : null,
    attributeName: actionSelect.value === 'attribute' ? attributeNameInput.value.trim() : null,
    attributeValue: actionSelect.value === 'attribute' ? attributeValueInput.value.trim() : null
  };
  
  if (!rule.selector) {
    showStatus('Please enter a CSS selector', 'error');
    return;
  }
  
  if (rule.action === 'attribute' && !rule.attributeName) {
    showStatus('Please enter an attribute name', 'error');
    return;
  }
  
  if (editingRuleIndex >= 0) {
    currentRules[editingRuleIndex] = rule;
  } else {
    currentRules.push(rule);
  }
  
  renderRules();
  ruleEditor.style.display = 'none';
  addRuleBtn.style.display = 'block';
  editingRuleIndex = -1;
});

function renderRules() {
  ruleList.innerHTML = '';
  
  currentRules.forEach((rule, index) => {
    const ruleItem = document.createElement('div');
    ruleItem.className = 'rule-item';
    
    const actionLabels = {
      hide: 'Hidden',
      remove: 'Removed',
      style: 'Styled',
      attribute: rule.attributeValue ? `Attr: ${rule.attributeName}="${rule.attributeValue}"` : `Remove attr: ${rule.attributeName}`
    };
    
    ruleItem.innerHTML = `
      <div class="rule-info">
        <div class="rule-selector">${escapeHtml(rule.selector)}</div>
        <div class="rule-action">${actionLabels[rule.action]}</div>
      </div>
      <div class="rule-actions">
        <button class="rule-btn edit" data-index="${index}">Edit</button>
        <button class="rule-btn delete" data-index="${index}">Delete</button>
      </div>
    `;
    
    ruleList.appendChild(ruleItem);
  });
  
  document.querySelectorAll('.rule-btn.edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      editRule(index);
    });
  });
  
  document.querySelectorAll('.rule-btn.delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      currentRules.splice(index, 1);
      renderRules();
    });
  });
}

function editRule(index) {
  const rule = currentRules[index];
  editingRuleIndex = index;
  
  selectorInput.value = rule.selector;
  actionSelect.value = rule.action;
  
  if (rule.action === 'style' && rule.properties) {
    propertiesInput.value = rule.properties;
    styleProperties.style.display = 'block';
  } else {
    propertiesInput.value = '';
    styleProperties.style.display = 'none';
  }
  
  if (rule.action === 'attribute') {
    attributeNameInput.value = rule.attributeName || '';
    attributeValueInput.value = rule.attributeValue || '';
    attributeFields.style.display = 'block';
  } else {
    attributeNameInput.value = '';
    attributeValueInput.value = '';
    attributeFields.style.display = 'none';
  }
  
  ruleEditor.style.display = 'block';
  addRuleBtn.style.display = 'none';
}

// CSS override
const globalCSSInput = document.getElementById('globalCSS');
const saveCSSBtn = document.getElementById('saveCSSBtn');

saveCSSBtn.addEventListener('click', () => {
  showStatus('CSS saved', 'success');
});

// Apply changes
const applyBtn = document.getElementById('applyBtn');
const addNewBtn = document.getElementById('addNewBtn');

addNewBtn.addEventListener('click', () => {
  // Clear current editing state
  currentConfigKey = null;
  urlPatternSelect.value = 'exact';
  customPatternInput.value = '';
  customPatternInput.style.display = 'none';
  currentRules = [];
  renderRules();
  globalCSSInput.value = '';
  applyBtn.textContent = 'Apply Changes';
  showStatus('Ready to create new configuration', 'success');
});

async function checkAndRequestPermission(url) {
  const origin = url.origin + '/*';
  
  // Check if we already have permission
  const hasPermission = await chrome.permissions.contains({
    origins: [origin]
  });
  
  if (hasPermission) {
    return true;
  }
  
  // Request permission
  const granted = await chrome.permissions.request({
    origins: [origin]
  });
  
  return granted;
}

applyBtn.addEventListener('click', async () => {
  const config = {
    urlPattern: urlPatternSelect.value,
    customPattern: customPatternInput.value.trim(),
    rules: currentRules,
    globalCSS: globalCSSInput.value.trim()
  };
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    
    // Check/request permission for this domain
    const hasPermission = await checkAndRequestPermission(url);
    
    if (!hasPermission) {
      showStatus('Permission denied. Cannot apply changes.', 'error');
      return;
    }
    
    // Use existing key if editing, otherwise generate new one
    let storageKey = currentConfigKey;
    
    if (!storageKey) {
      // Creating new config - generate key based on URL pattern
      storageKey = getStorageKey(url, config);
      
      // Check if key already exists
      const existing = await chrome.storage.local.get(storageKey);
      if (existing[storageKey]) {
        if (!confirm('A configuration already exists for this scope. Overwrite?')) {
          return;
        }
      }
    }
    
    await chrome.storage.local.set({ [storageKey]: config });
    
    await chrome.tabs.sendMessage(tab.id, {
      type: 'APPLY_CHANGES',
      config: config
    });
    
    showStatus('Changes applied!', 'success');
    currentConfigKey = null; // Reset after save
    applyBtn.textContent = 'Apply Changes';
    loadConfig(); // Refresh list
  } catch (error) {
    showStatus('Error: ' + error.message, 'error');
  }
});

function getStorageKey(url, config) {
  switch (config.urlPattern) {
    case 'exact':
      return `page:${url.href}`;
    case 'path':
      return `path:${url.origin}${url.pathname}`;
    case 'domain':
      return `domain:${url.origin}`;
    case 'custom':
      return `custom:${config.customPattern}`;
    default:
      return `page:${url.href}`;
  }
}

function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  
  setTimeout(() => {
    status.textContent = '';
    status.className = 'status';
  }, 3000);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Load existing configurations
async function loadConfig() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    
    // Get all storage entries
    const allConfigs = await chrome.storage.local.get(null);
    
    // Filter configs that match current URL
    const matchingConfigs = [];
    
    for (const [key, config] of Object.entries(allConfigs)) {
      if (!config || !config.urlPattern) continue;
      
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
          // Check if custom pattern matches current URL
          matches = matchesCustomPattern(config.customPattern, url);
          break;
      }
      
      if (matches) {
        matchingConfigs.push({ key, config });
      }
    }
    
    // Display matching configs
    displayMatchingConfigs(matchingConfigs);
    
  } catch (error) {
    console.error('Error loading configs:', error);
  }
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

function displayMatchingConfigs(configs) {
  const configList = document.getElementById('configList');
  configList.innerHTML = '';
  
  if (configs.length === 0) {
    configList.innerHTML = '<div class="no-configs">No saved configurations for this site</div>';
    return;
  }
  
  configs.forEach(({ key, config }, index) => {
    const configItem = document.createElement('div');
    configItem.className = 'config-item';
    
    const scopeLabels = {
      exact: 'This page',
      path: 'This path',
      domain: 'Entire site',
      custom: `Custom: ${config.customPattern}`
    };
    
    const ruleCount = config.rules ? config.rules.length : 0;
    const hasCSS = config.globalCSS && config.globalCSS.trim();
    
    configItem.innerHTML = `
      <div class="config-info">
        <div class="config-scope">${scopeLabels[config.urlPattern] || config.urlPattern}</div>
        <div class="config-details">${ruleCount} rule${ruleCount !== 1 ? 's' : ''}${hasCSS ? ' + CSS' : ''}</div>
      </div>
      <div class="config-actions">
        <button class="config-btn export" data-index="${index}">Export</button>
        <button class="config-btn edit" data-index="${index}">Edit</button>
        <button class="config-btn delete" data-index="${index}">Delete</button>
      </div>
    `;
    
    configList.appendChild(configItem);
  });
  
  // Add event listeners
  document.querySelectorAll('.config-btn.export').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      exportConfig(configs[index]);
    });
  });
  
  document.querySelectorAll('.config-btn.edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      loadConfigForEditing(configs[index]);
    });
  });
  
  document.querySelectorAll('.config-btn.delete').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const index = parseInt(e.target.dataset.index);
      const configToDelete = configs[index];
      
      if (confirm('Delete this configuration?')) {
        await chrome.storage.local.remove(configToDelete.key);
        loadConfig(); // Refresh list
        showStatus('Configuration deleted', 'success');
      }
    });
  });
}

function exportConfig({ key, config }) {
  const dataStr = JSON.stringify(config, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `domcraft-config-${Date.now()}.json`;
  link.click();
  
  URL.revokeObjectURL(url);
  showStatus('Configuration exported', 'success');
}

function loadConfigForEditing({ key, config }) {
  // Set URL pattern
  urlPatternSelect.value = config.urlPattern || 'exact';
  customPatternInput.value = config.customPattern || '';
  customPatternInput.style.display = config.urlPattern === 'custom' ? 'block' : 'none';
  
  // Load rules
  currentRules = config.rules || [];
  renderRules();
  
  // Load CSS
  globalCSSInput.value = config.globalCSS || '';
  
  // Store current key for saving
  currentConfigKey = key;
  
  // Update button text
  applyBtn.textContent = 'Update Configuration';
  
  // Scroll to editor
  document.getElementById('elementsTab').scrollIntoView({ behavior: 'smooth' });
  
  showStatus('Editing configuration - click "Update" to save', 'success');
}

let currentConfigKey = null;

// Modify save function to update existing config
applyBtn.addEventListener('click', async () => {
  const config = {
    urlPattern: urlPatternSelect.value,
    customPattern: customPatternInput.value.trim(),
    rules: currentRules,
    globalCSS: globalCSSInput.value.trim()
  };
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    
    // Use existing key if editing, otherwise generate new one
    let storageKey = currentConfigKey;
    
    if (!storageKey) {
      // Creating new config - generate key based on URL pattern
      storageKey = getStorageKey(url, config);
      
      // Check if key already exists
      const existing = await chrome.storage.local.get(storageKey);
      if (existing[storageKey]) {
        if (!confirm('A configuration already exists for this scope. Overwrite?')) {
          return;
        }
      }
    }
    
    await chrome.storage.local.set({ [storageKey]: config });
    
    await chrome.tabs.sendMessage(tab.id, {
      type: 'APPLY_CHANGES',
      config: config
    });
    
    showStatus('Changes applied!', 'success');
    currentConfigKey = null; // Reset after save
    applyBtn.textContent = 'Apply Changes';
    loadConfig(); // Refresh list
  } catch (error) {
    showStatus('Error: ' + error.message, 'error');
  }
});

loadConfig();
