use serde::{Deserialize, Serialize};
use tauri::Manager;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct GameInfo {
    id: String,
    name: String,
    path: String,
    executable: String,
    icon: Option<String>,
    is_running: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DisplayInfo {
    id: u32,
    name: String,
    width: u32,
    height: u32,
    x: i32,
    y: i32,
    is_primary: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct OverlaySettings {
    enabled: bool,
    display_id: u32,
    opacity: f64,
    position: String,
    scale: f64,
    auto_hide: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct GameStats {
    health: u32,
    max_health: u32,
    ammo: u32,
    max_ammo: u32,
    level: u32,
    experience: u32,
    score: u32,
}

#[tauri::command]
async fn scan_steam_games() -> Result<Vec<GameInfo>, String> {
    let mut games = Vec::new();
    
    // Add demo games for now
    games.push(GameInfo {
        id: "demo_gow".to_string(),
        name: "God of War (Demo)".to_string(),
        path: "C:\\Games\\GodOfWar".to_string(),
        executable: "gow.exe".to_string(),
        icon: None,
        is_running: false,
    });
    
    games.push(GameInfo {
        id: "demo_witcher".to_string(),
        name: "The Witcher 3 (Demo)".to_string(),
        path: "C:\\Games\\Witcher3".to_string(),
        executable: "witcher3.exe".to_string(),
        icon: None,
        is_running: false,
    });
    
    games.push(GameInfo {
        id: "demo_cyberpunk".to_string(),
        name: "Cyberpunk 2077 (Demo)".to_string(),
        path: "C:\\Games\\Cyberpunk2077".to_string(),
        executable: "cyberpunk.exe".to_string(),
        icon: None,
        is_running: false,
    });
    
    Ok(games)
}

#[tauri::command]
async fn get_displays() -> Result<Vec<DisplayInfo>, String> {
    let mut displays = Vec::new();
    
    // Add default displays for demo
    displays.push(DisplayInfo {
        id: 0,
        name: "Primary Display".to_string(),
        width: 1920,
        height: 1080,
        x: 0,
        y: 0,
        is_primary: true,
    });
    
    displays.push(DisplayInfo {
        id: 1,
        name: "Secondary Display".to_string(),
        width: 1920,
        height: 1080,
        x: 1920,
        y: 0,
        is_primary: false,
    });
    
    Ok(displays)
}

#[tauri::command]
async fn launch_game(game_id: String) -> Result<bool, String> {
    println!("Launching game: {}", game_id);
    Ok(true)
}

#[tauri::command]
async fn create_overlay_window(app_handle: tauri::AppHandle, display_id: u32, _settings: OverlaySettings) -> Result<(), String> {
    use tauri::{WebviewWindowBuilder, WebviewUrl};
    
    let _window = WebviewWindowBuilder::new(
        &app_handle,
        format!("overlay-{}", display_id),
        WebviewUrl::App("/".into())
    )
    .title("Game Overlay")
    .inner_size(400.0, 300.0)
    .position(100.0, 100.0)
    .decorations(false)
    .always_on_top(true)
    .skip_taskbar(true)
    .transparent(true)
    .resizable(false)
    .build()
    .map_err(|e| format!("Failed to create overlay window: {}", e))?;
    
    Ok(())
}

#[tauri::command]
async fn close_overlay_window(app_handle: tauri::AppHandle, display_id: u32) -> Result<(), String> {
    let window_label = format!("overlay-{}", display_id);
    
    if let Some(window) = app_handle.get_webview_window(&window_label) {
        window.close().map_err(|e| format!("Failed to close overlay: {}", e))?;
    }
    
    Ok(())
}

#[tauri::command]
async fn get_game_stats(_game_id: String) -> Result<GameStats, String> {
    use rand::Rng;
    let mut rng = rand::thread_rng();
    
    Ok(GameStats {
        health: rng.gen_range(20..=100),
        max_health: 100,
        ammo: rng.gen_range(5..=30),
        max_ammo: 30,
        level: rng.gen_range(1..=50),
        experience: rng.gen_range(0..=10000),
        score: rng.gen_range(0..=999999),
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            scan_steam_games,
            get_displays,
            launch_game,
            create_overlay_window,
            close_overlay_window,
            get_game_stats
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
