import * as THREE from 'three';
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Box3, Vector3, MeshStandardMaterial, MeshBasicMaterial, AmbientLight, DirectionalLight, Raycaster, Vector2, TextureLoader } from 'three';
import { buildColorUI } from "../ui/colorUi.js";
import { getLayers } from "../utils/getLayers.js";
import { scene } from "./setupScene.js";

export let shoeModel = null;
export let selectedMesh = null;
export const originalMaterials = new Map();
const raycaster = new Raycaster();
const mouse = new Vector2();

// Store all meshes by name for quick access
export const meshDictionary = new Map();

// Texture loader for image textures
const textureLoader = new TextureLoader();

// Available textures (patterns/images)
export const availableTextures = {
  'none': { 
    name: 'No Texture', 
    colorOnly: true,
    icon: '🎨'
  },
  'carbon_fiber': { 
    name: 'Carbon Fiber', 
    url: '/textures/carbon_fiber.jpg',
    repeat: [4, 4],
    icon: '🏎️'
  },
  'denim': { 
    name: 'Denim', 
    url: '/textures/denim.jpg',
    repeat: [2, 2],
    icon: '👖'
  },
  'leather_pattern': { 
    name: 'Leather Pattern', 
    url: '/textures/leather_pattern.jpg',
    repeat: [3, 3],
    icon: '🐮'
  },
  'camouflage': { 
    name: 'Camouflage', 
    url: '/textures/camouflage.jpg',
    repeat: [2, 2],
    icon: '🪖'
  },
  'checkerboard': { 
    name: 'Checkerboard', 
    url: '/textures/checkerboard.jpg',
    repeat: [8, 8],
    icon: '♟️'
  },
  'wood': { 
    name: 'Wood Grain', 
    url: '/textures/wood.jpg',
    repeat: [1, 1],
    icon: '🪵'
  },
  'metal_brushed': { 
    name: 'Brushed Metal', 
    url: '/textures/metal_brushed.jpg',
    repeat: [2, 2],
    icon: '⚙️'
  }
};

// Layer metadata with actual names and material types
export const layerMetadata = {
  'Object_6': { 
    name: 'Main Upper', 
    type: 'leather',
    category: 'upper',
    canHaveTexture: true
  },
  'Object_9': { 
    name: 'Toe Cap', 
    type: 'leather',
    category: 'upper',
    canHaveTexture: true
  },
  'Object_12': { 
    name: 'Heel Counter', 
    type: 'leather',
    category: 'upper',
    canHaveTexture: true
  },
  'Object_15': { 
    name: 'Tongue', 
    type: 'canvas',
    category: 'upper',
    canHaveTexture: true
  },
  'Object_18': { 
    name: 'Eyelets', 
    type: 'metal',
    category: 'hardware',
    canHaveTexture: false
  },
  'Object_21': { 
    name: 'Laces', 
    type: 'textile',
    category: 'laces',
    canHaveTexture: true
  },
  'Object_24': { 
    name: 'Sole', 
    type: 'rubber',
    category: 'sole',
    canHaveTexture: true
  },
  'Object_27': { 
    name: 'Midsole', 
    type: 'foam',
    category: 'sole',
    canHaveTexture: true
  },
  'Object_30': { 
    name: 'Outsole', 
    type: 'rubber',
    category: 'sole',
    canHaveTexture: true
  },
  'Object_33': { 
    name: 'Heel Tab', 
    type: 'leather',
    category: 'details',
    canHaveTexture: true
  },
  'Object_36': { 
    name: 'Brand Logo', 
    type: 'leather',
    category: 'details',
    canHaveTexture: true
  },
  'Object_39': { 
    name: 'Inner Lining', 
    type: 'textile',
    category: 'lining',
    canHaveTexture: true
  },
  'Object_42': { 
    name: 'Insole', 
    type: 'foam',
    category: 'inside',
    canHaveTexture: true
  },
  'default': { 
    name: 'Part', 
    type: 'leather',
    category: 'general',
    canHaveTexture: true
  }
};

