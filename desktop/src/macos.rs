const MAIN: &str = "main";

// Keep the editor mounted while the window is closed so pending writes can
// complete. Explicit Quit requests still follow the native application menu.
fn close_to_dock(label: &str, hide: impl FnOnce() -> tauri::Result<()>) -> bool {
    label == MAIN && hide().is_ok()
}

fn reopen(
    has_visible_windows: bool,
    restore: impl FnOnce() -> tauri::Result<()>,
) -> tauri::Result<()> {
    if !has_visible_windows {
        restore()?;
    }
    Ok(())
}

#[cfg(target_os = "macos")]
pub fn on_event(app: &tauri::AppHandle, event: tauri::RunEvent) {
    use tauri::{Manager, RunEvent, WindowEvent};

    let main = || {
        app.get_webview_window(MAIN)
            .ok_or(tauri::Error::WindowNotFound)
    };
    match event {
        RunEvent::WindowEvent {
            label,
            event: WindowEvent::CloseRequested { api, .. },
            ..
        } => {
            if close_to_dock(&label, || main()?.hide()) {
                api.prevent_close();
            }
        }
        RunEvent::Reopen {
            has_visible_windows,
            ..
        } => {
            if let Err(error) = reopen(has_visible_windows, || {
                let window = main()?;
                window.show()?;
                window.unminimize()?;
                window.set_focus()
            }) {
                eprintln!("Could not reopen the Writer window. {error}");
            }
        }
        _ => {}
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn closing_preserves_only_the_writer_window_after_hiding_it() {
        let mut hidden = false;
        assert!(close_to_dock("main", || {
            hidden = true;
            Ok(())
        }));
        assert!(hidden);
        assert!(!close_to_dock("other", || panic!("unexpected hide")));
        assert!(!close_to_dock("main", || Err(tauri::Error::WindowNotFound)));
    }

    #[test]
    fn reopening_only_restores_a_hidden_window() {
        let mut restores = 0;
        reopen(true, || panic!("an open window must keep its focus")).unwrap();
        reopen(false, || {
            restores += 1;
            Ok(())
        })
        .unwrap();
        assert_eq!(restores, 1);
        assert!(reopen(false, || Err(tauri::Error::WindowNotFound)).is_err());
    }
}
