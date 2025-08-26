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
    
    // For now, we'll provide simulated displays but with more realistic positioning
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
    
    displays.push(DisplayInfo {
        id: 2,
        name: "Third Display".to_string(),
        width: 1366,
        height: 768,
        x: 3840,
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
async fn create_overlay_window(app_handle: tauri::AppHandle, display_id: u32, settings: OverlaySettings) -> Result<(), String> {
    use tauri::{WebviewWindowBuilder, WebviewUrl};
    
    // Get display information
    let displays = get_displays().await?;
    let target_display = displays.iter().find(|d| d.id == display_id);
    
    let (pos_x, pos_y, width, height) = if let Some(display) = target_display {
        (display.x as f64, display.y as f64, display.width as f64, display.height as f64)
    } else {
        // Fallback to primary display
        (0.0, 0.0, 1920.0, 1080.0)
    };
    
    // Create URL with settings parameters including display id for control from the frontend
    let settings_params = format!(
        "?display_id={}&opacity={}&scale={}&position={}",
        display_id,
        settings.opacity,
        settings.scale,
        settings.position
    );
    
    // Create a dedicated BACKGROUND window that covers the entire display and is click-through.
    let bg_label = format!("overlay-bg-{}", display_id);
    let _bg_window = WebviewWindowBuilder::new(
        &app_handle,
        &bg_label,
        WebviewUrl::App(format!("{}&overlay=bg", settings_params).into())
    )
    .title("Game Overlay Background")
    .inner_size(width, height)
    .position(pos_x, pos_y)
    .decorations(false)
    .always_on_top(true)
    .skip_taskbar(true)
    .transparent(true)
    .resizable(false)
    .fullscreen(true)
    .build()
    .map_err(|e| format!("Failed to create overlay background window: {}", e))?;

    // Make it click-through at OS level (so the game remains interactive beneath it)
    if let Some(w) = app_handle.get_webview_window(&bg_label) {
        let _ = w.set_ignore_cursor_events(true);
    }

    // Create a smaller HUD window that stays on top and is interactive.
    let hud_label = format!("overlay-hud-{}", display_id);

    // Estimate HUD size based on scale
    let base_width: f64 = 400.0 * settings.scale;
    let base_height: f64 = 320.0 * settings.scale;
    let padding: f64 = 50.0;

    // Compute HUD position within target display
    let (hud_x, hud_y) = match settings.position.as_str() {
        "top-left" => (pos_x + padding, pos_y + padding),
        "top-right" => (pos_x + width - base_width - padding, pos_y + padding),
        "bottom-left" => (pos_x + padding, pos_y + height - base_height - padding),
        "bottom-right" => (pos_x + width - base_width - padding, pos_y + height - base_height - padding),
        "center" => (pos_x + (width - base_width) / 2.0, pos_y + (height - base_height) / 2.0),
        _ => (pos_x + padding, pos_y + padding),
    };

    WebviewWindowBuilder::new(
        &app_handle,
        &hud_label,
        WebviewUrl::App(format!("{}&overlay=hud", settings_params).into())
    )
    .title("Game Overlay HUD")
    .inner_size(base_width, base_height)
    .position(hud_x, hud_y)
    .decorations(false)
    .always_on_top(true)
    .skip_taskbar(true)
    .transparent(true)
    .resizable(false)
    .build()
    .map_err(|e| format!("Failed to create overlay HUD window: {}", e))?;

    Ok(())
}

#[tauri::command]
async fn close_overlay_window(app_handle: tauri::AppHandle, display_id: u32) -> Result<(), String> {
    let hud_label = format!("overlay-hud-{}", display_id);
    let bg_label = format!("overlay-bg-{}", display_id);

    if let Some(window) = app_handle.get_webview_window(&hud_label) {
        window.close().map_err(|e| format!("Failed to close overlay HUD: {}", e))?;
    }
    if let Some(window) = app_handle.get_webview_window(&bg_label) {
        window.close().map_err(|e| format!("Failed to close overlay background: {}", e))?;
    }

    Ok(())
}

#[tauri::command]
async fn update_overlay_settings(app_handle: tauri::AppHandle, display_id: u32, settings: OverlaySettings) -> Result<(), String> {
    // Close both HUD and background and recreate with new settings
    let _ = close_overlay_window(app_handle.clone(), display_id).await;
    // Small delay to ensure windows are closed
    tokio::time::sleep(tokio::time::Duration::from_millis(100)).await;
    create_overlay_window(app_handle, display_id, settings).await?;
    
    Ok(())
}

#[tauri::command]
async fn toggle_overlay_click_through(app_handle: tauri::AppHandle, display_id: u32, ignore_clicks: bool) -> Result<(), String> {
    // Target the background overlay window for click-through toggling
    let window_label = format!("overlay-bg-{}", display_id);
    if let Some(window) = app_handle.get_webview_window(&window_label) {
        window.set_ignore_cursor_events(ignore_clicks)
            .map_err(|e| format!("Failed to toggle click-through: {}", e))?;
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

#[tauri::command]
async fn set_window_click_through_native(app_handle: tauri::AppHandle, enable: bool) -> Result<(), String> {
    // Get the main window
    if let Some(main_window) = app_handle.get_webview_window("main") {
        #[cfg(target_os = "windows")]
        {
            use windows::Win32::Foundation::HWND;
            use windows::Win32::UI::WindowsAndMessaging::{GetWindowLongW, SetWindowLongW, GWL_EXSTYLE, WS_EX_LAYERED, WS_EX_TRANSPARENT};

            // Get the native window handle using Tauri's hwnd method
            if let Ok(hwnd) = main_window.hwnd() {
                let hwnd = HWND(hwnd.0 as _);
                
                unsafe {
                    // Get current extended window styles
                    let current_style = GetWindowLongW(hwnd, GWL_EXSTYLE);
                    
                    if enable {
                        // Add transparent and layered styles for click-through
                        let new_style = current_style | WS_EX_LAYERED.0 as i32 | WS_EX_TRANSPARENT.0 as i32;
                        SetWindowLongW(hwnd, GWL_EXSTYLE, new_style);
                    } else {
                        // Remove transparent style but keep layered for proper rendering
                        let new_style = (current_style | WS_EX_LAYERED.0 as i32) & !(WS_EX_TRANSPARENT.0 as i32);
                        SetWindowLongW(hwnd, GWL_EXSTYLE, new_style);
                    }
                }
                
                return Ok(());
            }
        }
        
        return Err("Failed to get window handle".to_string());
    }
    
    Err("Failed to get main window".to_string())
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
            update_overlay_settings,
            toggle_overlay_click_through,
            set_window_click_through_native,
            get_game_stats
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
