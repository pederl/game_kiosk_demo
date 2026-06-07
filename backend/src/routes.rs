use axum::{Router, routing::get};
use crate::ws::handler::ws_handler;
use crate::state::SharedState;

pub fn app_router(state: SharedState) -> Router {
    Router::new()
        .route("/ws", get(ws_handler))
        .with_state(state)
}