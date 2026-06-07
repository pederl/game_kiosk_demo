export type ClientMessage =
    | { type: "ping" }
    | { type: "im_a_screen" }
    | { type: "im_a_controller" }
    | { type: "controller_input"; x: number; y: number }
    | { type: "controller_click" };

export type ServerMessage =
    | { type: "pong" }
    | { type: "connected" }
    | { type: "new_controller"; clientId: string }
    | { type: "state"; status: string }
    | { type: "controller_input"; x: number; y: number }
    | { type: "controller_click" };