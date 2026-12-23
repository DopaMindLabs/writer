#[path = "../../node_modules/@dopamindlabs/writer-pdf/lib/zotero.rs"]
mod zotero;
mod export;
#[cfg(any(target_os = "macos", test))]
mod macos;

use tauri::{webview::NewWindowResponse, Url, WebviewWindowBuilder};

fn is_writer_url(url: &Url) -> bool {
    if !url.username().is_empty() || url.password().is_some() {
        return false;
    }
    if tauri::is_dev() {
        return url.scheme() == "http"
            && url.host_str() == Some("127.0.0.1")
            && url.port() == Some(1420);
    }
    url.scheme() == "tauri" && url.host_str() == Some("localhost") && url.port().is_none()
}

fn main() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![export::save_export, zotero::zotero_request, zotero::zotero_pdf])
        .setup(|app| {
            let config = &app.config().app.windows[0];
            WebviewWindowBuilder::from_config(app, config)?
                .on_navigation(is_writer_url)
                .on_new_window(|_, _| NewWindowResponse::Deny)
                .build()?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("failed to build LIpsum Writer");

    #[cfg(target_os = "macos")]
    app.run(macos::on_event);
    #[cfg(not(target_os = "macos"))]
    app.run(|_, _| {});
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_current_writer_origin_can_navigate() {
        let allows = |url: &str| is_writer_url(&Url::parse(url).unwrap());
        assert_eq!(allows("tauri://localhost/#/settings"), !tauri::is_dev());
        assert_eq!(allows("http://127.0.0.1:1420/#/s/example"), tauri::is_dev());

        for url in [
            "https://example.com/",
            "tauri://localhost.example.com/",
            "tauri://localhost:3000/",
            "tauri://user@localhost/",
            "http://127.0.0.1:5173/",
            "http://user@127.0.0.1:1420/",
            "file:///tmp/index.html",
            "data:text/html,test",
        ] {
            assert!(!allows(url), "unexpected navigation to {url}");
        }
    }
}
