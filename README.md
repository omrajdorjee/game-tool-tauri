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
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Rust (latest stable)** - [Install via rustup](https://rustup.rs/)
- **Windows** (for Windows-specific features like Steam detection)
- **Git** - [Download here](https://git-scm.com/)

### Quick Start Commands

After cloning this repository, you have two options:

#### Option 1: Automated Setup (Recommended)

**Windows:**
```bash
# Make the batch file executable and run it
setup.bat
```

**macOS/Linux:**
```bash
# Make the script executable and run it
chmod +x setup.sh
./setup.sh
```

#### Option 2: Manual Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/omrajdorjee/game-tool-tauri.git
   cd game-tool-tauri
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Install Rust (if not already installed)**:
   ```bash
   # On Windows, download and run rustup-init.exe from https://rustup.rs/
   # Or use winget:
   winget install Rustlang.Rustup
   ```

4. **Verify Rust installation**:
   ```bash
   rustc --version
   cargo --version
   ```

5. **Run in development mode**:
   ```bash
   npm run tauri dev
   ```

### Alternative Commands

- **Build for production**:
  ```bash
  npm run tauri build
  ```

- **Run frontend only (for UI development)**:
  ```bash
  npm run dev
  ```

- **Clean build cache**:
  ```bash
  # Clean Rust build cache
  cd src-tauri && cargo clean && cd ..
  # Clean Node modules
  rm -rf node_modules && npm install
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

### Setup Issues

**Node.js not found**:
```bash
# Check if Node.js is installed
node --version
npm --version

# If not installed, download from https://nodejs.org/
```

**Rust not found**:
```bash
# Check if Rust is installed
rustc --version
cargo --version

# If not installed:
# Windows: Download from https://rustup.rs/ or use winget install Rustlang.Rustup
# macOS/Linux: curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

**Tauri CLI issues**:
```bash
# Install Tauri CLI globally if needed
npm install -g @tauri-apps/cli

# Or use npx instead of npm run
npx tauri dev
```

**Port 1420 already in use**:
```bash
# Kill existing processes
taskkill /F /IM node.exe
# Or change the port in vite.config.js
```

**Windows Defender/Antivirus blocking build**:
- Add the project folder to your antivirus exclusions
- Particularly the `src-tauri/target/` folder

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
