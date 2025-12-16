// Tauri commands for MosaicFlow
// High-performance Rust implementations for file operations and computations

use serde::{Deserialize, Serialize};
use std::fs::{self, File};
use std::io::{copy, Read, Seek, Write};
use std::path::{Path, PathBuf};
use std::collections::HashMap;
use zip::write::FileOptions;
use zip::{ZipWriter, ZipArchive, CompressionMethod};
use sha2::{Sha256, Digest};
use md5;

// ==================== Types ====================

#[derive(Debug, Serialize, Deserialize)]
pub struct WorkspaceMetadata {
    pub name: String,
    pub description: String,
    #[serde(rename = "createdAt")]
    pub created_at: String,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
    pub version: String,
    pub viewport: Viewport,
    pub settings: WorkspaceSettings,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Viewport {
    pub x: f64,
    pub y: f64,
    pub zoom: f64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct WorkspaceSettings {
    #[serde(rename = "autoSave")]
    pub auto_save: bool,
    #[serde(rename = "autoSaveInterval")]
    pub auto_save_interval: u32,
    #[serde(rename = "snapToGrid")]
    pub snap_to_grid: bool,
    #[serde(rename = "gridSize")]
    pub grid_size: u32,
    #[serde(rename = "showMinimap")]
    pub show_minimap: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct WorkspaceData {
    pub metadata: WorkspaceMetadata,
    pub nodes: HashMap<String, serde_json::Value>,
    pub edges: HashMap<String, serde_json::Value>,
}

#[derive(Debug, Serialize)]
pub struct HashResult {
    pub md5: String,
    pub sha256: String,
    pub size: u64,
}

#[derive(Debug, Serialize)]
pub struct FileInfo {
    pub name: String,
    pub path: String,
    pub is_file: bool,
    pub is_dir: bool,
    pub size: u64,
}

#[derive(Debug, Serialize)]
pub struct ExportResult {
    pub success: bool,
    pub path: Option<String>,
    pub error: Option<String>,
    pub files_count: usize,
    pub total_size: u64,
}

// ==================== Workspace Commands ====================

/// Create a new workspace with the standard folder structure
#[tauri::command]
pub fn create_workspace(path: String, name: String) -> Result<WorkspaceData, String> {
    let workspace_path = Path::new(&path);
    
    // Create main folder
    fs::create_dir_all(workspace_path).map_err(|e| e.to_string())?;
    
    // Create subfolders
    let folders = ["notes", "images", "properties", "exports"];
    for folder in folders {
        fs::create_dir_all(workspace_path.join(folder)).map_err(|e| e.to_string())?;
    }
    
    // Create metadata
    let now = chrono::Utc::now().to_rfc3339();
    let metadata = WorkspaceMetadata {
        name: name.clone(),
        description: String::new(),
        created_at: now.clone(),
        updated_at: now,
        version: "1.0.0".to_string(),
        viewport: Viewport { x: 0.0, y: 0.0, zoom: 1.0 },
        settings: WorkspaceSettings {
            auto_save: true,
            auto_save_interval: 1000,
            snap_to_grid: true,
            grid_size: 15,
            show_minimap: true,
        },
    };
    
    let data = WorkspaceData {
        metadata,
        nodes: HashMap::new(),
        edges: HashMap::new(),
    };
    
    // Write workspace.json
    let json = serde_json::to_string_pretty(&data).map_err(|e| e.to_string())?;
    let metadata_path = workspace_path.join("workspace.json");
    fs::write(metadata_path, json).map_err(|e| e.to_string())?;
    
    Ok(data)
}

/// Load an existing workspace
#[tauri::command]
pub fn load_workspace(path: String) -> Result<WorkspaceData, String> {
    let metadata_path = Path::new(&path).join("workspace.json");
    
    if !metadata_path.exists() {
        return Err("Workspace not found".to_string());
    }
    
    let content = fs::read_to_string(metadata_path).map_err(|e| e.to_string())?;
    let data: WorkspaceData = serde_json::from_str(&content).map_err(|e| e.to_string())?;
    
    Ok(data)
}

/// Save workspace data
#[tauri::command]
pub fn save_workspace(path: String, data: WorkspaceData) -> Result<(), String> {
    let metadata_path = Path::new(&path).join("workspace.json");
    let json = serde_json::to_string_pretty(&data).map_err(|e| e.to_string())?;
    fs::write(metadata_path, json).map_err(|e| e.to_string())?;
    Ok(())
}

// ==================== ZIP Export Commands ====================

/// Export workspace folder to ZIP file
#[tauri::command]
pub fn export_workspace_zip(workspace_path: String, output_path: String) -> Result<ExportResult, String> {
    let workspace = PathBuf::from(&workspace_path);
    let output = PathBuf::from(&output_path);
    
    // Validate workspace exists and is a directory
    if !workspace.exists() {
        return Err(format!("Workspace path does not exist: {}", workspace_path));
    }
    if !workspace.is_dir() {
        return Err(format!("Workspace path is not a directory: {}", workspace_path));
    }
    
    // Create the ZIP file
    let file = File::create(&output)
        .map_err(|e| format!("Failed to create ZIP file '{}': {}", output_path, e))?;
    
    let mut zip = ZipWriter::new(file);
    let options = FileOptions::default()
        .compression_method(CompressionMethod::Deflated)
        .unix_permissions(0o755);
    
    let mut files_count = 0;
    let mut total_size: u64 = 0;
    
    // Get the workspace folder name to use as root in ZIP
    let workspace_name = workspace.file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("workspace");
    
    // Add the root directory entry
    zip.add_directory(format!("{}/", workspace_name), options)
        .map_err(|e| format!("Failed to add root directory: {}", e))?;
    
    // Recursively add all files and directories
    // We need to adjust the base for relative paths to include workspace name
    for entry in fs::read_dir(&workspace)
        .map_err(|e| format!("Failed to read workspace directory: {}", e))? 
    {
        let entry = entry.map_err(|e| format!("Failed to read entry: {}", e))?;
        let path = entry.path();
        
        // Build path with workspace name as prefix
        let relative_name = path.file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("");
        let name_in_zip = format!("{}/{}", workspace_name, relative_name);
        
        if path.is_file() {
            zip.start_file(&name_in_zip, options)
                .map_err(|e| format!("Failed to start file {}: {}", name_in_zip, e))?;
            
            let mut file = File::open(&path)
                .map_err(|e| format!("Failed to open file {:?}: {}", path, e))?;
            
            let bytes_copied = copy(&mut file, &mut zip)
                .map_err(|e| format!("Failed to copy file {}: {}", name_in_zip, e))?;
            
            files_count += 1;
            total_size += bytes_copied;
        } else if path.is_dir() {
            // Add directory entry
            let dir_name = format!("{}/", name_in_zip);
            zip.add_directory(&dir_name, options)
                .map_err(|e| format!("Failed to add directory {}: {}", dir_name, e))?;
            
            // Recursively add subdirectory contents
            add_directory_to_zip(&path, &name_in_zip, &mut zip, options, &mut files_count, &mut total_size)?;
        }
    }
    
    // Finalize the archive
    zip.finish()
        .map_err(|e| format!("Failed to finalize ZIP archive: {}", e))?;
    
    Ok(ExportResult {
        success: true,
        path: Some(output_path),
        error: None,
        files_count,
        total_size,
    })
}

/// Helper to recursively add directory contents to ZIP
fn add_directory_to_zip<T: Write + Seek>(
    dir_path: &Path,
    base_name: &str,
    zip: &mut ZipWriter<T>,
    options: FileOptions,
    files_count: &mut usize,
    total_size: &mut u64,
) -> Result<(), String> {
    for entry in fs::read_dir(dir_path)
        .map_err(|e| format!("Failed to read directory {:?}: {}", dir_path, e))? 
    {
        let entry = entry.map_err(|e| format!("Failed to read entry: {}", e))?;
        let path = entry.path();
        
        let file_name = path.file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("");
        let name_in_zip = format!("{}/{}", base_name, file_name);
        
        if path.is_file() {
            zip.start_file(&name_in_zip, options)
                .map_err(|e| format!("Failed to start file {}: {}", name_in_zip, e))?;
            
            let mut file = File::open(&path)
                .map_err(|e| format!("Failed to open file {:?}: {}", path, e))?;
            
            let bytes_copied = copy(&mut file, zip)
                .map_err(|e| format!("Failed to copy file {}: {}", name_in_zip, e))?;
            
            *files_count += 1;
            *total_size += bytes_copied;
        } else if path.is_dir() {
            let dir_name = format!("{}/", name_in_zip);
            zip.add_directory(&dir_name, options)
                .map_err(|e| format!("Failed to add directory {}: {}", dir_name, e))?;
            
            // Recurse
            add_directory_to_zip(&path, &name_in_zip, zip, options, files_count, total_size)?;
        }
    }
    Ok(())
}

/// Import workspace from ZIP file
#[tauri::command]
pub fn import_workspace_zip(zip_path: String, destination_path: String) -> Result<ExportResult, String> {
    let zip_file = File::open(&zip_path).map_err(|e| format!("Failed to open ZIP: {}", e))?;
    let mut archive = ZipArchive::new(zip_file).map_err(|e| format!("Invalid ZIP file: {}", e))?;
    
    let dest = Path::new(&destination_path);
    
    // Create destination directory
    fs::create_dir_all(dest).map_err(|e| format!("Failed to create destination: {}", e))?;
    
    let mut files_count = 0;
    let mut total_size: u64 = 0;
    
    for i in 0..archive.len() {
        let mut file = archive.by_index(i).map_err(|e| e.to_string())?;
        let outpath = match file.enclosed_name() {
            Some(path) => dest.join(path),
            None => continue,
        };
        
        if file.name().ends_with('/') {
            // Directory
            fs::create_dir_all(&outpath).map_err(|e| e.to_string())?;
        } else {
            // File
            if let Some(p) = outpath.parent() {
                if !p.exists() {
                    fs::create_dir_all(p).map_err(|e| e.to_string())?;
                }
            }
            let mut outfile = File::create(&outpath).map_err(|e| e.to_string())?;
            let mut buffer = Vec::new();
            file.read_to_end(&mut buffer).map_err(|e| e.to_string())?;
            outfile.write_all(&buffer).map_err(|e| e.to_string())?;
            
            files_count += 1;
            total_size += buffer.len() as u64;
        }
    }
    
    Ok(ExportResult {
        success: true,
        path: Some(destination_path),
        error: None,
        files_count,
        total_size,
    })
}

/// Create a ZIP from specific files (for selective export)
#[tauri::command]
pub fn create_zip_from_files(files: Vec<String>, output_path: String) -> Result<ExportResult, String> {
    let output = Path::new(&output_path);
    let file = File::create(output).map_err(|e| format!("Failed to create ZIP: {}", e))?;
    let mut zip = ZipWriter::new(file);
    let options = FileOptions::default()
        .compression_method(CompressionMethod::Deflated)
        .unix_permissions(0o755);
    
    let mut files_count = 0;
    let mut total_size: u64 = 0;
    
    for file_path in files {
        let path = Path::new(&file_path);
        if path.exists() && path.is_file() {
            let file_name = path.file_name()
                .ok_or("Invalid file name")?
                .to_string_lossy()
                .to_string();
            
            zip.start_file(&file_name, options)
                .map_err(|e| format!("Failed to start file {}: {}", file_name, e))?;
            
            let mut file = File::open(path)
                .map_err(|e| format!("Failed to open file {:?}: {}", path, e))?;
            
            let bytes_copied = copy(&mut file, &mut zip)
                .map_err(|e| format!("Failed to copy file {}: {}", file_name, e))?;
            
            files_count += 1;
            total_size += bytes_copied;
        }
    }
    
    zip.finish().map_err(|e| format!("Failed to finalize ZIP: {}", e))?;
    
    Ok(ExportResult {
        success: true,
        path: Some(output_path),
        error: None,
        files_count,
        total_size,
    })
}

// ==================== Hash Commands (OSINT) ====================

/// Calculate MD5 and SHA256 hashes of a file
#[tauri::command]
pub fn hash_file(path: String) -> Result<HashResult, String> {
    let file_path = Path::new(&path);
    let mut file = File::open(file_path).map_err(|e| e.to_string())?;
    let metadata = file.metadata().map_err(|e| e.to_string())?;
    
    let mut buffer = Vec::new();
    file.read_to_end(&mut buffer).map_err(|e| e.to_string())?;
    
    // Calculate MD5
    let md5_hash = format!("{:x}", md5::compute(&buffer));
    
    // Calculate SHA256
    let mut sha256 = Sha256::new();
    sha256.update(&buffer);
    let sha256_hash = format!("{:x}", sha256.finalize());
    
    Ok(HashResult {
        md5: md5_hash,
        sha256: sha256_hash,
        size: metadata.len(),
    })
}

/// Calculate hash of a string (for credential/hash nodes)
#[tauri::command]
pub fn hash_string(input: String, algorithm: String) -> Result<String, String> {
    match algorithm.to_lowercase().as_str() {
        "md5" => Ok(format!("{:x}", md5::compute(input.as_bytes()))),
        "sha256" => {
            let mut hasher = Sha256::new();
            hasher.update(input.as_bytes());
            Ok(format!("{:x}", hasher.finalize()))
        }
        _ => Err(format!("Unsupported algorithm: {}", algorithm)),
    }
}

/// Batch hash multiple files
#[tauri::command]
pub fn hash_files_batch(paths: Vec<String>) -> Result<HashMap<String, HashResult>, String> {
    let mut results = HashMap::new();
    
    for path in paths {
        match hash_file(path.clone()) {
            Ok(result) => { results.insert(path, result); }
            Err(_) => continue, // Skip files that can't be read
        }
    }
    
    Ok(results)
}

// ==================== File Utilities ====================

/// List directory contents with file info
#[tauri::command]
pub fn list_directory(path: String) -> Result<Vec<FileInfo>, String> {
    let dir_path = Path::new(&path);
    let mut files = Vec::new();
    
    for entry in fs::read_dir(dir_path).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let metadata = entry.metadata().map_err(|e| e.to_string())?;
        
        files.push(FileInfo {
            name: entry.file_name().to_string_lossy().to_string(),
            path: entry.path().to_string_lossy().to_string(),
            is_file: metadata.is_file(),
            is_dir: metadata.is_dir(),
            size: metadata.len(),
        });
    }
    
    Ok(files)
}

/// Copy file with progress (for large files)
#[tauri::command]
pub fn copy_file_fast(source: String, destination: String) -> Result<u64, String> {
    let bytes = fs::copy(&source, &destination).map_err(|e| e.to_string())?;
    Ok(bytes)
}

/// Read file as base64 (for images)
#[tauri::command]
pub fn read_file_base64(path: String) -> Result<String, String> {
    use base64::{Engine as _, engine::general_purpose};
    
    let mut file = File::open(&path).map_err(|e| e.to_string())?;
    let mut buffer = Vec::new();
    file.read_to_end(&mut buffer).map_err(|e| e.to_string())?;
    
    Ok(general_purpose::STANDARD.encode(&buffer))
}

/// Get file size without reading content
#[tauri::command]
pub fn get_file_size(path: String) -> Result<u64, String> {
    let metadata = fs::metadata(&path).map_err(|e| e.to_string())?;
    Ok(metadata.len())
}

/// Check if path exists
#[tauri::command]
pub fn path_exists(path: String) -> bool {
    Path::new(&path).exists()
}

/// Create directory recursively
#[tauri::command]
pub fn create_directory(path: String) -> Result<(), String> {
    fs::create_dir_all(&path).map_err(|e| e.to_string())
}

/// Delete file or directory
#[tauri::command]
pub fn delete_path(path: String, recursive: bool) -> Result<(), String> {
    let p = Path::new(&path);
    if p.is_file() {
        fs::remove_file(p).map_err(|e| e.to_string())
    } else if recursive {
        fs::remove_dir_all(p).map_err(|e| e.to_string())
    } else {
        fs::remove_dir(p).map_err(|e| e.to_string())
    }
}

// ==================== JSON Utilities ====================

/// Parse and validate JSON file
#[tauri::command]
pub fn parse_json_file(path: String) -> Result<serde_json::Value, String> {
    let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
    serde_json::from_str(&content).map_err(|e| e.to_string())
}

/// Write JSON to file with formatting
#[tauri::command]
pub fn write_json_file(path: String, data: serde_json::Value, pretty: bool) -> Result<(), String> {
    let content = if pretty {
        serde_json::to_string_pretty(&data)
    } else {
        serde_json::to_string(&data)
    }.map_err(|e| e.to_string())?;
    
    fs::write(&path, content).map_err(|e| e.to_string())
}

/// Merge two JSON objects
#[tauri::command]
pub fn merge_json(base: serde_json::Value, overlay: serde_json::Value) -> Result<serde_json::Value, String> {
    fn merge(base: &mut serde_json::Value, overlay: serde_json::Value) {
        match (base, overlay) {
            (serde_json::Value::Object(base_map), serde_json::Value::Object(overlay_map)) => {
                for (key, value) in overlay_map {
                    merge(base_map.entry(key).or_insert(serde_json::Value::Null), value);
                }
            }
            (base, overlay) => *base = overlay,
        }
    }
    
    let mut result = base;
    merge(&mut result, overlay);
    Ok(result)
}

// ==================== Search/Filter Commands ====================

/// Search files by content (grep-like)
#[tauri::command]
pub fn search_in_files(directory: String, pattern: String, extensions: Vec<String>) -> Result<Vec<String>, String> {
    let dir_path = Path::new(&directory);
    let mut matches = Vec::new();
    
    fn search_recursive(
        path: &Path,
        pattern: &str,
        extensions: &[String],
        matches: &mut Vec<String>,
    ) -> Result<(), String> {
        if path.is_file() {
            let ext = path.extension()
                .map(|e| e.to_string_lossy().to_string())
                .unwrap_or_default();
            
            if extensions.is_empty() || extensions.contains(&ext) {
                if let Ok(content) = fs::read_to_string(path) {
                    if content.contains(pattern) {
                        matches.push(path.to_string_lossy().to_string());
                    }
                }
            }
        } else if path.is_dir() {
            if let Ok(entries) = fs::read_dir(path) {
                for entry in entries.flatten() {
                    search_recursive(&entry.path(), pattern, extensions, matches)?;
                }
            }
        }
        Ok(())
    }
    
    search_recursive(dir_path, &pattern, &extensions, &mut matches)?;
    Ok(matches)
}

/// Get workspace statistics
#[tauri::command]
pub fn get_workspace_stats(path: String) -> Result<HashMap<String, serde_json::Value>, String> {
    let workspace_path = Path::new(&path);
    let mut stats: HashMap<String, serde_json::Value> = HashMap::new();
    
    // Count files in each folder
    let folders = ["notes", "images", "properties", "exports"];
    for folder in folders {
        let folder_path = workspace_path.join(folder);
        let count = if folder_path.exists() {
            fs::read_dir(&folder_path)
                .map(|entries| entries.count())
                .unwrap_or(0)
        } else {
            0
        };
        stats.insert(format!("{}_count", folder), serde_json::json!(count));
    }
    
    // Calculate total size
    fn dir_size(path: &Path) -> u64 {
        if path.is_file() {
            fs::metadata(path).map(|m| m.len()).unwrap_or(0)
        } else if path.is_dir() {
            fs::read_dir(path)
                .map(|entries| {
                    entries.filter_map(|e| e.ok())
                        .map(|e| dir_size(&e.path()))
                        .sum()
                })
                .unwrap_or(0)
        } else {
            0
        }
    }
    
    let total_size = dir_size(workspace_path);
    stats.insert("total_size".to_string(), serde_json::json!(total_size));
    stats.insert("total_size_mb".to_string(), serde_json::json!(total_size as f64 / 1024.0 / 1024.0));
    
    Ok(stats)
}
