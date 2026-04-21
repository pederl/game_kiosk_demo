use axum::serve;
use routes::app_router;
use tokio::net::TcpListener;
use tracing::info;
use tracing_subscriber;

mod routes;
mod ws;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let app = app_router();
    let addr = "0.0.0.0:3000";

    let listener = TcpListener::bind(addr)
        .await
        .expect("Failed to bind address");

    info!("Server listening on {}", addr);

    serve(listener, app)
        .await
        .expect("Server failed");
}