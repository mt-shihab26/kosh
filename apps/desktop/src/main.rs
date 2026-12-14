use gpui::{AppContext, QuitMode, TaskExt, WindowOptions};
use gpui_platform::application;

use kosh::root::Root;

fn main() {
    application()
        .with_quit_mode(QuitMode::LastWindowClosed)
        .run(|cx| {
            cx.open_window(
                WindowOptions {
                    ..Default::default()
                },
                |_, cx| cx.new(|_| Root {}),
            )
            .detach_and_log_err(cx);
            cx.activate(true);
        });
}
