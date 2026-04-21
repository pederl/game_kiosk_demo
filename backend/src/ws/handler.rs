use axum::{
    extract::ws::{WebSocket, WebSocketUpgrade, Message},
    response::IntoResponse,
};
use futures::StreamExt;

use super::protocol::{ClientMessage, ServerMessage};

pub async fn ws_handler(ws: WebSocketUpgrade) -> impl IntoResponse {
    ws.on_upgrade(handle_socket)
}

async fn handle_socket(mut socket: WebSocket) {
    tracing::info!("WebSocket connected");

    while let Some(Ok(msg)) = socket.next().await {
        match msg {
            Message::Text(text) => {
                match serde_json::from_str::<ClientMessage>(&text) {
                    Ok(client_msg) => {
                        handle_client_message(client_msg, &mut socket).await;
                    }
                    Err(err) => {
                        tracing::warn!("Invalid message: {err}");
                    }
                }
            }
            Message::Close(_) => {
                break;
            }
            _ => {}
        }
    }

    tracing::info!("WebSocket disconnected");
}

async fn handle_client_message(
    msg: ClientMessage,
    socket: &mut WebSocket,
) {
    match msg {
        ClientMessage::Ping => {
            let reply = ServerMessage::Pong;
            let _ = socket
                .send(Message::Text(
                    serde_json::to_string(&reply).unwrap().into(),
                ))
                .await;
        }

        ClientMessage::ControllerInput {x, y } => {
            tracing::info!("Input: x= {x}, y={y}");

            // For now: no response
            // Later: update shared state, broadcast, etc.
        }
    }
}