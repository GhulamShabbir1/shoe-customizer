// main.js
import './style.css';
import { setupScene } from './scene/setupScene.js';
import { loadShoe } from './scene/loadModel.js';

// Initialize the app
async function initApp() {
  try {
    // Setup 3D scene first
    await setupScene();
    
    // Hide loading overlay
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
      setTimeout(() => {
        loadingOverlay.style.opacity = '0';
        setTimeout(() => {
          loadingOverlay.style.display = 'none';
        }, 300);
      }, 500);
    }
    
    // Load shoe model
    loadShoe();
    
  } catch (error) {
    console.error('Failed to initialize app:', error);
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
      loadingOverlay.innerHTML = `
        <div style="text-align: center; color: white; padding: 40px;">
          <h2 style="color: #f44336;">❌ Initialization Error</h2>
          <p>${error.message}</p>
          <button onclick="location.reload()" style="margin-top: 20px; padding: 12px 24px; background: #f44336; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold;">
            Reload Application
          </button>
        </div>
      `;
    }
  }
}

// Add instructions to page
function addInstructions() {
  const instructions = document.createElement('div');
  instructions.className = 'instructions';
  instructions.innerHTML = `
    <h3>🛠️ How to Customize:</h3>
    <p>1. <strong>Select a part</strong> from the panel or click directly on the shoe</p>
    <p>2. <strong>Choose a material type</strong> (leather, canvas, rubber, etc.)</p>
    <p>3. <strong>Pick a color</strong> using the color picker or material presets</p>
    <p>4. <strong>Apply changes</strong> to see them on the 3D model</p>
    <p>5. <strong>Drag to rotate</strong> • <strong>Scroll to zoom</strong> • <strong>Right-click to pan</strong></p>
    <p>6. <strong>Export</strong> your design when finished!</p>
  `;
  document.body.appendChild(instructions);
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  initApp();
  addInstructions();
});

// Export for potential module usage
export { initApp };