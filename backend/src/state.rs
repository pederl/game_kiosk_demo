use std::sync::Arc;
use tokio::sync::Mutex;
use axum::extract::ws::Message;
use futures::stream::SplitSink;
use axum::extract::ws::WebSocket;

pub type ScreenSink = SplitSink<WebSocket, Message>;

#[derive(Default)]
pub struct AppState {
    pub screen: Option<ScreenSink>,
}

pub type SharedState = Arc<Mutex<AppState>>;