// utils/getLayers.js - Make sure this returns proper objects
export function getLayers(model) {
  if (!model) {
    console.warn('No model provided to getLayers');
    return [];
  }
  
  const layers = [];
  
  model.traverse((child) => {
    if (child.isMesh) {
      // Make sure we have a proper name
      const layerName = child.name || `Unnamed_${child.uuid.slice(0, 8)}`;
      
      layers.push({
        name: layerName,
        mesh: child,
        uuid: child.uuid
      });
    }
  });
  
  console.log(`🔍 Found ${layers.length} layers:`, layers.map(l => l.name));
  return layers;
}