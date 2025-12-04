// colorUi.js - WITH TEXTURE AND MULTI-SELECT SUPPORT
import { 
  selectMeshByName, 
  changeSelectedMeshColor, 
  changeMeshColorByName,
  applyMaterialTypeToMesh,
  applyTextureToSelected,
  applyCustomTexture,
  toggleMultiSelect,
  selectMultipleMeshes,
  selectAllMeshes,
  selectMeshesByCategory,
  selectMeshesByMaterialType,
  clearAllSelections,
  getSelectedMeshNames,
  getSelectedMeshCount,
  resetAllColors,
  resetMeshColor,
  exportModel,
  getAllLayersWithMetadata,
  getLayersByCategory,
  getSelectedMeshName,
  getSelectedMeshColor,
  getAvailableMaterialTypes,
  getAvailableTextures,
  getCurrentTexture,
  isMultiSelectMode,
  selectedMeshes
} from '../scene/loadModel.js';

let currentSelectedLayer = null;
let currentSelectedLayerData = null;
let colorHistory = {};
let isMultiSelectActive = false;

export function buildColorUI(layers, model) {
  console.log("🎨 Building advanced color UI with textures...");
  
  // Create or get UI container
  const uiContainer = document.getElementById('color-ui') || createUIContainer();
  uiContainer.innerHTML = '';
  
  // Create header with multi-select toggle
  const header = createHeader();
  uiContainer.appendChild(header);
  
  // Selection mode indicator
  const modeIndicator = createModeIndicator();
  uiContainer.appendChild(modeIndicator);
  
  // Quick selection tools
  const quickSelectTools = createQuickSelectTools();
  uiContainer.appendChild(quickSelectTools);
  
  // Create tab navigation
  const tabs = createTabNavigation();
  uiContainer.appendChild(tabs);
  
  // Create layers tab content
  const layersContent = createLayersTabContent(layers);
  uiContainer.appendChild(layersContent);
  
  // Create color picker section
  const colorSection = createColorSection();
  uiContainer.appendChild(colorSection);
  
  // Create texture selection section
  const textureSection = createTextureSection();
  uiContainer.appendChild(textureSection);
  
  // Create material types section
  const materialSection = createMaterialTypesSection();
  uiContainer.appendChild(materialSection);
  
  // Create preset colors section
  const presetSection = createPresetSection();
  uiContainer.appendChild(presetSection);
  
  // Create actions section
  const actionsSection = createActionsSection();
  uiContainer.appendChild(actionsSection);
  
  // Initialize with first layer selected
  if (layers.length > 0) {
    setTimeout(() => {
      selectMeshByName(layers[0].id);
    }, 100);
  }
  
  console.log("✅ Advanced UI built with textures & multi-select");
}

