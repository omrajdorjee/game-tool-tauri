import React, { useState, useEffect } from 'react';
import { 
  GamepadIcon, 
  MonitorIcon, 
  SettingsIcon, 
  PlayIcon, 
  EyeIcon,
  RefreshCwIcon,
  SearchIcon,
  XIcon,
  MinusIcon
} from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import '../GameTool.css';

const Launcher = () => {
  const [activeTab, setActiveTab] = useState('games');
  const [games, setGames] = useState([]);
  const [displays, setDisplays] = useState([]);
  const [selectedDisplay, setSelectedDisplay] = useState(null);
  const [overlaySettings, setOverlaySettings] = useState({
    enabled: false,
    display_id: 0,
    opacity: 0.9,
    position: 'top-left',
    scale: 1.0,
    auto_hide: false
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadGames();
    loadDisplays();
  }, []);

  const loadGames = async () => {
    setLoading(true);
    try {
      const gamesList = await invoke('scan_steam_games');
      setGames(gamesList);
    } catch (error) {
      console.error('Error loading games:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDisplays = async () => {
    try {
      const displaysList = await invoke('get_displays');
      setDisplays(displaysList);
      if (displaysList.length > 0 && !selectedDisplay) {
        setSelectedDisplay(displaysList[0]);
        setOverlaySettings(prev => ({ ...prev, display_id: displaysList[0].id }));
      }
    } catch (error) {
      console.error('Error loading displays:', error);
    }
  };

  const launchGame = async (gameId) => {
    try {
      await invoke('launch_game', { gameId });
      // Update game status
      setGames(prev => prev.map(game => 
        game.id === gameId 
          ? { ...game, is_running: true }
          : game
      ));
    } catch (error) {
      console.error('Error launching game:', error);
    }
  };

  const toggleOverlay = async () => {
    try {
      if (overlaySettings.enabled) {
        await invoke('close_overlay_window', { displayId: overlaySettings.display_id });
        setOverlaySettings(prev => ({ ...prev, enabled: false }));
      } else {
        await invoke('create_overlay_window', { 
          displayId: overlaySettings.display_id, 
          settings: overlaySettings 
        });
        setOverlaySettings(prev => ({ ...prev, enabled: true }));
      }
    } catch (error) {
      console.error('Error toggling overlay:', error);
    }
  };

  const updateOverlaySettings = async (newSettings) => {
    const updatedSettings = { ...overlaySettings, ...newSettings };
    setOverlaySettings(updatedSettings);
    
    // If overlay is currently enabled, update it with new settings
    if (overlaySettings.enabled) {
      try {
        await invoke('update_overlay_settings', {
          displayId: updatedSettings.display_id,
          settings: updatedSettings
        });
      } catch (error) {
        console.error('Error updating overlay settings:', error);
      }
    }
  };

  const testOverlay = async () => {
    try {
      // Create a temporary overlay for testing
      await invoke('create_overlay_window', { 
        displayId: overlaySettings.display_id, 
        settings: overlaySettings 
      });
      
      // Close it after 5 seconds
      setTimeout(async () => {
        try {
          await invoke('close_overlay_window', { displayId: overlaySettings.display_id });
        } catch (error) {
          console.error('Error closing test overlay:', error);
        }
      }, 5000);
    } catch (error) {
      console.error('Error testing overlay:', error);
    }
  };

  const filteredGames = games.filter(game => 
    game.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const minimizeWindow = async () => {
    const window = getCurrentWindow();
    await window.minimize();
  };

  const closeWindow = async () => {
    const window = getCurrentWindow();
    await window.close();
  };

  return (
    <div className="launcher">
      {/* Sidebar Navigation */}
      <div className="launcher-sidebar">
        <div className="launcher-header">
          <h1 className="launcher-title">Game Tool Pro</h1>
          <p className="launcher-subtitle">Gaming Overlay System</p>
        </div>
        
        <nav className="launcher-nav">
          <button
            className={`nav-item ${activeTab === 'games' ? 'active' : ''}`}
            onClick={() => setActiveTab('games')}
          >
            <GamepadIcon />
            Games
          </button>
          
          <button
            className={`nav-item ${activeTab === 'overlay' ? 'active' : ''}`}
            onClick={() => setActiveTab('overlay')}
          >
            <MonitorIcon />
            Overlay Settings
          </button>
          
          <button
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <SettingsIcon />
            Settings
          </button>
        </nav>

        {/* Window Controls */}
        <div style={{ 
          position: 'absolute', 
          top: '10px', 
          right: '10px', 
          display: 'flex', 
          gap: '5px' 
        }}>
          <button 
            onClick={minimizeWindow}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              color: 'white',
              padding: '5px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            <MinusIcon size={14} />
          </button>
          <button 
            onClick={closeWindow}
            style={{
              background: 'rgba(255,0,0,0.6)',
              border: 'none',
              color: 'white',
              padding: '5px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            <XIcon size={14} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="launcher-main">
        <div className="main-header">
          <h2 className="main-title">
            {activeTab === 'games' && 'Game Library'}
            {activeTab === 'overlay' && 'Overlay Configuration'}
            {activeTab === 'settings' && 'Application Settings'}
          </h2>
          <p className="main-subtitle">
            {activeTab === 'games' && 'Manage and launch your games'}
            {activeTab === 'overlay' && 'Configure overlay display settings'}
            {activeTab === 'settings' && 'Customize application preferences'}
          </p>
        </div>

        <div className="main-content">
          {/* Games Tab */}
          {activeTab === 'games' && (
            <div>
              {/* Search and Refresh */}
              <div style={{ 
                display: 'flex', 
                gap: '15px', 
                marginBottom: '25px',
                alignItems: 'center'
              }}>
                <div style={{ 
                  position: 'relative', 
                  flex: '1',
                  maxWidth: '400px'
                }}>
                  <SearchIcon 
                    size={18} 
                    style={{ 
                      position: 'absolute', 
                      left: '12px', 
                      top: '50%', 
                      transform: 'translateY(-50%)',
                      color: '#b0b0b0'
                    }} 
                  />
                  <input
                    type="text"
                    placeholder="Search games..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      background: 'rgba(0,0,0,0.6)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      padding: '12px 12px 12px 40px',
                      color: 'white',
                      fontSize: '1rem',
                      width: '100%'
                    }}
                  />
                </div>
                
                <button 
                  className="btn btn-secondary"
                  onClick={loadGames}
                  disabled={loading}
                >
                  <RefreshCwIcon size={16} />
                  {loading ? 'Scanning...' : 'Refresh'}
                </button>
              </div>

              {/* Games Grid */}
              {loading ? (
                <div className="loading">
                  <div className="loading-spinner"></div>
                  <p>Scanning for games...</p>
                </div>
              ) : filteredGames.length > 0 ? (
                <div className="games-grid">
                  {filteredGames.map((game) => (
                    <div key={game.id} className="game-card">
                      <div className="game-icon">
                        <GamepadIcon size={32} />
                      </div>
                      <h3 className="game-name">{game.name}</h3>
                      <p className="game-path">{game.path}</p>
                      <div className="game-actions">
                        <button 
                          className="btn btn-primary"
                          onClick={() => launchGame(game.id)}
                          disabled={game.is_running}
                        >
                          <PlayIcon size={16} />
                          {game.is_running ? 'Running' : 'Launch'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <GamepadIcon />
                  <h3 className="empty-title">No Games Found</h3>
                  <p className="empty-description">
                    Click "Refresh" to scan for installed games, or check your Steam installation.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Overlay Settings Tab */}
          {activeTab === 'overlay' && (
            <div>
              {/* Overlay Toggle */}
              <div className="display-settings">
                <h3 className="settings-title">Overlay Control</h3>
                <div className="overlay-controls">
                  <div 
                    className={`toggle-switch ${overlaySettings.enabled ? 'active' : ''}`}
                    onClick={toggleOverlay}
                  >
                    <div className="toggle-slider"></div>
                  </div>
                  <span>Overlay {overlaySettings.enabled ? 'Enabled' : 'Disabled'}</span>
                  <button className="btn btn-secondary" onClick={testOverlay}>
                    <EyeIcon size={16} />
                    Test Overlay
                  </button>
                </div>
              </div>

              {/* Display Selection */}
              <div className="display-settings">
                <h3 className="settings-title">Target Display</h3>
                <div className="display-grid">
                  {displays.map((display) => (
                    <div
                      key={display.id}
                      className={`display-option ${
                        selectedDisplay?.id === display.id ? 'selected' : ''
                      }`}
                      onClick={() => {
                        setSelectedDisplay(display);
                        updateOverlaySettings({ display_id: display.id });
                      }}
                    >
                      <h4 className="display-name">
                        {display.name} {display.is_primary ? '(Primary)' : ''}
                      </h4>
                      <p className="display-info">
                        {display.width} × {display.height} at ({display.x}, {display.y})
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Overlay Customization */}
              <div className="display-settings">
                <h3 className="settings-title">Overlay Customization</h3>
                <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#ffffff' }}>
                      Opacity: {Math.round(overlaySettings.opacity * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={overlaySettings.opacity}
                      onChange={(e) => updateOverlaySettings({ 
                        opacity: parseFloat(e.target.value) 
                      })}
                      style={{ width: '100%' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#ffffff' }}>
                      Scale: {Math.round(overlaySettings.scale * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="2"
                      step="0.1"
                      value={overlaySettings.scale}
                      onChange={(e) => updateOverlaySettings({ 
                        scale: parseFloat(e.target.value) 
                      })}
                      style={{ width: '100%' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#ffffff' }}>
                      Position
                    </label>
                    <select
                      value={overlaySettings.position}
                      onChange={(e) => updateOverlaySettings({ 
                        position: e.target.value 
                      })}
                      style={{
                        background: 'rgba(0,0,0,0.6)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '6px',
                        padding: '8px',
                        color: 'white',
                        width: '100%'
                      }}
                    >
                      <option value="top-left">Top Left</option>
                      <option value="top-right">Top Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="center">Center</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div>
              <div className="display-settings">
                <h3 className="settings-title">General Settings</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Start with Windows</span>
                    <div className="toggle-switch">
                      <div className="toggle-slider"></div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Minimize to System Tray</span>
                    <div className="toggle-switch active">
                      <div className="toggle-slider"></div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Auto-detect Games</span>
                    <div className="toggle-switch active">
                      <div className="toggle-slider"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="display-settings">
                <h3 className="settings-title">About</h3>
                <div style={{ color: '#b0b0b0', lineHeight: '1.6' }}>
                  <p><strong>Game Tool Pro</strong> v1.0.0</p>
                  <p>A comprehensive gaming overlay and launcher tool built with Tauri and React.</p>
                  <p style={{ marginTop: '15px' }}>
                    <strong>Features:</strong>
                  </p>
                  <ul style={{ marginLeft: '20px', marginTop: '10px' }}>
                    <li>Steam game detection and launching</li>
                    <li>Multi-display overlay support</li>
                    <li>Real-time game stats display</li>
                    <li>Customizable overlay positioning</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Launcher;
