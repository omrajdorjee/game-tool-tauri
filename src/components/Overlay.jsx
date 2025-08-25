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

    return () => clearInterval(interval);
  }, []);

  const closeOverlay = async () => {
    const window = getCurrentWindow();
    await window.close();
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

  if (!isVisible) return null;

  return (
    <div className="overlay">
      <div className="overlay-hud">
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
            background: 'rgba(255, 255, 255, 0.1)',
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
            background: 'rgba(255, 255, 255, 0.1)',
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