function createUIContainer() {
  const container = document.createElement('div');
  container.id = 'color-ui';
  container.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: rgba(255, 255, 255, 0.98);
    padding: 25px;
    border-radius: 16px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    max-width: 380px;
    width: 100%;
    z-index: 1000;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.3);
    max-height: 85vh;
    overflow-y: auto;
  `;
  document.body.appendChild(container);
  return container;
}

function createHeader() {
  const header = document.createElement('div');
  header.style.cssText = `
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 2px solid #f0f0f0;
  `;
  
  const title = document.createElement('div');
  title.innerHTML = `
    <h2 style="margin: 0; color: #333; font-size: 20px;">👟 Advanced Shoe Customizer</h2>
    <p style="margin: 5px 0 0; font-size: 13px; color: #666;">Textures • Multi-Select • Patterns</p>
  `;
  
  const multiSelectBtn = document.createElement('button');
  multiSelectBtn.id = 'multi-select-toggle';
  multiSelectBtn.innerHTML = '🔘 Single Select';
  multiSelectBtn.style.cssText = `
    padding: 8px 16px;
    background: #2196F3;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    transition: all 0.2s;
  `;
  
  multiSelectBtn.onclick = () => {
    isMultiSelectActive = toggleMultiSelect();
    updateModeIndicator();
    
    if (isMultiSelectActive) {
      multiSelectBtn.innerHTML = '🔘 Multi-Select ON';
      multiSelectBtn.style.background = '#4CAF50';
    } else {
      multiSelectBtn.innerHTML = '🔘 Single Select';
      multiSelectBtn.style.background = '#2196F3';
      clearAllSelections();
      updateModeIndicator();
    }
  };
  
  header.appendChild(title);
  header.appendChild(multiSelectBtn);
  return header;
}

function createModeIndicator() {
  const indicator = document.createElement('div');
  indicator.id = 'mode-indicator';
  indicator.style.cssText = `
    background: #f8f9fa;
    padding: 12px;
    border-radius: 10px;
    margin-bottom: 15px;
    border: 2px solid #e9ecef;
    font-size: 13px;
  `;
  
  updateModeIndicator();
  return indicator;
}

function updateModeIndicator() {
  const indicator = document.getElementById('mode-indicator');
  if (!indicator) return;
  
  const selectedCount = getSelectedMeshCount();
  const selectedNames = getSelectedMeshNames();
  
  if (selectedCount === 0) {
    indicator.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="color: #666;">🔘</span>
        <span style="color: #666;">No part selected. Click parts or use quick select tools.</span>
      </div>
    `;
  } else if (selectedCount === 1) {
    indicator.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="color: #4CAF50;">🎯</span>
        <span style="color: #333; font-weight: 500;">Selected: ${selectedNames[0]}</span>
      </div>
    `;
  } else {
    indicator.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="color: #FF9800;">🔘 ${selectedCount}</span>
        <span style="color: #333; font-weight: 500;">${selectedCount} parts selected</span>
        <button onclick="clearAllSelections()" style="margin-left: auto; padding: 4px 10px; background: #f0f0f0; border: 1px solid #ddd; border-radius: 4px; font-size: 11px; cursor: pointer;">
          Clear All
        </button>
      </div>
    `;
  }
}

function createQuickSelectTools() {
  const tools = document.createElement('div');
  tools.style.cssText = `
    margin-bottom: 20px;
  `;
  
  tools.innerHTML = `
    <div style="font-size: 13px; color: #666; margin-bottom: 10px;">🚀 Quick Select:</div>
    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
      <button class="quick-select-btn" data-action="select-all" style="padding: 8px 12px; background: #e3f2fd; border: 1px solid #bbdefb; border-radius: 6px; font-size: 12px; cursor: pointer;">
        Select All Parts
      </button>
      <button class="quick-select-btn" data-action="select-upper" style="padding: 8px 12px; background: #f3e5f5; border: 1px solid #e1bee7; border-radius: 6px; font-size: 12px; cursor: pointer;">
        All Upper Parts
      </button>
      <button class="quick-select-btn" data-action="select-sole" style="padding: 8px 12px; background: #e8f5e8; border: 1px solid #c8e6c9; border-radius: 6px; font-size: 12px; cursor: pointer;">
        All Sole Parts
      </button>
      <button class="quick-select-btn" data-action="select-leather" style="padding: 8px 12px; background: #fff3e0; border: 1px solid #ffcc80; border-radius: 6px; font-size: 12px; cursor: pointer;">
        All Leather Parts
      </button>
    </div>
  `;
  
  // Add event listeners
  tools.querySelectorAll('.quick-select-btn').forEach(btn => {
    btn.onclick = () => {
      const action = btn.dataset.action;
      
      switch(action) {
        case 'select-all':
          selectAllMeshes();
          isMultiSelectActive = true;
          document.getElementById('multi-select-toggle').innerHTML = '🔘 Multi-Select ON';
          document.getElementById('multi-select-toggle').style.background = '#4CAF50';
          break;
        case 'select-upper':
          selectMeshesByCategory('upper');
          isMultiSelectActive = true;
          break;
        case 'select-sole':
          selectMeshesByCategory('sole');
          isMultiSelectActive = true;
          break;
        case 'select-leather':
          selectMeshesByMaterialType('leather');
          isMultiSelectActive = true;
          break;
      }
      
      updateModeIndicator();
    };
  });
  
  return tools;
}

