import { useState, useEffect } from "react";
import { getCurrentWindow } from '@tauri-apps/api/window';
import Launcher from './components/Launcher';
import Overlay from './components/Overlay';
import OverlayBackground from './components/OverlayBackground';
import "./GameTool.css";

function App() {
  const [windowType, setWindowType] = useState('launcher');
  const [overlayMode, setOverlayMode] = useState('hud'); // 'bg' | 'hud'

  useEffect(() => {
    // Determine window type based on window label
    const detectWindowType = async () => {
      try {
  const appWindow = getCurrentWindow();
  const label = appWindow.label;
  const params = new URLSearchParams(window.location.search);
        const mode = params.get('overlay');
        if (mode === 'bg' || mode === 'hud') setOverlayMode(mode);
        
        if (label.includes('overlay')) {
          setWindowType('overlay');
        } else {
          setWindowType('launcher');
        }
      } catch (error) {
        console.error('Error detecting window type:', error);
        setWindowType('launcher');
      }
    };

    detectWindowType();
  }, []);

  // Render appropriate component based on window type
  if (windowType === 'overlay') {
    // Background window renders only the click-through layer
    if (overlayMode === 'bg') return <OverlayBackground />;
    // HUD window renders the overlay UI
    return <Overlay />;
  }

  return <Launcher />;
}

export default App;
