fn main() {
    let manifest =
        tauri_build::AppManifest::new().commands(&["save_export", "zotero_request", "zotero_pdf"]);
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(manifest))
        .expect("failed to build LIpsum Writer");
}