function createTabNavigation() {
  const tabContainer = document.createElement('div');
  tabContainer.style.cssText = `
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
    border-bottom: 2px solid #f0f0f0;
    padding-bottom: 10px;
  `;
  
  const tabs = [
    { id: 'layers', label: '👁️ All Parts', icon: '👁️' },
    { id: 'categories', label: '📁 By Category', icon: '📁' },
    { id: 'materials', label: '🧱 Materials', icon: '🧱' }
  ];
  
  tabs.forEach(tab => {
    const tabBtn = document.createElement('button');
    tabBtn.textContent = tab.label;
    tabBtn.dataset.tab = tab.id;
    tabBtn.style.cssText = `
      padding: 10px 16px;
      background: transparent;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 6px;
    `;
    
    tabBtn.onclick = () => {
      // Switch tab logic would go here
      console.log(`Switch to ${tab.id} tab`);
    };
    
    tabContainer.appendChild(tabBtn);
  });
  
  return tabContainer;
}

function createLayersTabContent(layers) {
  const section = document.createElement('div');
  section.className = 'layers-section';
  section.innerHTML = '<h3 style="margin-top: 0; color: #333; font-size: 16px; margin-bottom: 15px;">🎯 Select Part</h3>';
  
  // Group layers by category
  const categories = {};
  layers.forEach(layer => {
    if (!categories[layer.category]) {
      categories[layer.category] = [];
    }
    categories[layer.category].push(layer);
  });
  
  // Create sections for each category
  Object.entries(categories).forEach(([category, categoryLayers]) => {
    const categorySection = document.createElement('div');
    categorySection.style.marginBottom = '20px';
    
    // Category header
    const categoryHeader = document.createElement('div');
    categoryHeader.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      padding-bottom: 5px;
      border-bottom: 1px solid #eee;
    `;
    
    const categoryTitle = document.createElement('h4');
    categoryTitle.textContent = getCategoryDisplayName(category);
    categoryTitle.style.cssText = `
      margin: 0;
      font-size: 14px;
      color: #666;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    `;
    
    const countBadge = document.createElement('span');
    countBadge.textContent = categoryLayers.length;
    countBadge.style.cssText = `
      background: #e0e0e0;
      color: #666;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 10px;
      font-weight: 600;
    `;
    
    categoryHeader.appendChild(categoryTitle);
    categoryHeader.appendChild(countBadge);
    categorySection.appendChild(categoryHeader);
    
    // Layer buttons grid
    const layerGrid = document.createElement('div');
    layerGrid.style.cssText = `
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    `;
    
    categoryLayers.forEach(layer => {
      const layerBtn = createLayerButton(layer);
      layerGrid.appendChild(layerBtn);
    });
    
    categorySection.appendChild(layerGrid);
    section.appendChild(categorySection);
  });
  
  return section;
}

function createLayerButton(layer) {
  const layerBtn = document.createElement('button');
  layerBtn.className = 'layer-btn';
  
  // Create button content with icon and name
  const buttonContent = document.createElement('div');
  buttonContent.style.cssText = `
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    width: 100%;
  `;
  
  const layerName = document.createElement('div');
  layerName.textContent = layer.displayName;
  layerName.style.cssText = `
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 2px;
  `;
  
  const layerInfo = document.createElement('div');
  layerInfo.textContent = layer.materialName;
  layerInfo.style.cssText = `
    font-size: 11px;
    color: #888;
    font-weight: 400;
  `;
  
  buttonContent.appendChild(layerName);
  buttonContent.appendChild(layerInfo);
  layerBtn.appendChild(buttonContent);
  
  layerBtn.dataset.layerId = layer.id;
  layerBtn.dataset.layerName = layer.name;
  
  layerBtn.style.cssText = `
    padding: 12px;
    background: #f8f9fa;
    border: 2px solid #e9ecef;
    border-radius: 10px;
    cursor: pointer;
    text-align: left;
    transition: all 0.2s;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    width: 100%;
  `;
  
  layerBtn.onclick = () => {
    // Select this layer
    selectMeshByName(layer.id);
    currentSelectedLayer = layer.id;
    currentSelectedLayerData = layer;
    
    // Update all buttons
    document.querySelectorAll('.layer-btn').forEach(btn => {
      btn.style.background = '#f8f9fa';
      btn.style.borderColor = '#e9ecef';
      btn.style.color = '#333';
    });
    
    // Highlight selected button
    layerBtn.style.background = '#4CAF50';
    layerBtn.style.borderColor = '#45a049';
    layerBtn.style.color = 'white';
    
    // Update color picker to show current color
    const currentColor = getSelectedMeshColor();
    if (currentColor && document.getElementById('color-picker')) {
      document.getElementById('color-picker').value = '#' + currentColor.toString(16).padStart(6, '0');
    }
    
    // Update selected layer info
    updateSelectedLayerInfo(layer);
    
    // Update mode indicator
    updateModeIndicator();
  };
  
  return layerBtn;
}