// Material types with their properties
export const materialTypes = {
  'leather': {
    name: 'Leather',
    roughness: 0.7,
    metalness: 0.1,
    defaultColor: 0x8B4513,
    icon: '🐮'
  },
  'canvas': {
    name: 'Canvas',
    roughness: 0.9,
    metalness: 0.0,
    defaultColor: 0xF5F5DC,
    icon: '🎨'
  },
  'rubber': {
    name: 'Rubber',
    roughness: 0.8,
    metalness: 0.0,
    defaultColor: 0x2F4F4F,
    icon: '🔘'
  },
  'foam': {
    name: 'Foam',
    roughness: 0.9,
    metalness: 0.0,
    defaultColor: 0xD3D3D3,
    icon: '🧽'
  },
  'metal': {
    name: 'Metal',
    roughness: 0.3,
    metalness: 0.9,
    defaultColor: 0xC0C0C0,
    icon: '⚙️'
  },
  'textile': {
    name: 'Textile',
    roughness: 0.8,
    metalness: 0.0,
    defaultColor: 0xFFFFFF,
    icon: '🧵'
  }
};

// Store selected meshes for multi-selection
export let selectedMeshes = new Set();
export let currentTexture = 'none';
export let isMultiSelectMode = false;

// Debug function
export function debugModel() {
  if (!shoeModel) {
    console.log("❌ No model loaded");
    return;
  }
  
  console.log("=== DEBUG MODEL ===");
  console.log("Available meshes:", Array.from(meshDictionary.keys()));
  console.log("Multi-select mode:", isMultiSelectMode);
  console.log("Selected meshes:", selectedMeshes.size);
}

// Get layer metadata by mesh name
export function getLayerMetadata(meshName) {
  return layerMetadata[meshName] || {
    ...layerMetadata.default,
    name: `${layerMetadata.default.name} ${meshName.replace('Object_', '')}`
  };
}

// Get material type properties
export function getMaterialType(type) {
  return materialTypes[type] || materialTypes.leather;
}

// Function to toggle multi-selection mode
export function toggleMultiSelect() {
  isMultiSelectMode = !isMultiSelectMode;
  
  if (!isMultiSelectMode) {
    // Clear multi-selection when turning off
    clearMultiSelection();
  } else if (selectedMesh) {
    // Add current selection to multi-select
    selectedMeshes.add(selectedMesh);
  }
  
  console.log(`🔘 Multi-select mode: ${isMultiSelectMode ? 'ON' : 'OFF'}`);
  return isMultiSelectMode;
}

// Clear multi-selection
function clearMultiSelection() {
  selectedMeshes.forEach(mesh => {
    resetMeshToOriginal(mesh);
  });
  selectedMeshes.clear();
}

// Reset mesh to original material
function resetMeshToOriginal(mesh) {
  const originalMat = originalMaterials.get(mesh.uuid);
  if (originalMat) {
    mesh.material = originalMat.clone();
    mesh.material.needsUpdate = true;
  }
}

// Select mesh by name (updated for multi-select)
export function selectMeshByName(meshName) {
  if (!shoeModel) {
    console.warn("⚠️ No model loaded yet");
    return false;
  }
  
  // Check if mesh exists in dictionary
  if (!meshDictionary.has(meshName)) {
    console.warn(`⚠️ Mesh "${meshName}" not found in dictionary`);
    return false;
  }
  
  const mesh = meshDictionary.get(meshName);
  
  if (isMultiSelectMode) {
    // Multi-select mode: toggle selection
    if (selectedMeshes.has(mesh)) {
      // Deselect
      selectedMeshes.delete(mesh);
      resetMeshToOriginal(mesh);
      console.log(`➖ Removed from selection: ${meshName}`);
    } else {
      // Select
      selectedMeshes.add(mesh);
      highlightMesh(mesh);
      console.log(`➕ Added to selection: ${meshName}`);
    }
    
    // Update UI
    if (window.updateMultiSelection) {
      window.updateMultiSelection(Array.from(selectedMeshes).map(m => m.name), selectedMeshes.size);
    }
    
    return true;
  } else {
    // Single select mode
    // Clear previous selection
    if (selectedMesh) {
      const originalMat = originalMaterials.get(selectedMesh.uuid);
      if (originalMat) {
        selectedMesh.material = originalMat.clone();
        selectedMesh.material.needsUpdate = true;
        console.log(`🔵 Cleared selection: ${selectedMesh.name}`);
      }
    }
    
    // Clear multi-selection
    clearMultiSelection();
    
    // Get the mesh
    selectedMesh = mesh;
    
    // Get layer metadata
    const metadata = getLayerMetadata(meshName);
    const materialType = getMaterialType(metadata.type);
    
    // Highlight the selected mesh
    highlightMesh(mesh);
    
    console.log(`🎯 Selected: ${metadata.name} (${materialType.name})`);
    
    // Trigger UI update with metadata
    if (window.updateSelectedLayer) {
      window.updateSelectedLayer(meshName, metadata, materialType);
    }
    
    // Force render update
    if (window.renderer && window.camera) {
      window.renderer.render(scene, window.camera);
    }
    
    return true;
  }
}

