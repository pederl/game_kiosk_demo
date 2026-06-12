use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
#[serde(tag = "type")]
pub enum ClientMessage {
    #[serde(rename = "ping")]
    Ping,

    #[serde(rename = "im_a_screen")]
    ImAScreen,

    #[serde(rename = "im_a_controller")]
    ImAController { username: String, color: String },

    #[serde(rename = "controller_input")]
    ControllerInput { x: f32, y: f32 },

    #[serde(rename = "controller_click")]
    ControllerClick,
}

#[derive(Debug, Serialize)]
#[serde(tag = "type")]
pub enum ServerMessage {
    #[serde(rename = "pong")]
    Pong,

    #[serde(rename = "connected")]
    Connected,

    #[serde(rename = "new_player")]
    NewPlayer { id: i32, username: String, color: String },

    #[serde(rename = "player_left")]
    PlayerLeft { id: i32 },

    #[serde(rename = "start_game")]
    StartGame,

    #[serde(rename = "state")]
    State { status: String},

    #[serde(rename = "controller_input")]
    ControllerInput { id: i32, x: f32, y: f32 },

    #[serde(rename = "controller_click")]
    ControllerClick { id: i32 },
}