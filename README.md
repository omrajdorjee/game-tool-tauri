# Game Tool Pro - Advanced Gaming Overlay System

A comprehensive gaming overlay and launcher tool built with **Tauri** (Rust) and **React** that provides real-time game statistics display and game management features.

## Features

### 🎮 Launcher
- **Steam Game Detection**: Automatically scans and displays installed Steam games
- **Multi-Display Support**: Choose which monitor/display to show the overlay on
- **Game Library Management**: Launch games directly from the tool
- **Modern UI**: Dark theme with smooth animations and responsive design

### 🎯 Overlay System
- **Real-time Stats Display**: Health, ammo, level, experience, and score
- **God of War Style UI**: Inspired by the game design shown in your screenshots
- **Customizable Positioning**: Top-left, top-right, bottom-left, bottom-right, or center
- **Adjustable Settings**: Opacity, scale, and auto-hide options
- **Multi-Monitor Support**: Deploy overlay to specific displays
- **Always-on-Top**: Overlay stays visible over games
- **Transparent Background**: Non-intrusive dimmed overlay

### ⚙️ Configuration
- **Display Selection**: Choose target monitor for overlay
- **Overlay Customization**: Adjust opacity, scale, and position
- **Auto-start Options**: Start with Windows integration
- **System Tray**: Minimize to tray functionality

## Screenshots

The overlay design matches the God of War interface style you provided:
- Health bar with gradient coloring (red/orange/green based on health level)
- Ammo counter with clean numeric display
- Status indicators (ACTIVE, COMBAT, BUFFED)
- Additional progress bars for Rage and Stamina
- Real-time timestamps

## Technical Stack

- **Frontend**: React 19 with modern hooks
- **Backend**: Tauri 2.x with Rust
- **UI Components**: Lucide React icons
- **Styling**: Custom CSS with modern design patterns
- **Build System**: Vite for fast development

## Project Structure

```
game-tool/
├── src/                          # React frontend
│   ├── components/
│   │   ├── Launcher.jsx         # Main launcher interface
│   │   └── Overlay.jsx          # Game overlay component
│   ├── App.jsx                  # Main app router
│   ├── GameTool.css            # Styles for the entire app
│   └── main.jsx                # React entry point
├── src-tauri/                   # Rust backend
│   ├── src/
│   │   ├── lib.rs              # Main Tauri commands
│   │   └── main.rs             # Entry point
│   ├── Cargo.toml              # Rust dependencies
│   └── tauri.conf.json         # Tauri configuration
├── public/                      # Static assets
├── package.json                # Node.js dependencies
└── README.md                   # This file
```

## Installation & Development

### Prerequisites
- Node.js 18+
- Rust (latest stable)
- Windows (for Windows-specific features)

### Setup
1. **Clone and install dependencies**:
   ```bash
   cd game-tool
   npm install
   ```

2. **Run in development mode**:
   ```bash
   npm run tauri dev
   ```

3. **Build for production**:
   ```bash
   npm run tauri build
   ```

## Usage

### Launcher Features
1. **Games Tab**: Browse and launch your Steam games
2. **Overlay Settings**: Configure overlay display and positioning
3. **Settings**: Application preferences and about information

### Overlay Controls
1. Click "Overlay Settings" in the launcher
2. Select your target display from available monitors
3. Toggle overlay on/off with the switch
4. Customize opacity, scale, and position
5. Click "Test Overlay" to preview

### Game Stats Integration
The overlay displays simulated game statistics that update in real-time:
- Health with visual bar and color coding
- Ammunition count
- Player level and experience points
- Game score
- Additional meters (Rage, Stamina)

## Tauri Commands (Rust Backend)

- `scan_steam_games()` - Detects installed Steam games
- `get_displays()` - Lists available monitors/displays
- `launch_game(game_id)` - Launches a specific game
- `create_overlay_window()` - Creates overlay on selected display
- `close_overlay_window()` - Closes the overlay
- `get_game_stats()` - Retrieves current game statistics (simulated)

## Future Enhancements

### Planned Features
- **Real Game Integration**: Hook into actual game memory/APIs
- **More Game Support**: Beyond Steam (Epic, Origin, GOG)
- **Custom Themes**: Multiple overlay designs
- **Hotkey Support**: Keyboard shortcuts for overlay control
- **Statistics Logging**: Game session tracking and analytics
- **Plugin System**: Support for community-created overlays

### Advanced Features
- **Game Process Detection**: Automatically detect running games
- **Memory Reading**: Extract real-time stats from game processes
- **Network Integration**: Share stats with friends or streaming platforms
- **Voice Integration**: Control overlay with voice commands

## Known Limitations

- Currently uses simulated game data (not real game stats)
- Windows-specific Steam detection
- Basic overlay positioning (can be enhanced)
- Single overlay instance per display

## Contributing

1. Fork the repository
2. Create feature branches
3. Test thoroughly on Windows
4. Submit pull requests with clear descriptions

## License

This project is for educational and personal use. Ensure compliance with game publishers' terms of service when hooking into game processes.

## Troubleshooting

### Common Issues
- **Port 1420 already in use**: Stop other Tauri/Vite processes
- **Games not detected**: Check Steam installation path
- **Overlay not visible**: Verify display settings and game compatibility
- **Compilation errors**: Ensure Rust and Node.js are up to date

### Performance Tips
- Close unnecessary background applications
- Use dedicated GPU for better performance
- Adjust overlay opacity for minimal game impact

---

**Game Tool Pro** - Elevate your gaming experience with professional-grade overlay technology! 🚀🎮