// Highlight a mesh (yellow)
function highlightMesh(mesh) {
  const highlightMaterial = new MeshBasicMaterial({
    color: 0xffff00,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7
  });
  
  mesh.material = highlightMaterial;
  mesh.material.needsUpdate = true;
}

// Select multiple meshes by names
export function selectMultipleMeshes(meshNames) {
  if (!isMultiSelectMode) {
    isMultiSelectMode = true;
  }
  
  clearMultiSelection();
  
  meshNames.forEach(meshName => {
    if (meshDictionary.has(meshName)) {
      const mesh = meshDictionary.get(meshName);
      selectedMeshes.add(mesh);
      highlightMesh(mesh);
    }
  });
  
  console.log(`✅ Selected ${selectedMeshes.size} meshes`);
  
  if (window.updateMultiSelection) {
    window.updateMultiSelection(meshNames, selectedMeshes.size);
  }
  
  return selectedMeshes.size;
}

// Select all meshes
export function selectAllMeshes() {
  if (!isMultiSelectMode) {
    isMultiSelectMode = true;
  }
  
  clearMultiSelection();
  
  meshDictionary.forEach((mesh, name) => {
    selectedMeshes.add(mesh);
    highlightMesh(mesh);
  });
  
  console.log(`✅ Selected ALL ${selectedMeshes.size} meshes`);
  
  if (window.updateMultiSelection) {
    window.updateMultiSelection(Array.from(meshDictionary.keys()), selectedMeshes.size);
  }
  
  return selectedMeshes.size;
}

// Select meshes by category
export function selectMeshesByCategory(category) {
  if (!isMultiSelectMode) {
    isMultiSelectMode = true;
  }
  
  clearMultiSelection();
  
  Object.entries(layerMetadata).forEach(([meshName, metadata]) => {
    if (metadata.category === category && meshDictionary.has(meshName)) {
      const mesh = meshDictionary.get(meshName);
      selectedMeshes.add(mesh);
      highlightMesh(mesh);
    }
  });
  
  console.log(`✅ Selected ${selectedMeshes.size} meshes in category: ${category}`);
  
  if (window.updateMultiSelection) {
    window.updateMultiSelection(
      Array.from(selectedMeshes).map(m => m.name), 
      selectedMeshes.size
    );
  }
  
  return selectedMeshes.size;
}

// Select meshes by material type
export function selectMeshesByMaterialType(materialType) {
  if (!isMultiSelectMode) {
    isMultiSelectMode = true;
  }
  
  clearMultiSelection();
  
  Object.entries(layerMetadata).forEach(([meshName, metadata]) => {
    if (metadata.type === materialType && meshDictionary.has(meshName)) {
      const mesh = meshDictionary.get(meshName);
      selectedMeshes.add(mesh);
      highlightMesh(mesh);
    }
  });
  
  console.log(`✅ Selected ${selectedMeshes.size} meshes with material: ${materialType}`);
  
  if (window.updateMultiSelection) {
    window.updateMultiSelection(
      Array.from(selectedMeshes).map(m => m.name), 
      selectedMeshes.size
    );
  }
  
  return selectedMeshes.size;
}

// Clear all selections
export function clearAllSelections() {
  if (selectedMesh) {
    resetMeshToOriginal(selectedMesh);
    selectedMesh = null;
  }
  
  clearMultiSelection();
  isMultiSelectMode = false;
  
  console.log('🔄 Cleared all selections');
  
  if (window.updateMultiSelection) {
    window.updateMultiSelection([], 0);
  }
  
  if (window.renderer && window.camera) {
    window.renderer.render(scene, window.camera);
  }
}

