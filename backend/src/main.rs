use axum::{
    routing::get,
    Router,
};

#[tokio::main]
async fn main() {
    // 1. Define your routes
    let app = Router::new().route("/", get(|| async { "Hello, Axum!" }));

    // 2. Bind to an address and start the server
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000")
        .await
        .unwrap();
    
    println!("Server running on http://127.0.0.1:3000");
    axum::serve(listener, app).await.unwrap();
}