use axum::{Router, routing::get};
use crate::ws::handler::ws_handler;

pub fn app_router() -> Router {
    Router::new()
        .route("/ws", get(ws_handler))
}