function createColorSection() {
  const section = document.createElement('div');
  section.className = 'color-section';
  section.style.marginTop = '25px';
  
  section.innerHTML = `
    <h3 style="color: #333; font-size: 16px; margin-bottom: 15px;">🎨 Color Picker</h3>
    
    <div id="selection-info" style="background: #f0f7ff; padding: 12px; border-radius: 8px; margin-bottom: 15px; border-left: 4px solid #2196F3; display: none;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-weight: 600; font-size: 14px; color: #1565C0;" id="selection-count">1 part selected</div>
          <div style="font-size: 12px; color: #1976D2;" id="selection-names">Main Upper</div>
        </div>
        <div style="font-size: 20px;">🎨</div>
      </div>
    </div>
    
    <div class="color-controls" style="display: flex; gap: 12px; align-items: center;">
      <div style="position: relative;">
        <input type="color" id="color-picker" value="#8B4513" 
          style="width: 70px; height: 70px; border: 3px solid #ddd; border-radius: 10px; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <div style="position: absolute; bottom: -20px; left: 0; right: 0; text-align: center; font-size: 11px; color: #888;">Pick Color</div>
      </div>
      <div style="flex: 1;">
        <div id="color-hex" style="font-size: 14px; color: #666; margin-bottom: 8px; font-weight: 500;">#8B4513</div>
        <button id="apply-color" style="width: 100%; padding: 12px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 14px; transition: all 0.3s; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
          Apply Color to Selected
        </button>
      </div>
    </div>
  `;
  
  // Update selection info
  function updateSelectionInfo() {
    const count = getSelectedMeshCount();
    const names = getSelectedMeshNames();
    const infoContainer = document.getElementById('selection-info');
    const countElement = document.getElementById('selection-count');
    const namesElement = document.getElementById('selection-names');
    
    if (count > 0) {
      infoContainer.style.display = 'block';
      countElement.textContent = `${count} part${count > 1 ? 's' : ''} selected`;
      
      if (count === 1) {
        namesElement.textContent = names[0];
      } else if (count <= 3) {
        namesElement.textContent = names.join(', ');
      } else {
        namesElement.textContent = `${names.slice(0, 3).join(', ')} +${count - 3} more`;
      }
    } else {
      infoContainer.style.display = 'none';
    }
  }
  
  // Update color hex display
  const colorPicker = section.querySelector('#color-picker');
  const colorHex = section.querySelector('#color-hex');
  
  colorPicker.addEventListener('input', (e) => {
    colorHex.textContent = e.target.value.toUpperCase();
    colorHex.style.color = e.target.value;
  });
  
  // Apply color button
  section.querySelector('#apply-color').onclick = () => {
    const selectedCount = getSelectedMeshCount();
    
    if (selectedCount === 0) {
      alert('Please select at least one part first!');
      return;
    }
    
    const color = colorPicker.value;
    const hexColor = parseInt(color.replace('#', ''), 16);
    
    const appliedCount = changeSelectedMeshColor(hexColor);
    
    if (appliedCount) {
      // Visual feedback
      const btn = section.querySelector('#apply-color');
      const originalText = btn.textContent;
      const originalGradient = btn.style.background;
      
      btn.textContent = `✓ Applied to ${selectedCount} part${selectedCount > 1 ? 's' : ''}!`;
      btn.style.background = 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)';
      btn.style.boxShadow = '0 4px 15px rgba(76, 175, 80, 0.4)';
      
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = originalGradient;
        btn.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
      }, 1500);
    }
  };
  
  // Add hover effect
  const applyBtn = section.querySelector('#apply-color');
  applyBtn.onmouseenter = () => {
    applyBtn.style.transform = 'translateY(-2px)';
    applyBtn.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
  };
  
  applyBtn.onmouseleave = () => {
    applyBtn.style.transform = 'translateY(0)';
    applyBtn.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
  };
  
  // Update selection info periodically
  setInterval(updateSelectionInfo, 500);
  
  return section;
}

