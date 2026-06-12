use axum::{
    extract::{
        State,
        ws::{Message, WebSocket, WebSocketUpgrade}},
    response::IntoResponse,
};
use futures::{SinkExt, StreamExt, stream::SplitSink};
use crate::state::{PlayerConnection, SharedState};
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
    let mut player_id: Option<i32> = None;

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
                        match handle_client_message(client_msg, &state, &mut sender, &mut player_id).await {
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

    if let Some(id) = player_id {
        let mut app_state = state.lock().await;
        app_state.players.remove(&id);

        if let Some(screen) = app_state.screen.as_mut() {
            let msg = ServerMessage::PlayerLeft { id: id };
            let _ = screen
                        .send(Message::Text(
                            serde_json::to_string(&msg).unwrap().into(),
                        ))
                        .await;
        }
    }

    tracing::info!("WebSocket disconnected");
}

async fn handle_client_message(
    msg: ClientMessage,
    state: &SharedState,
    sender: &mut Option<SplitSink<WebSocket, Message>>,
    player_id: &mut Option<i32>
) -> HandleResult {
    match msg {
        ClientMessage::Ping => {
            // handle later... maybe
            return HandleResult::Continue;
        }

        ClientMessage::ImAScreen => {
            let players_snapshot = {
                let mut app_state = state.lock().await;
                if let Some(screen_sender) = sender.take() {
                    app_state.screen = Some(screen_sender);
                } else {
                    return HandleResult::Continue;
                }

                app_state.players.values().cloned().collect::<Vec<PlayerConnection>>()
            };

            let mut app_state = state.lock().await;
            if let Some(screen) = &mut app_state.screen {
                for player in players_snapshot {
                    let msg = ServerMessage::NewPlayer { id: player.id, username: player.username, color: player.color };
                    let _ = screen.send(Message::Text(serde_json::to_string(&msg).unwrap().into(),)).await;
                }
                let msg = ServerMessage::StartGame;
                let _ = screen.send(Message::Text(serde_json::to_string(&msg).unwrap().into(),)).await;
            }

            return HandleResult::BecomeScreen;
        }
 
        ClientMessage::ImAController {username, color } => {
            let id = {
                let mut app_state = state.lock().await;
                let id = app_state.next_player_id;
                app_state.next_player_id += 1;
                let connection = PlayerConnection {
                    id: id,
                    username: username.clone(),
                    color: color.clone(),
                };
                app_state.players.insert(id, connection);
                *player_id = Some(id);

                id
            };

            let mut app_state = state.lock().await;
            if let Some(screen) = &mut app_state.screen {
                let response = ServerMessage::NewPlayer { id: id, username, color };
                let json = serde_json::to_string(&response).unwrap();
                let _ = screen.send(Message::Text(json.into())).await;
            };
            return HandleResult::Continue;
        }

        ClientMessage::ControllerInput { x, y } => {
            // tracing::info!("Input: x= {x}, y={y}");
            
            if let Some(id) = *player_id {
                let mut app_state = state.lock().await;
                if let Some(screen) = &mut app_state.screen {
                    let response = ServerMessage::ControllerInput { id, x, y };
                    let json = serde_json::to_string(&response).unwrap();
                    let _ = screen.send(Message::Text(json.into())).await;
                }
            }
            return HandleResult::Continue;
        }

        ClientMessage::ControllerClick => {
            tracing::info!("Click handled");

            if let Some(id) = *player_id {
                let mut app_state = state.lock().await;
                if let Some(screen) = &mut app_state.screen {
                    let response = ServerMessage::ControllerClick { id };
                    let json = serde_json::to_string(&response).unwrap();
                    let _ = screen.send(Message::Text(json.into())).await;
                }
            };
            return HandleResult::Continue;
        }
    }
}