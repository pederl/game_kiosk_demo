use std::sync::Arc;

use axum::serve;
use routes::app_router;
use tokio::{net::TcpListener, sync::Mutex};
use tracing::info;
use tracing_subscriber;

mod routes;
mod ws;

mod state;
use state::{AppState, SharedState};

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let shared_state : SharedState = Arc::new(Mutex::new(AppState::default()));
    let app = app_router(shared_state);
    let addr = "0.0.0.0:3000";

    let listener = TcpListener::bind(addr)
        .await
        .expect("Failed to bind address");

    info!("Server listening on {}", addr);

    serve(listener, app)
        .await
        .expect("Server failed");
}