function createTextureSection() {
  const section = document.createElement('div');
  section.className = 'texture-section';
  section.style.marginTop = '25px';
  
  const textures = getAvailableTextures();
  
  section.innerHTML = `
    <h3 style="color: #333; font-size: 16px; margin-bottom: 15px;">🖼️ Textures & Patterns</h3>
    <div style="font-size: 13px; color: #666; margin-bottom: 15px;">Apply patterns to selected part(s):</div>
    
    <div id="textures-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 15px;">
      ${textures.map(texture => `
        <button class="texture-btn" data-texture="${texture.id}" style="padding: 12px; background: #f8f9fa; border: 2px solid #e9ecef; border-radius: 10px; cursor: pointer; transition: all 0.2s; text-align: center;">
          <div style="font-size: 20px; margin-bottom: 8px;">${texture.icon}</div>
          <div style="font-size: 11px; font-weight: 600; color: #333;">${texture.name}</div>
        </button>
      `).join('')}
    </div>
    
    <div style="margin-top: 15px; padding: 15px; background: #f8f9fa; border-radius: 10px; border: 2px dashed #ddd;">
      <div style="font-size: 13px; color: #666; margin-bottom: 10px;">📤 Upload Custom Image:</div>
      <div style="display: flex; gap: 10px;">
        <input type="file" id="custom-texture-input" accept="image/*" style="flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 6px; font-size: 12px;">
        <button id="apply-custom-texture" style="padding: 8px 16px; background: #9C27B0; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600;">
          Apply
        </button>
      </div>
      <div style="font-size: 11px; color: #888; margin-top: 8px;">Supports: JPG, PNG, WebP</div>
    </div>
  `;
  
  // Highlight current texture
  const currentTexture = getCurrentTexture();
  const textureButtons = section.querySelectorAll('.texture-btn');
  textureButtons.forEach(btn => {
    if (btn.dataset.texture === currentTexture) {
      btn.style.background = '#4CAF50';
      btn.style.borderColor = '#45a049';
      btn.style.color = 'white';
    }
  });
  
  // Add texture button event listeners
  section.querySelectorAll('.texture-btn').forEach(btn => {
    btn.onclick = () => {
      const textureId = btn.dataset.texture;
      const appliedCount = applyTextureToSelected(textureId);
      
      if (appliedCount) {
        // Visual feedback
        btn.style.background = '#4CAF50';
        btn.style.borderColor = '#45a049';
        btn.style.color = 'white';
        
        // Reset other buttons
        section.querySelectorAll('.texture-btn').forEach(otherBtn => {
          if (otherBtn !== btn) {
            otherBtn.style.background = '#f8f9fa';
            otherBtn.style.borderColor = '#e9ecef';
            otherBtn.style.color = '#333';
          }
        });
      }
    };
  });
  
  // Custom texture upload
  const customInput = section.querySelector('#custom-texture-input');
  const applyCustomBtn = section.querySelector('#apply-custom-texture');
  
  applyCustomBtn.onclick = () => {
    if (!customInput.files || customInput.files.length === 0) {
      alert('Please select an image file first!');
      return;
    }
    
    const file = customInput.files[0];
    if (applyCustomTexture(file)) {
      applyCustomBtn.textContent = '✓ Applied!';
      applyCustomBtn.style.background = '#4CAF50';
      
      setTimeout(() => {
        applyCustomBtn.textContent = 'Apply';
        applyCustomBtn.style.background = '#9C27B0';
      }, 1500);
    }
  };
  
  return section;
}