// Get selected mesh names
export function getSelectedMeshNames() {
  if (selectedMeshes.size > 0) {
    return Array.from(selectedMeshes).map(mesh => mesh.name);
  } else if (selectedMesh) {
    return [selectedMesh.name];
  }
  return [];
}

// Get selected mesh count
export function getSelectedMeshCount() {
  if (selectedMeshes.size > 0) {
    return selectedMeshes.size;
  } else if (selectedMesh) {
    return 1;
  }
  return 0;
}

// Change color of selected mesh(s) with material type consideration
export function changeSelectedMeshColor(colorHex) {
  let appliedCount = 0;
  
  if (selectedMeshes.size > 0) {
    // Apply to multiple selected meshes
    selectedMeshes.forEach(mesh => {
      applyColorToMesh(mesh, colorHex);
      appliedCount++;
    });
  } else if (selectedMesh) {
    // Apply to single selected mesh
    applyColorToMesh(selectedMesh, colorHex);
    appliedCount = 1;
  } else {
    console.warn("⚠️ No mesh selected. Please select a layer first.");
    return false;
  }
  
  console.log(`🎨 Applied color to ${appliedCount} mesh(es)`);
  
  // Force render update
  if (window.renderer && window.camera) {
    window.renderer.render(scene, window.camera);
  }
  
  return appliedCount > 0;
}

// Apply color to a single mesh (with texture support)
function applyColorToMesh(mesh, colorHex) {
  const metadata = getLayerMetadata(mesh.name);
  const materialType = getMaterialType(metadata.type);
  
  let newMaterial;
  
  if (currentTexture !== 'none' && availableTextures[currentTexture]) {
    // Create material with texture
    const texture = textureLoader.load(availableTextures[currentTexture].url);
    const textureInfo = availableTextures[currentTexture];
    
    if (textureInfo.repeat) {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(textureInfo.repeat[0], textureInfo.repeat[1]);
    }
    
    newMaterial = new MeshStandardMaterial({
      map: texture,
      color: colorHex,
      side: THREE.DoubleSide,
      metalness: materialType.metalness,
      roughness: materialType.roughness
    });
  } else {
    // Create material without texture
    newMaterial = new MeshStandardMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      metalness: materialType.metalness,
      roughness: materialType.roughness
    });
  }
  
  mesh.material = newMaterial;
  mesh.material.needsUpdate = true;
  
  // Update the original materials map
  originalMaterials.set(mesh.uuid, newMaterial.clone());
}

// Apply texture to selected mesh(s)
export function applyTextureToSelected(textureKey) {
  if (!textureKey || !availableTextures[textureKey]) {
    console.warn(`⚠️ Texture "${textureKey}" not found`);
    return false;
  }
  
  currentTexture = textureKey;
  let appliedCount = 0;
  
  if (selectedMeshes.size > 0) {
    // Apply to multiple selected meshes
    selectedMeshes.forEach(mesh => {
      applyTextureToMesh(mesh, textureKey);
      appliedCount++;
    });
  } else if (selectedMesh) {
    // Apply to single selected mesh
    applyTextureToMesh(selectedMesh, textureKey);
    appliedCount = 1;
  } else {
    console.warn("⚠️ No mesh selected");
    return false;
  }
  
  console.log(`🖼️ Applied texture "${textureKey}" to ${appliedCount} mesh(es)`);
  
  if (window.renderer && window.camera) {
    window.renderer.render(scene, window.camera);
  }
  
  return appliedCount > 0;
}

