import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { WsClient } from "../shared/ws";
import { ClientMessage, ServerMessage } from "../shared/protocol";

interface SpawnedItem {
  id: number;
  x: number;
  y: number;
}

interface Position {
  x: number;
  y: number;
}

export function ScreenApp() {
  const ctrlUrl = `${window.location.origin}/ctrl`;
  const wsRef = useRef<WsClient | null>(null);
  const [spawnedItems, setSpawnedItems] = useState<SpawnedItem[]>([]);
  const inputRef = useRef({ x: 0, y: 0 })
  const [coord, setCoord] = useState<Position>({ x: 0, y: 0 });
  const moveSpeed = 10;

  // Bind the properties safely to inline styles using React.CSSProperties
  const dynamicStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${coord.x}px`,
    bottom: `${coord.y}px`,
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#ff4757',
    transform: 'translate(-50%, -50%)', // Center element on cursor
    pointerEvents: 'none', // Prevent element from blocking events
  };

    // --- WebSocket lifecycle ---
  useEffect(() => {
    const connect = async () => {
      // Prevent multiple connections
      if (wsRef.current) return;
      await new Promise((resolve) => setTimeout(resolve, 500));

      const client = new WsClient((msg: ServerMessage) => {
        if (msg.type === "connected") {
          console.log("Got 'connected', sending im_a_screen");
          wsRef.current?.send({
            type: "im_a_screen"
          } as ClientMessage);
        } else if (msg.type === "new_controller") {
          spawnItem();
        } else if (msg.type === "controller_input") {
          console.log("Controller input:", msg.x, msg.y);
          inputRef.current = {
            x: msg.x * moveSpeed,
            y: msg.y * moveSpeed,
          };
        } else if (msg.type === "controller_click") {
          console.log("click received");
        }
      });

      client.connect();
      wsRef.current = client;

      return () => {
        console.log("Server disconnected");
        client.disconnect();
        wsRef.current = null;
      };
    }

    connect();
  });

  useEffect(() => {
    let running = true;

    function loop() {
      if (!running)
        return;
      
      setCoord((prev) => ({
        x: Math.max(Math.min(prev.x + inputRef.current.x, window.innerWidth), 0),
        y: Math.max(Math.min(prev.y + inputRef.current.y, window.innerHeight), 0),
      }));

      // console.log("x, y:", x, y);
      // console.log("coord:", coord.x, coord.y);
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);

    return () => {
      running = false;
    };
  });

  const spawnItem = () => {
    const newItem = {
      id: Date.now(), // Unique key requirement
      x: 50,
      y: 50,
    };

    // 3. Append the new item data to state immutably 
    setSpawnedItems((prevItems) => [...prevItems, newItem]);
  };

  return (
    <div
      style={{
        position: "absolute", left: 0,
        height: "100dvh",
        width: "100vw",
        display: "grid",
        placeItems: "center",
        backgroundColor: "#000", // dark screen background
        color: "#fff",
      }}
    >
      <div
        style={{
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          gap: "24px",
          alignItems: "center",
        }}
      >
        <h1 style={{ margin: 0 }}>Scan to Control</h1>

        <div
          style={{
            backgroundColor: "#ffffff",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          }}
        >
          <QRCodeSVG
            value={ctrlUrl}
            size={320}
            bgColor="#ffffff"
            fgColor="#000000"
          />
        </div>

        <p style={{ margin: 0, opacity: 0.85 }}>
          Open your phone camera and scan the QR code
        </p>
      </div>

      {spawnedItems.map((item) => (
        <div
          key={item.id}
          style={dynamicStyle}
        />
      ))}

    </div>
  );
}
