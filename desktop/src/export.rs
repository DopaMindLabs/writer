use std::{
    io::{self, Write},
    path::Path,
};
use tauri::ipc::{InvokeBody, Request};

fn export_name(encoded: &str) -> Result<(String, &'static str), &'static str> {
    let name = percent_encoding::percent_decode_str(encoded)
        .decode_utf8()
        .map_err(|_| "Invalid export name")?;
    if name.contains(['/', '\\', ':'])
        || name.chars().any(char::is_control)
        || name.starts_with('.')
    {
        return Err("Invalid export name");
    }
    let extension = match Path::new(name.as_ref())
        .extension()
        .and_then(|e| e.to_str())
    {
        Some("zip") => "zip",
        Some("bib") => "bib",
        Some("pdf") => "pdf",
        _ => return Err("Unsupported export format"),
    };
    Ok((name.into_owned(), extension))
}

fn write_export(path: &Path, bytes: &[u8]) -> io::Result<()> {
    let folder = path.parent().ok_or(io::ErrorKind::InvalidInput)?;
    let mut temp = tempfile::NamedTempFile::new_in(folder)?;
    temp.write_all(bytes)?;
    temp.as_file().sync_all()?;
    temp.persist(path)?;
    Ok(())
}

#[tauri::command]
pub async fn save_export(
    window: tauri::WebviewWindow,
    request: Request<'_>,
) -> Result<bool, &'static str> {
    let InvokeBody::Raw(bytes) = request.body() else {
        return Err("Missing export data");
    };
    let encoded = request
        .headers()
        .get("x-writer-filename")
        .and_then(|header| header.to_str().ok())
        .ok_or("Missing export name")?;
    let (name, extension) = export_name(encoded)?;
    let selection = rfd::AsyncFileDialog::new()
        .set_parent(&window)
        .set_file_name(name)
        .add_filter(extension.to_uppercase(), &[extension])
        .save_file()
        .await;
    let Some(file) = selection else {
        return Ok(false);
    };
    let path = file.path().to_path_buf();
    if path.extension().and_then(|e| e.to_str()) != Some(extension) {
        return Err("Invalid file extension");
    }
    let data = bytes.clone();
    tauri::async_runtime::spawn_blocking(move || write_export(&path, &data))
        .await
        .map_err(|_| "Export interrupted")?
        .map_err(|_| "Could not write export")?;
    Ok(true)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_suggests_plain_export_names() {
        assert_eq!(
            export_name("Caf%C3%A9%20notes.zip").unwrap(),
            ("Café notes.zip".into(), "zip")
        );
        assert_eq!(export_name("references.bib").unwrap().1, "bib");
        assert_eq!(export_name("paper.pdf").unwrap().1, "pdf");
        for name in [
            "..%2Fnotes.zip",
            "dir%5Cnotes.zip",
            "%00notes.bib",
            "a:b.zip",
            "run.sh",
            ".hidden.zip",
        ] {
            assert!(export_name(name).is_err());
        }
    }

    #[test]
    fn replaces_only_the_selected_file() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("draft.zip");
        std::fs::write(&path, b"old").unwrap();
        write_export(&path, b"new").unwrap();
        assert_eq!(std::fs::read(&path).unwrap(), b"new");
        assert!(write_export(&path.join("missing.zip"), b"bad").is_err());
        assert_eq!(std::fs::read(&path).unwrap(), b"new");
        assert_eq!(dir.path().read_dir().unwrap().count(), 1);
    }
}
