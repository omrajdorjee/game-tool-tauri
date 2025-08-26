import React, { useEffect } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';

const OverlayBackground = ({ opacity = 0.3, color = 'rgba(29, 165, 136, 0.541)' }) => {
  useEffect(() => {
    // Ensure the background window is click-through at OS level
    const appWindow = getCurrentWindow();
    appWindow.setIgnoreCursorEvents(true).catch((error) => {
      console.error('Failed to enable click-through:', error);
    });
    return () => {
      appWindow.setIgnoreCursorEvents(false).catch((error) => {
        console.error('Failed to disable click-through:', error);
      });
    };
  }, []);

  return (
    <div 
  className="overlay-background-separate"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        background: color,
        zIndex: 999, // Behind the HUD but above everything else
        pointerEvents: 'none', // Complete click-through
      }}
    />
  );
};

export default OverlayBackground;
