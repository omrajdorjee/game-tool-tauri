import { useState, useEffect } from "react";
import { getCurrentWindow } from '@tauri-apps/api/window';
import Launcher from './components/Launcher';
import Overlay from './components/Overlay';
import "./GameTool.css";

function App() {
  const [windowType, setWindowType] = useState('launcher');

  useEffect(() => {
    // Determine window type based on window label
    const detectWindowType = async () => {
      try {
        const window = getCurrentWindow();
        const label = window.label;
        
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
    return <Overlay />;
  }

  return <Launcher />;
}

export default App;
