import { ClientMessage, ServerMessage } from "./protocol"

type MessageHandler = (msg: ServerMessage) => void;

export class WsClient {
    private socket: WebSocket | null = null;

    constructor(private onMessage: MessageHandler) {}

    connect() {
        const protocol = window.location.protocol === "https:" ? "wss" : "ws";
        const host = window.location.hostname;
        const url = `${protocol}://${host}:3000/ws`;
        this.socket = new WebSocket(url);
        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data) as ServerMessage;
            this.onMessage(data);
        };
        this.socket.onclose = () => {
            this.socket = null;
        }
    }

    send(msg: ClientMessage) {
        if (!this.socket || this.socket.readyState !== WebSocket.OPEN)
        {
            console.warn("WebSocket not connected, cannot send message:", msg);
            return;
        }
        this.socket.send(JSON.stringify(msg));
    }

    disconnect() {
        this.socket?.close();
        this.socket = null;
    }
}