// Apply texture to a single mesh
function applyTextureToMesh(mesh, textureKey) {
  if (textureKey === 'none') {
    // Remove texture, keep current color
    const currentColor = mesh.material.color;
    const metadata = getLayerMetadata(mesh.name);
    const materialType = getMaterialType(metadata.type);
    
    mesh.material = new MeshStandardMaterial({
      color: currentColor,
      side: THREE.DoubleSide,
      metalness: materialType.metalness,
      roughness: materialType.roughness
    });
  } else if (availableTextures[textureKey]) {
    const texture = textureLoader.load(availableTextures[textureKey].url);
    const textureInfo = availableTextures[textureKey];
    const currentColor = mesh.material.color;
    const metadata = getLayerMetadata(mesh.name);
    const materialType = getMaterialType(metadata.type);
    
    if (textureInfo.repeat) {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(textureInfo.repeat[0], textureInfo.repeat[1]);
    }
    
    mesh.material = new MeshStandardMaterial({
      map: texture,
      color: currentColor,
      side: THREE.DoubleSide,
      metalness: materialType.metalness,
      roughness: materialType.roughness
    });
  }
  
  mesh.material.needsUpdate = true;
  originalMaterials.set(mesh.uuid, mesh.material.clone());
}

// Change color of specific mesh by name with material type
export function changeMeshColorByName(meshName, colorHex) {
  if (!shoeModel) {
    console.warn("⚠️ No model loaded");
    return false;
  }
  
  const mesh = meshDictionary.get(meshName);
  if (!mesh) {
    console.warn(`⚠️ Mesh "${meshName}" not found`);
    return false;
  }
  
  const metadata = getLayerMetadata(meshName);
  const materialType = getMaterialType(metadata.type);
  
  const newMaterial = new MeshStandardMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    metalness: materialType.metalness,
    roughness: materialType.roughness
  });
  
  mesh.material = newMaterial;
  mesh.material.needsUpdate = true;
  
  // Update original materials
  originalMaterials.set(mesh.uuid, newMaterial.clone());
  
  console.log(`🎨 Changed "${metadata.name}" to #${colorHex.toString(16)}`);
  
  if (window.renderer && window.camera) {
    window.renderer.render(scene, window.camera);
  }
  
  return true;
}

// Apply material type to mesh(s) (leather, canvas, etc.)
export function applyMaterialTypeToMesh(meshName, materialType) {
  if (!shoeModel) return false;
  
  let appliedCount = 0;
  
  if (selectedMeshes.size > 0) {
    // Apply to multiple selected meshes
    selectedMeshes.forEach(mesh => {
      if (applyMaterialTypeToSingleMesh(mesh, materialType)) {
        appliedCount++;
      }
    });
  } else if (selectedMesh) {
    // Apply to single selected mesh
    if (applyMaterialTypeToSingleMesh(selectedMesh, materialType)) {
      appliedCount = 1;
    }
  } else if (meshDictionary.has(meshName)) {
    // Apply to specific mesh by name
    const mesh = meshDictionary.get(meshName);
    if (applyMaterialTypeToSingleMesh(mesh, materialType)) {
      appliedCount = 1;
    }
  } else {
    console.warn(`⚠️ Mesh "${meshName}" not found`);
    return false;
  }
  
  console.log(`🏷️ Applied ${materialType} material to ${appliedCount} mesh(es)`);
  
  if (window.renderer && window.camera && appliedCount > 0) {
    window.renderer.render(scene, window.camera);
  }
  
  return appliedCount > 0;
}

// Apply material type to single mesh
function applyMaterialTypeToSingleMesh(mesh, materialType) {
  const typeInfo = getMaterialType(materialType);
  const currentColor = mesh.material.color;
  const currentTexture = mesh.material.map;
  
  let newMaterial;
  
  if (currentTexture) {
    // Keep texture, update material properties
    newMaterial = new MeshStandardMaterial({
      map: currentTexture,
      color: currentColor,
      side: THREE.DoubleSide,
      metalness: typeInfo.metalness,
      roughness: typeInfo.roughness
    });
  } else {
    // No texture, just update material properties
    newMaterial = new MeshStandardMaterial({
      color: currentColor,
      side: THREE.DoubleSide,
      metalness: typeInfo.metalness,
      roughness: typeInfo.roughness
    });
  }
  
  mesh.material = newMaterial;
  mesh.material.needsUpdate = true;
  
  // Update metadata
  if (layerMetadata[mesh.name]) {
    layerMetadata[mesh.name].type = materialType;
  }
  
  originalMaterials.set(mesh.uuid, newMaterial.clone());
  return true;
}

// Get available material types
export function getAvailableMaterialTypes() {
  return Object.entries(materialTypes).map(([key, value]) => ({
    id: key,
    name: value.name,
    icon: value.icon,
    defaultColor: value.defaultColor
  }));
}