function createMaterialTypesSection() {
  const section = document.createElement('div');
  section.className = 'material-section';
  section.style.marginTop = '25px';
  
  section.innerHTML = `
    <h3 style="color: #333; font-size: 16px; margin-bottom: 15px;">🧱 Material Types</h3>
    <p style="font-size: 13px; color: #666; margin-bottom: 15px;">Change the material type of the selected part(s):</p>
    <div id="material-types-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px;"></div>
  `;
  
  // Get available material types
  const materialTypes = getAvailableMaterialTypes();
  const grid = section.querySelector('#material-types-grid');
  
  materialTypes.forEach(material => {
    const materialBtn = document.createElement('button');
    materialBtn.dataset.materialType = material.id;
    
    materialBtn.innerHTML = `
      <div style="text-align: center; padding: 12px 8px; border-radius: 10px; background: #f8f9fa; border: 2px solid #e9ecef; cursor: pointer; transition: all 0.2s;">
        <div style="font-size: 24px; margin-bottom: 8px;">${material.icon}</div>
        <div style="font-size: 12px; font-weight: 600; color: #333;">${material.name}</div>
      </div>
    `;
    
    materialBtn.onclick = () => {
      const selectedCount = getSelectedMeshCount();
      if (selectedCount === 0) {
        alert('Please select at least one part first!');
        return;
      }
      
      // Apply material type
      if (applyMaterialTypeToMesh(null, material.id)) {
        // Visual feedback
        materialBtn.style.transform = 'scale(0.95)';
        
        // Update selected layer info
        if (currentSelectedLayerData) {
          currentSelectedLayerData.materialName = material.name;
          updateSelectedLayerInfo(currentSelectedLayerData);
        }
        
        setTimeout(() => {
          materialBtn.style.transform = 'scale(1)';
        }, 200);
      }
    };
    
    grid.appendChild(materialBtn);
  });
  
  return section;
}

function createPresetSection() {
  const section = document.createElement('div');
  section.className = 'preset-section';
  section.style.marginTop = '25px';
  
  // Material-specific color presets
  const materialPresets = {
    leather: ['#8B4513', '#A0522D', '#D2691E', '#CD853F', '#F4A460'],
    canvas: ['#F5F5DC', '#FFF8DC', '#FAEBD7', '#FFE4C4', '#DEB887'],
    rubber: ['#2F4F4F', '#708090', '#778899', '#696969', '#808080'],
    metal: ['#C0C0C0', '#A9A9A9', '#D3D3D3', '#F5F5F5', '#2F4F4F'],
    textile: ['#FFFFFF', '#F0F8FF', '#F8F8FF', '#F5F5F5', '#F0F0F0'],
    foam: ['#D3D3D3', '#E8E8E8', '#F0F0F0', '#F8F8F8', '#FFFFFF']
  };
  
  section.innerHTML = `
    <h3 style="color: #333; font-size: 16px; margin-bottom: 15px;">🌈 Material Colors</h3>
    <div style="margin-bottom: 15px;">
      <div style="display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;">
        ${Object.entries(materialPresets).map(([material, colors]) => `
          <button class="material-preset-btn" data-material="${material}" style="padding: 6px 12px; background: #f0f0f0; border: 1px solid #ddd; border-radius: 20px; font-size: 12px; cursor: pointer; transition: all 0.2s;">
            ${getMaterialIcon(material)} ${material.charAt(0).toUpperCase() + material.slice(1)}
          </button>
        `).join('')}
      </div>
      <div id="preset-colors-container" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px;">
        <!-- Dynamic content will be inserted here -->
      </div>
    </div>
  `;
  
  // Set default to leather presets
  updatePresetColors('leather', section);
  
  // Add event listeners to material buttons
  section.querySelectorAll('.material-preset-btn').forEach(btn => {
    btn.onclick = () => {
      const material = btn.dataset.material;
      updatePresetColors(material, section);
      
      // Update active button
      section.querySelectorAll('.material-preset-btn').forEach(b => {
        b.style.background = '#f0f0f0';
        b.style.borderColor = '#ddd';
      });
      btn.style.background = '#4CAF50';
      btn.style.borderColor = '#45a049';
      btn.style.color = 'white';
    };
  });
  
  return section;
}

