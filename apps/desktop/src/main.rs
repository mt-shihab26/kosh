use gpui::{App, AppContext, QuitMode, TaskExt, Window, WindowOptions};
use gpui_platform::application;

use kosh::root::Root;

fn main() {
    application()
        .with_quit_mode(QuitMode::LastWindowClosed)
        .run(|cx| {
            let options = WindowOptions::default();
            let view = |_: &mut Window, cx: &mut App| cx.new(|_| Root {});
            cx.open_window(options, view).detach_and_log_err(cx);
            cx.activate(true);
        });
}