// Get available textures
export function getAvailableTextures() {
  return Object.entries(availableTextures).map(([key, value]) => ({
    id: key,
    name: value.name,
    icon: value.icon || '🖼️',
    colorOnly: value.colorOnly || false
  }));
}

// Load and apply custom image texture
export function applyCustomTexture(imageFile, repeatX = 2, repeatY = 2) {
  if (!imageFile) return false;
  
  const reader = new FileReader();
  
  reader.onload = function(event) {
    const texture = new THREE.Texture();
    const image = new Image();
    
    image.onload = function() {
      texture.image = image;
      texture.needsUpdate = true;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(repeatX, repeatY);
      
      let appliedCount = 0;
      
      // Apply texture to selected meshes
      if (selectedMeshes.size > 0) {
        selectedMeshes.forEach(mesh => {
          const currentColor = mesh.material.color;
          const metadata = getLayerMetadata(mesh.name);
          const materialType = getMaterialType(metadata.type);
          
          mesh.material = new MeshStandardMaterial({
            map: texture,
            color: currentColor,
            side: THREE.DoubleSide,
            metalness: materialType.metalness,
            roughness: materialType.roughness
          });
          mesh.material.needsUpdate = true;
          appliedCount++;
        });
      } else if (selectedMesh) {
        const currentColor = selectedMesh.material.color;
        const metadata = getLayerMetadata(selectedMesh.name);
        const materialType = getMaterialType(metadata.type);
        
        selectedMesh.material = new MeshStandardMaterial({
          map: texture,
          color: currentColor,
          side: THREE.DoubleSide,
          metalness: materialType.metalness,
          roughness: materialType.roughness
        });
        selectedMesh.material.needsUpdate = true;
        appliedCount = 1;
      }
      
      console.log(`🖼️ Applied custom texture to ${appliedCount} mesh(es)`);
      
      if (window.renderer && window.camera) {
        window.renderer.render(scene, window.camera);
      }
    };
    
    image.src = event.target.result;
  };
  
  reader.readAsDataURL(imageFile);
  return true;
}

// Reset all colors to original
export function resetAllColors() {
  if (!shoeModel) {
    console.warn("⚠️ No model loaded");
    return;
  }
  
  console.log("🔄 Resetting all colors...");
  
  shoeModel.traverse((child) => {
    if (child.isMesh) {
      const originalMat = originalMaterials.get(child.uuid);
      if (originalMat) {
        child.material = originalMat.clone();
        child.material.needsUpdate = true;
      }
    }
  });
  
  selectedMesh = null;
  clearMultiSelection();
  currentTexture = 'none';
  console.log("✅ All colors reset");
  
  if (window.renderer && window.camera) {
    window.renderer.render(scene, window.camera);
  }
}

// Reset specific mesh to original color
export function resetMeshColor(meshName) {
  if (!shoeModel) return false;
  
  const mesh = meshDictionary.get(meshName);
  if (!mesh) return false;
  
  const originalMat = originalMaterials.get(mesh.uuid);
  if (originalMat) {
    mesh.material = originalMat.clone();
    mesh.material.needsUpdate = true;
    console.log(`🔄 Reset "${meshName}" to original color`);
    return true;
  }
  
  return false;
}