function updatePresetColors(materialType, section) {
  const materialPresets = {
    leather: ['#8B4513', '#A0522D', '#D2691E', '#CD853F', '#F4A460'],
    canvas: ['#F5F5DC', '#FFF8DC', '#FAEBD7', '#FFE4C4', '#DEB887'],
    rubber: ['#2F4F4F', '#708090', '#778899', '#696969', '#808080'],
    metal: ['#C0C0C0', '#A9A9A9', '#D3D3D3', '#F5F5F5', '#2F4F4F'],
    textile: ['#FFFFFF', '#F0F8FF', '#F8F8FF', '#F5F5F5', '#F0F0F0'],
    foam: ['#D3D3D3', '#E8E8E8', '#F0F0F0', '#F8F8F8', '#FFFFFF']
  };
  
  const colors = materialPresets[materialType] || materialPresets.leather;
  const container = section.querySelector('#preset-colors-container');
  container.innerHTML = '';
  
  colors.forEach(color => {
    const colorBtn = document.createElement('div');
    colorBtn.style.cssText = `
      width: 100%;
      aspect-ratio: 1;
      border-radius: 8px;
      cursor: pointer;
      border: 2px solid transparent;
      transition: all 0.2s;
      background: ${color};
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    `;
    
    colorBtn.title = color;
    
    colorBtn.onclick = () => {
      const selectedCount = getSelectedMeshCount();
      if (selectedCount === 0) {
        alert('Please select at least one part first!');
        return;
      }
      
      const hexColor = parseInt(color.replace('#', ''), 16);
      
      // Update color picker
      if (document.getElementById('color-picker')) {
        document.getElementById('color-picker').value = color;
        document.getElementById('color-hex').textContent = color.toUpperCase();
        document.getElementById('color-hex').style.color = color;
      }
      
      // Apply the color
      changeSelectedMeshColor(hexColor);
      
      // Visual feedback
      colorBtn.style.transform = 'scale(0.9)';
      colorBtn.style.borderColor = '#333';
      
      setTimeout(() => {
        colorBtn.style.transform = 'scale(1)';
        colorBtn.style.borderColor = 'transparent';
      }, 200);
    };
    
    container.appendChild(colorBtn);
  });
}

