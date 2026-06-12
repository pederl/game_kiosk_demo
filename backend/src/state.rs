use std::{collections::HashMap, sync::Arc};
use tokio::sync::Mutex;
use axum::extract::ws::Message;
use futures::stream::SplitSink;
use axum::extract::ws::WebSocket;

pub type ScreenSink = SplitSink<WebSocket, Message>;
pub type SharedState = Arc<Mutex<AppState>>;

#[derive(Debug, Clone)]
pub struct PlayerConnection {
    pub id: i32,
    pub username: String,
    pub color: String,
}

pub struct AppState {
    pub screen: Option<ScreenSink>,
    pub next_player_id: i32,
    pub players: HashMap<i32, PlayerConnection>,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            screen: None,
            players: HashMap::new(),
            next_player_id: 0,
        }
    }
}