// Export model with metadata
export function exportModel() {
  const designData = {
    timestamp: new Date().toISOString(),
    currentTexture: currentTexture,
    layers: Array.from(meshDictionary.keys()).map(meshName => {
      const mesh = meshDictionary.get(meshName);
      const metadata = getLayerMetadata(meshName);
      return {
        id: meshName,
        name: metadata.name,
        materialType: metadata.type,
        color: mesh.material.color.getHex(),
        hasTexture: !!mesh.material.map,
        position: mesh.position.toArray()
      };
    })
  };
  
  console.log("📤 Exporting design:", designData);
  
  // Create downloadable JSON
  const dataStr = JSON.stringify(designData, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
  
  const exportFileDefaultName = `shoe-design-${new Date().getTime()}.json`;
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
  
  return designData;
}

// Get all mesh names with metadata
export function getAllMeshNames() {
  return Array.from(meshDictionary.keys());
}

// Get all layers with metadata
export function getAllLayersWithMetadata() {
  return Array.from(meshDictionary.keys()).map(meshName => {
    const mesh = meshDictionary.get(meshName);
    const metadata = getLayerMetadata(meshName);
    const materialType = getMaterialType(metadata.type);
    
    return {
      id: meshName,
      name: metadata.name,
      displayName: `${materialType.icon} ${metadata.name}`,
      materialType: metadata.type,
      materialName: materialType.name,
      category: metadata.category,
      canHaveTexture: metadata.canHaveTexture,
      currentColor: mesh.material?.color.getHex() || 0xFFFFFF,
      hasTexture: !!mesh.material?.map
    };
  });
}

// Get layers by category
export function getLayersByCategory() {
  const layers = getAllLayersWithMetadata();
  const categories = {};
  
  layers.forEach(layer => {
    if (!categories[layer.category]) {
      categories[layer.category] = [];
    }
    categories[layer.category].push(layer);
  });
  
  return categories;
}

// Get selected mesh name
export function getSelectedMeshName() {
  return selectedMesh ? selectedMesh.name : null;
}

// Get current color of selected mesh
export function getSelectedMeshColor() {
  if (!selectedMesh || !selectedMesh.material) return null;
  return selectedMesh.material.color.getHex();
}

// Get current texture
export function getCurrentTexture() {
  return currentTexture;
}

// Main load function
export function loadShoe() {
  console.log("🚀 Starting to load shoe model...");
  
  // Check if renderer is available
  if (!window.renderer || !window.renderer.domElement) {
    console.warn("⚠️ Renderer not ready, waiting...");
    setTimeout(loadShoe, 100);
    return;
  }
  
  const loader = new GLTFLoader();

  loader.load(
    "/models/canvas_shoe_mlti_layer.glb",
    // "/models/tooth.glb",
    // "/models/shoe2.glb",

    (gltf) => {
      shoeModel = gltf.scene;
      
      console.log("✅ Model loaded successfully!");
      
      // Clear dictionary
      meshDictionary.clear();
      
      // Store original materials and build dictionary
      shoeModel.traverse((child) => {
        if (child.isMesh) {
          // Store in dictionary for quick access
          meshDictionary.set(child.name, child);
          
          // Store original material
          if (child.material) {
            originalMaterials.set(child.uuid, child.material.clone());
            
            // Apply default material properties based on metadata
            const metadata = getLayerMetadata(child.name);
            const materialType = getMaterialType(metadata.type);
            
            child.material.metalness = materialType.metalness;
            child.material.roughness = materialType.roughness;
            child.material.needsUpdate = true;
          }
        }
      });
      
      console.log(`📊 Total meshes: ${meshDictionary.size}`);
      console.log("📋 Available layers with metadata:", getAllLayersWithMetadata());

      // Calculate bounding box
      const bbox = new Box3().setFromObject(shoeModel);
      const center = bbox.getCenter(new Vector3());
      const size = bbox.getSize(new Vector3());
      
      // Scale the model
      const targetDepth = 5;
      const scaleFactor = targetDepth / size.z;
      shoeModel.scale.set(scaleFactor, scaleFactor, scaleFactor);
      
      // Center the model
      const bboxAfter = new Box3().setFromObject(shoeModel);
      const centerAfter = bboxAfter.getCenter(new Vector3());
      shoeModel.position.set(-centerAfter.x, -centerAfter.y, -centerAfter.z);
      
      // Position camera
      if (window.camera) {
        const sizeAfter = bboxAfter.getSize(new Vector3());
        const maxDimension = Math.max(sizeAfter.x, sizeAfter.y, sizeAfter.z);
        const cameraDistance = maxDimension * 3;
        
        window.camera.position.set(0, sizeAfter.y * 0.5, cameraDistance);
        window.camera.lookAt(0, 0, 0);
        
        if (window.controls) {
          window.controls.target.set(0, 0, 0);
          window.controls.update();
        }
      }

      // Ensure materials are properly set
      shoeModel.traverse((child) => {
        if (child.isMesh) {
          child.visible = true;
          if (child.material) {
            child.material = child.material.clone();
            child.material.side = THREE.DoubleSide;
            child.material.needsUpdate = true;
          }
        }
      });

      // Add to scene
      scene.add(shoeModel);
      console.log("✅ Model added to scene");

      // Force render update
      if (window.renderer && window.camera) {
        window.renderer.render(scene, window.camera);
      }

      // Setup click selection
      setupClickSelection();

      // Get layers and build UI
      const layers = getAllLayersWithMetadata();
      console.log("✅ Layers detected:", layers);
      
      // Build UI with the layers
      buildColorUI(layers, shoeModel);
    },

    (progress) => {
      const percent = (progress.loaded / progress.total) * 100;
      console.log(`📥 Loading: ${percent.toFixed(2)}%`);
      
      // Update loading progress if element exists
      const progressBar = document.getElementById('loading-progress');
      if (progressBar) {
        progressBar.style.width = `${percent}%`;
      }
    },

    (error) => {
      console.error("❌ Error loading model:", error);
      
      // Show error message
      const loadingOverlay = document.getElementById('loading-overlay');
      if (loadingOverlay) {
        loadingOverlay.innerHTML = `
          <div style="text-align: center; color: white;">
            <h2>❌ Error Loading Model</h2>
            <p>${error.message}</p>
            <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer;">
              Reload Page
            </button>
          </div>
        `;
      }
    }
  );
}

// Setup click selection
function setupClickSelection() {
  if (!shoeModel || !window.renderer) return;
  
  const canvas = window.renderer.domElement;
  canvas.style.cursor = 'pointer';
  
  // Remove existing listener to avoid duplicates
  canvas.removeEventListener('click', onCanvasClick);
  canvas.addEventListener('click', onCanvasClick);
  
  console.log("🖱️ Click selection enabled");
}

function onCanvasClick(event) {
  if (!shoeModel || !window.camera || !window.renderer) return false;
  
  const rect = window.renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  
  raycaster.setFromCamera(mouse, window.camera);
  const intersects = raycaster.intersectObject(shoeModel, true);
  
  if (intersects.length > 0) {
    const clickedMesh = intersects[0].object;
    const meshName = clickedMesh.name;
    
    // Select the clicked mesh
    selectMeshByName(meshName);
    return true;
  }
  
  return false;
}

// Make functions globally available
window.selectMeshByName = selectMeshByName;
window.changeSelectedMeshColor = changeSelectedMeshColor;
window.changeMeshColorByName = changeMeshColorByName;
window.applyMaterialTypeToMesh = applyMaterialTypeToMesh;
window.applyTextureToSelected = applyTextureToSelected;
window.applyCustomTexture = applyCustomTexture;
window.toggleMultiSelect = toggleMultiSelect;
window.selectMultipleMeshes = selectMultipleMeshes;
window.selectAllMeshes = selectAllMeshes;
window.selectMeshesByCategory = selectMeshesByCategory;
window.selectMeshesByMaterialType = selectMeshesByMaterialType;
window.clearAllSelections = clearAllSelections;
window.getSelectedMeshNames = getSelectedMeshNames;
window.getSelectedMeshCount = getSelectedMeshCount;
window.getCurrentTexture = getCurrentTexture;
window.resetAllColors = resetAllColors;
window.resetMeshColor = resetMeshColor;
window.exportModel = exportModel;
window.getAllMeshNames = getAllMeshNames;
window.getAllLayersWithMetadata = getAllLayersWithMetadata;
window.getLayersByCategory = getLayersByCategory;
window.getSelectedMeshName = getSelectedMeshName;
window.getSelectedMeshColor = getSelectedMeshColor;
window.getAvailableMaterialTypes = getAvailableMaterialTypes;
window.getAvailableTextures = getAvailableTextures;
window.debugModel = debugModel;

// Export all
export default {
  shoeModel,
  selectedMesh,
  selectedMeshes,
  isMultiSelectMode,
  currentTexture,
  originalMaterials,
  meshDictionary,
  layerMetadata,
  materialTypes,
  availableTextures,
  loadShoe,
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
  getCurrentTexture,
  resetAllColors,
  resetMeshColor,
  exportModel,
  getAllMeshNames,
  getAllLayersWithMetadata,
  getLayersByCategory,
  getSelectedMeshName,
  getSelectedMeshColor,
  getAvailableMaterialTypes,
  getAvailableTextures,
  debugModel
};