function createActionsSection() {
  const section = document.createElement('div');
  section.className = 'actions-section';
  section.style.marginTop = '25px';
  section.style.paddingTop = '20px';
  section.style.borderTop = '2px solid #f0f0f0';
  
  section.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 15px;">
      <button id="reset-layer" style="padding: 12px; background: #FF9800; color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 14px; transition: all 0.2s;">
        ↺ Reset Part
      </button>
      <button id="reset-all" style="padding: 12px; background: #F44336; color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 14px; transition: all 0.2s;">
        ↺ Reset All
      </button>
    </div>
    <button id="export-btn" style="width: 100%; padding: 15px; background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 16px; transition: all 0.2s; box-shadow: 0 4px 15px rgba(76, 175, 80, 0.4);">
      💾 Export Design
    </button>
    <div style="margin-top: 15px; text-align: center;">
      <button id="screenshot-btn" style="padding: 10px 20px; background: #2196F3; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 13px; transition: all 0.2s;">
        📸 Take Screenshot
      </button>
    </div>
  `;
  
  // Reset Layer button
  section.querySelector('#reset-layer').onclick = () => {
    const selectedCount = getSelectedMeshCount();
    if (selectedCount === 0) {
      alert('Please select at least one part first!');
      return;
    }
    
    if (selectedCount === 1 && currentSelectedLayer) {
      if (resetMeshColor(currentSelectedLayer)) {
        const btn = section.querySelector('#reset-layer');
        btn.textContent = '✓ Reset!';
        btn.style.background = '#45a049';
        
        setTimeout(() => {
          btn.textContent = '↺ Reset Part';
          btn.style.background = '#FF9800';
        }, 1000);
      }
    } else {
      // Reset all selected meshes
      const selectedNames = getSelectedMeshNames();
      selectedNames.forEach(name => resetMeshColor(name));
      
      const btn = section.querySelector('#reset-layer');
      btn.textContent = `✓ Reset ${selectedCount} parts!`;
      btn.style.background = '#45a049';
      
      setTimeout(() => {
        btn.textContent = '↺ Reset Part';
        btn.style.background = '#FF9800';
      }, 1000);
    }
  };
  
  // Reset All button
  section.querySelector('#reset-all').onclick = () => {
    if (confirm('Reset all parts to original colors?')) {
      resetAllColors();
      colorHistory = {};
      
      const btn = section.querySelector('#reset-all');
      btn.textContent = '✓ All Reset!';
      btn.style.background = '#45a049';
      
      setTimeout(() => {
        btn.textContent = '↺ Reset All';
        btn.style.background = '#F44336';
      }, 1000);
    }
  };
  
  // Export button
  section.querySelector('#export-btn').onclick = () => {
    exportModel();
  };
  
  // Screenshot button
  section.querySelector('#screenshot-btn').onclick = () => {
    if (window.renderer) {
      const link = document.createElement('a');
      link.download = `shoe-design-${new Date().getTime()}.png`;
      link.href = window.renderer.domElement.toDataURL('image/png');
      link.click();
    }
  };
  
  return section;
}

function updateSelectedLayerInfo(layer) {
  const infoContainer = document.getElementById('selected-layer-info');
  const layerName = document.getElementById('selected-layer-name');
  const layerMaterial = document.getElementById('selected-layer-material');
  const layerIcon = document.getElementById('selected-layer-icon');
  
  if (!layer) {
    infoContainer.style.display = 'none';
    return;
  }
  
  infoContainer.style.display = 'block';
  layerName.textContent = layer.name;
  layerMaterial.textContent = layer.materialName;
  layerIcon.textContent = getMaterialIcon(layer.materialType);
}

function getCategoryDisplayName(category) {
  const categoryNames = {
    'upper': 'Upper Parts',
    'sole': 'Sole Components',
    'hardware': 'Hardware',
    'laces': 'Laces',
    'details': 'Details',
    'lining': 'Lining',
    'inside': 'Inside',
    'general': 'General'
  };
  
  return categoryNames[category] || category;
}

function getMaterialIcon(materialType) {
  const icons = {
    'leather': '🐮',
    'canvas': '🎨',
    'rubber': '🔘',
    'foam': '🧽',
    'metal': '⚙️',
    'textile': '🧵'
  };
  
  return icons[materialType] || '👟';
}

// Make update function globally available
window.updateSelectedLayer = (layerId, metadata, materialType, isMultiSelect = false) => {
  if (!layerId) return;
  
  currentSelectedLayer = layerId;
  currentSelectedLayerData = {
    id: layerId,
    name: metadata.name,
    materialName: materialType.name,
    materialType: metadata.type
  };
  
  if (!isMultiSelect) {
    // Update UI buttons for single selection
    document.querySelectorAll('.layer-btn').forEach(btn => {
      const originalName = btn.dataset.layerId;
      
      if (originalName === layerId) {
        btn.style.background = '#4CAF50';
        btn.style.borderColor = '#45a049';
        btn.style.color = 'white';
      } else {
        btn.style.background = '#f8f9fa';
        btn.style.borderColor = '#e9ecef';
        btn.style.color = '#333';
      }
    });
  }
  
  // Update selected layer info
  updateSelectedLayerInfo(currentSelectedLayerData);
  
  // Update color picker with current color
  const currentColor = getSelectedMeshColor();
  if (currentColor && document.getElementById('color-picker')) {
    const hexColor = '#' + currentColor.toString(16).padStart(6, '0');
    document.getElementById('color-picker').value = hexColor;
    if (document.getElementById('color-hex')) {
      document.getElementById('color-hex').textContent = hexColor.toUpperCase();
      document.getElementById('color-hex').style.color = hexColor;
    }
  }
  
  // Update mode indicator
  updateModeIndicator();
};

// Make multi-selection update function globally available
window.updateMultiSelection = (selectedNames, count) => {
  updateModeIndicator();
};

export default {
  buildColorUI,
  updateSelectedLayer: window.updateSelectedLayer,
  updateMultiSelection: window.updateMultiSelection
};