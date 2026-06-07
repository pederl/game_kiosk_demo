use axum::{
    extract::{
        State,
        ws::{Message, WebSocket, WebSocketUpgrade}},
    response::IntoResponse,
};
use futures::{SinkExt, StreamExt, stream::SplitSink};
use crate::state::SharedState;
use crate::ws::protocol::{ClientMessage, ServerMessage};

enum HandleResult {
    Continue,
    BecomeScreen,
}

pub async fn ws_handler(
    State(state): State<SharedState>,
    ws: WebSocketUpgrade)
-> impl IntoResponse {
    ws.on_upgrade(move |socket| handle_socket(socket, state))
}

async fn handle_socket(socket: WebSocket, state: SharedState) {
    tracing::info!("WebSocket connected");

    let (mut sender, mut receiver) = socket.split();

    let reply = ServerMessage::Connected;
    let _ = sender
        .send(Message::Text(
            serde_json::to_string(&reply).unwrap().into(),
        ))
        .await;

    let mut sender = Some(sender);

    while let Some(Ok(msg)) = receiver.next().await {
        match msg {
            Message::Text(text) => {
                match serde_json::from_str::<ClientMessage>(&text) {
                    Ok(client_msg) => {
                        match handle_client_message(client_msg, &state, &mut sender).await {
                            HandleResult::BecomeScreen => {
                                tracing::info!("Screen registered");
                                return;
                            }
                            HandleResult::Continue => {}
                        }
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
    state: &SharedState,
    sender: &mut Option<SplitSink<WebSocket, Message>>,
) -> HandleResult {
    match msg {
        ClientMessage::Ping => {
            // handle later... maybe
            return HandleResult::Continue;
        }

        ClientMessage::ImAScreen => {
            let mut app_state = state.lock().await;
            if let Some(screen_sender) = sender.take() {
                app_state.screen = Some(screen_sender);
                return HandleResult::BecomeScreen;
            }
            return HandleResult::Continue;
        }
 
        ClientMessage::ImAController => {
            {
                let mut app_state = state.lock().await;
                if let Some(screen) = &mut app_state.screen {
                    let reply = ServerMessage::NewController { client_id: "player_1".to_string() };
                    let _ = screen
                        .send(Message::Text(
                            serde_json::to_string(&reply).unwrap().into(),
                        ))
                        .await;
                }
            }
            return HandleResult::Continue;
        }

        ClientMessage::ControllerInput {x, y } => {
            tracing::info!("Input: x= {x}, y={y}");

            let mut app_state = state.lock().await;
            if let Some(screen) = &mut app_state.screen {
                let response = ServerMessage::ControllerInput { x, y };
                let json = serde_json::to_string(&response).unwrap();
                let _ = screen.send(Message::Text(json.into())).await;
            }
            return HandleResult::Continue;
        }

        ClientMessage::ControllerClick => {
            tracing::info!("Click handled");

            let mut app_state = state.lock().await;
            if let Some(screen) = &mut app_state.screen {
                let response = ServerMessage::ControllerClick;
                let json = serde_json::to_string(&response).unwrap();
                let _ = screen.send(Message::Text(json.into())).await;
            }
            return HandleResult::Continue;
        }
    }
}