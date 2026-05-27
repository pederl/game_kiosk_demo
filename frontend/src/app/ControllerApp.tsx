import { useEffect, useRef, useState } from "react";
import { WsClient } from "../shared/ws";
import { ClientMessage, ServerMessage } from "../shared/protocol";
import Joystick from 'rc-joystick';


export function ControllerApp() {
  const [started, setStarted] = useState(false);
  const wsRef = useRef<WsClient | null>(null);

  // --- Start button handler (user gesture required) ---
  async function startController() {
    try {
      // Enter fullscreen (required before orientation lock)
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }

      // Best‑effort landscape lock (works on Android, ignored on iOS)
      if (screen.orientation?.lock) {
        await screen.orientation.lock("landscape");
      }
    } catch (err) {
      // Browsers may reject this; it's OK to continue
      console.warn("Fullscreen/orientation not available:", err);
    }

    setStarted(true);
  }

  // --- WebSocket lifecycle ---
  useEffect(() => {
    if (!started) return;

    // Prevent multiple connections
    if (wsRef.current) return;

    const client = new WsClient((msg: ServerMessage) => {
      console.log("Server message:", msg);
    });

    client.connect();
    wsRef.current = client;

    // Example: send initial ping
    client.send({ type: "ping" });

    return () => {
      client.disconnect();
      wsRef.current = null;
    };
  }, [started]);

  // --- UI before starting ---
  if (!started) {
    return (
      <div
        style={{
          height: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#000",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <div>
          <h1>Controller</h1>

          <button
            onClick={startController}
            style={{
              fontSize: "24px",
              padding: "20px 32px",
              borderRadius: "12px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Start Controller
          </button>

          <p style={{ marginTop: 16, opacity: 0.8 }}>
            Tap to enter fullscreen and begin
          </p>
        </div>
      </div>
    );
  }

  // --- Active controller UI ---
  return (
    <div
      style={{
        height: "100vh",
        background: "#ee0c0c",
        color: "#4f13dd",
        touchAction: "none",
      }}
    >
      <h2>Controller Active</h2>
        <div style={{ width: "50vw", height: "100vh", display: "grid", placeItems: "center", position: "absolute", left: -50, top: 50 }}>
          <Joystick />
        </div>
        <div style={{ width: "50vw", height: "100vh", display: "grid", placeItems: "center", position: "absolute", right: -50, top: 50 }}>
          <button
            // onClick={startController}
            style={{
              fontSize: "50px",
              padding: "20px 32px",
              borderRadius: "12px",
              border: "none",
              cursor: "pointer",
              transform: 'rotate(-45deg)'
            }}
          >
            Click
          </button>
        </div>
    </div>
  );
}