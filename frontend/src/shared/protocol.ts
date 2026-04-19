export type ClientMessage =
    | { type: "ping" }
    | { type: "controller_input"; x: number; y: number };

export type ServerMessage =
    | { type: "pong" }
    | { type: "state"; status: string };