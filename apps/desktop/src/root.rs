use gpui::{AppContext, Context, Entity, IntoElement, ParentElement, Render, Styled, Window, div, rgb};

use crate::counter::Counter;

pub struct Root {
    counter: Entity<Counter>,
}

impl Root {
    pub fn new(cx: &mut Context<Self>) -> Self {
        Self {
            counter: cx.new(|_| Counter { count: 0 }),
        }
    }
}

impl Render for Root {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .size_full()
            .flex()
            .justify_center()
            .items_center()
            .bg(rgb(0x505050))
            .border_1()
            .border_color(rgb(0x0000ff))
            .text_xl()
            .text_color(rgb(0xffffff))
            .child(self.counter.clone())
    }
}
