export type ClientMessage =
    | { type: "ping" }
    | { type: "im_a_screen" }
    | { type: "im_a_controller"; username: string, color: string }
    | { type: "controller_input"; x: number; y: number }
    | { type: "controller_click" };

export type ServerMessage =
    | { type: "pong" }
    | { type: "connected" }
    | { type: "new_player"; id: number, username: string, color: string }
    | { type: "player_left"; id: number }
    | { type: "start_game" }
    | { type: "state"; status: string }
    | { type: "controller_input"; id: number; x: number; y: number }
    | { type: "controller_click"; id: number };