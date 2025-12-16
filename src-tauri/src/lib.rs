// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

mod commands;

use commands::*;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            // Workspace commands
            create_workspace,
            load_workspace,
            save_workspace,
            
            // ZIP export/import commands
            export_workspace_zip,
            import_workspace_zip,
            create_zip_from_files,
            
            // Hash commands (OSINT)
            hash_file,
            hash_string,
            hash_files_batch,
            
            // File utilities
            list_directory,
            copy_file_fast,
            read_file_base64,
            get_file_size,
            path_exists,
            create_directory,
            delete_path,
            
            // JSON utilities
            parse_json_file,
            write_json_file,
            merge_json,
            
            // Search/stats
            search_in_files,
            get_workspace_stats,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
