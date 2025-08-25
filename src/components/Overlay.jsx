import React, { useState, useEffect } from 'react';
import { XIcon } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import '../GameTool.css';

const Overlay = () => {
  const [gameStats, setGameStats] = useState({
    health: 75,
    max_health: 100,
    ammo: 18,
    max_ammo: 30,
    level: 42,
    experience: 7650,
    score: 145230
  });
  const [isVisible, setIsVisible] = useState(true);
  const [overlaySettings, setOverlaySettings] = useState({
    opacity: 0.9,
    scale: 1.0,
    position: 'top-left'
  });

  useEffect(() => {
    // Get overlay settings from window storage or URL params
    const getOverlaySettings = async () => {
      try {
        // You can pass settings via URL parameters or localStorage
        const urlParams = new URLSearchParams(window.location.search);
        const settings = {
          opacity: parseFloat(urlParams.get('opacity')) || 0.9,
          scale: parseFloat(urlParams.get('scale')) || 1.0,
          position: urlParams.get('position') || 'top-left'
        };
        setOverlaySettings(settings);
      } catch (error) {
        console.error('Error getting overlay settings:', error);
      }
    };

    // Disable right-click context menu
    const preventContextMenu = (e) => {
      e.preventDefault();
      return false;
    };

    // Add event listeners
    document.addEventListener('contextmenu', preventContextMenu);
    
    getOverlaySettings();

    // Cleanup
    return () => {
      document.removeEventListener('contextmenu', preventContextMenu);
    };
  }, []);

  useEffect(() => {
    // Update game stats periodically (simulate real-time data)
    const interval = setInterval(async () => {
      try {
        const stats = await invoke('get_game_stats', { gameId: 'demo_gow' });
        setGameStats(stats);
      } catch (error) {
        console.error('Error fetching game stats:', error);
      }
    }, 2000);

    // Add keyboard shortcut for closing overlay (ESC key)
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeOverlay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearInterval(interval);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const closeOverlay = async () => {
    try {
      console.log('Closing overlay window...'); // Debug log
      
      // First, hide the overlay visually
      setIsVisible(false);
      
      // Then close the window
      const window = getCurrentWindow();
      await window.close();
    } catch (error) {
      console.error('Error closing overlay:', error);
      // Ensure overlay is hidden even if window.close() fails
      setIsVisible(false);
    }
  };

  // Toggle click-through functionality
  const toggleClickThrough = async (ignoreClicks) => {
    try {
      // Extract display ID from current URL or use default
      const urlParams = new URLSearchParams(window.location.search);
      const displayId = parseInt(urlParams.get('displayId')) || 0;
      
      await invoke('toggle_overlay_click_through', { 
        displayId: displayId, 
        ignoreClicks: ignoreClicks 
      });
    } catch (error) {
      console.error('Error toggling click-through:', error);
    }
  };

  // Handle mouse enter/leave on HUD for click-through management
  const handleHudMouseEnter = () => {
    // Enable interaction when hovering over HUD
    toggleClickThrough(false); // Disable window-level click-through
    const hudElement = document.querySelector('.overlay-hud');
    if (hudElement) {
      hudElement.style.pointerEvents = 'all'; // Enable CSS pointer events
    }
  };

  const handleHudMouseLeave = () => {
    // Disable interaction when not hovering over HUD
    toggleClickThrough(true); // Enable window-level click-through
    const hudElement = document.querySelector('.overlay-hud');
    if (hudElement) {
      hudElement.style.pointerEvents = 'none'; // Disable CSS pointer events
    }
  };

  const getHealthColor = (health, maxHealth) => {
    const percentage = (health / maxHealth) * 100;
    if (percentage > 60) return '#00ff44';
    if (percentage > 30) return '#ffaa00';
    return '#ff4444';
  };

  const getHealthBarWidth = (health, maxHealth) => {
    return `${(health / maxHealth) * 100}%`;
  };

  const getHudPosition = () => {
    const baseSize = 350 * overlaySettings.scale;
    const padding = 50;
    
    switch (overlaySettings.position) {
      case 'top-left':
        return { top: padding, left: padding };
      case 'top-right':
        return { top: padding, right: padding };
      case 'bottom-left':
        return { bottom: padding, left: padding };
      case 'bottom-right':
        return { bottom: padding, right: padding };
      case 'center':
        return { 
          top: '50%', 
          left: '50%', 
          transform: 'translate(-50%, -50%)' 
        };
      default:
        return { top: padding, left: padding };
    }
  };

  if (!isVisible) return null;

  return (
    <div className="overlay-container">
      {/* Dim background that allows click-through */}
      <div className="overlay-background"></div>
      
      {/* Interactive HUD menu */}
      <div 
        className="overlay-hud" 
        onMouseEnter={handleHudMouseEnter}
        onMouseLeave={handleHudMouseLeave}
        style={{
          ...getHudPosition(),
          transform: `scale(${overlaySettings.scale}) ${getHudPosition().transform || ''}`,
          transformOrigin: 'top left',
          minWidth: `${350 * overlaySettings.scale}px`,
          maxHeight: '90vh',
          overflow: 'auto'
        }}
      >
        {/* Header */}
        <div className="hud-header">
          <h3 className="hud-title">Game Stats</h3>
          <button className="hud-close" onClick={closeOverlay}>
            <XIcon size={18} />
          </button>
        </div>

        {/* Health Bar (God of War Style) */}
        <div className="health-bar">
          <div className="health-label">Health</div>
          <div className="health-progress">
            <div 
              className="health-fill" 
              style={{ 
                width: getHealthBarWidth(gameStats.health, gameStats.max_health),
                background: `linear-gradient(90deg, ${getHealthColor(gameStats.health, gameStats.max_health)} 0%, ${getHealthColor(gameStats.health, gameStats.max_health)}88 100%)`
              }}
            >
              <div className="health-text">
                {gameStats.health} / {gameStats.max_health}
              </div>
            </div>
          </div>
        </div>

        {/* Ammo Display */}
        <div className="stat-row">
          <span className="stat-label">Ammo</span>
          <div className="ammo-display">
            <div className="ammo-count">
              {gameStats.ammo}/{gameStats.max_ammo}
            </div>
            <div className="ammo-label">ROUNDS</div>
          </div>
        </div>

        {/* Level */}
        <div className="stat-row">
          <span className="stat-label">Level</span>
          <span className="stat-value" style={{ color: '#667eea' }}>
            {gameStats.level}
          </span>
        </div>

        {/* Experience */}
        <div className="stat-row">
          <span className="stat-label">Experience</span>
          <span className="stat-value" style={{ color: '#00ff44' }}>
            {gameStats.experience.toLocaleString()} XP
          </span>
        </div>

        {/* Score */}
        <div className="stat-row">
          <span className="stat-label">Score</span>
          <span className="stat-value" style={{ color: '#ffaa00' }}>
            {gameStats.score.toLocaleString()}
          </span>
        </div>

        {/* Status Indicators */}
        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          marginTop: '15px',
          justifyContent: 'space-between'
        }}>
          <div style={{
            background: 'rgba(0, 255, 68, 0.2)',
            border: '1px solid #00ff44',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '0.8rem',
            color: '#00ff44'
          }}>
            ACTIVE
          </div>
          
          <div style={{
            background: 'rgba(255, 170, 0, 0.2)',
            border: '1px solid #ffaa00',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '0.8rem',
            color: '#ffaa00'
          }}>
            COMBAT
          </div>
          
          <div style={{
            background: 'rgba(102, 126, 234, 0.2)',
            border: '1px solid #667eea',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '0.8rem',
            color: '#667eea'
          }}>
            BUFFED
          </div>
        </div>

        {/* Mini Progress Bars (Additional Stats) */}
        <div style={{ marginTop: '15px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <span style={{ fontSize: '0.9rem', color: '#b0b0b0' }}>Rage</span>
            <span style={{ fontSize: '0.8rem', color: '#ff4444' }}>85%</span>
          </div>
          <div style={{
            width: '100%',
            height: '6px',
            background: 'rgba(255, 255, 255, 0.51)',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: '85%',
              height: '100%',
              background: 'linear-gradient(90deg, #ff4444 0%, #ff6666 100%)',
              borderRadius: '3px'
            }}></div>
          </div>
        </div>

        <div style={{ marginTop: '10px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <span style={{ fontSize: '0.9rem', color: '#b0b0b0' }}>Stamina</span>
            <span style={{ fontSize: '0.8rem', color: '#00ff44' }}>92%</span>
          </div>
          <div style={{
            width: '100%',
            height: '6px',
            background: 'rgba(6, 0, 59, 0.18)',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: '92%',
              height: '100%',
              background: 'linear-gradient(90deg, #00ff44 0%, #44ff88 100%)',
              borderRadius: '3px'
            }}></div>
          </div>
        </div>

        {/* Timestamp */}
        <div style={{
          marginTop: '15px',
          padding: '10px 0',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          fontSize: '0.8rem',
          color: '#666',
          textAlign: 'center'
        }}>
          Last Updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};

export default Overlay;
