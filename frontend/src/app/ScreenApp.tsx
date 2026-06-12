import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { WsClient } from "../shared/ws";
import { ClientMessage, ServerMessage } from "../shared/protocol";
import { useNavigate } from 'react-router-dom';

interface PlayerItem {
  id: number;
  ref: string;
  color: string;
  position: Position;
}

interface Position {
  x: number;
  y: number;
}

interface Player {
  id: number;
  username: string;
  itemRef: string;
  color: string;
  input: Position;
  isClicked: boolean;
}

export function ScreenApp() {
  const navigate = useNavigate();
  const ctrlUrl = `${window.location.origin}/ctrl`;
  const wsRef = useRef<WsClient | null>(null);
  const [playerItems, setPlayerItems] = useState<PlayerItem[]>([]);
  const playerRef = useRef<Player[]>([]);
  // const inputRef = useRef<Position[]>([]);
  // const clickRef = useRef<boolean[]>([]);
  // const [coord, setCoord] = useState<Position>({ x: window.innerWidth / 6, y: window.innerHeight / 2 });
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const moveSpeed = 10;
  var playerNumber = 0;
  const boxRef = useRef<HTMLDivElement>(null);


  function getRandomInt(min: number, max: number): number {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled);
  }

  // --- WebSocket lifecycle ---
  useEffect(() => {
    const connect = () => {
      // Prevent multiple connections
      if (wsRef.current) return;
      // await new Promise((resolve) => setTimeout(resolve, 1));

      const client = new WsClient((msg: ServerMessage) => {
        if (msg.type === "connected") {
          console.log("Got 'connected', sending im_a_screen");
          wsRef.current?.send({
            type: "im_a_screen"
          } as ClientMessage);
        } else if (msg.type === "new_player") {
          console.log("Controller connected", msg.id, msg.username, msg.color);
          playerNumber++;
          setIsVisible(true);
          const itemRef = spawnItem(msg.id, msg.color);
          const player = ({
            id: msg.id,
            itemRef: itemRef,
            color: msg.color,
            input: {
              x: 0,
              y: 0,
            },
            isClicked: false,
          } as Player);
          playerRef.current.push(player);
        } else if (msg.type === "player_left") {
          console.log("Player left");
          destroyItem(msg.id);
          playerRef.current = playerRef.current.filter(player => player.id !== msg.id);
          console.log("Players left", playerRef.current.length);
          if (playerRef.current.length === 0) {
            setIsVisible(false);
          }
        } else if (msg.type === "controller_input") {
          // console.log("Controller input:", msg.x, msg.y);
          const player = playerRef.current.find(player => player.id === msg.id);
          if (player) {
            player.input = {
              x: msg.x * moveSpeed,
              y: msg.y * moveSpeed,
            };
          }
        } else if (msg.type === "controller_click") {
          console.log("click received");
          const player = playerRef.current.find(player => player.id === msg.id);
          if (player) {
            player.isClicked = true;
          }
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

  // --- Movement lifecycle ---
  useEffect(() => {
    let running = true;

    function loop() {
      if (!running)
        return;

      const rect = boxRef.current?.getBoundingClientRect();
      playerRef.current.forEach((player) => {
        updatePlayerItemPos(player.id, player.input);
        if (player.isClicked && rect) {
          player.isClicked = false;
          const pos = playerItems.find(item => item.id === player.id)?.position;
          if (pos &&
            rect.left < pos.x + 15 &&
            rect.right > pos.x + 15 &&
            window.innerHeight - rect.top > pos.y + 15 &&
            window.innerHeight - rect.bottom < pos.y + 15) {
            console.log("START GAME!");
            navigate('/achtung');
          }
        }
      });

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);

    return () => {
      running = false;
    };
  });

  const updatePlayerItemPos = (id: number, input: Position) => {
    setPlayerItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id
          ? { ...item, position: {
            x: Math.max(Math.min(item.position.x + input.x, window.innerWidth - 30), 0),
            y: Math.max(Math.min(item.position.y + input.y, window.innerHeight - 30), 0),
          } }
          : item
      )
    );
  };

  const spawnItem = (id: number, color: string): string => {
    const ref = `player_${id}`
    const newItem = {
      id: id, // Unique key requirement
      ref: ref,
      color: color,
      position: {
        x: getRandomInt(window.innerWidth * 0.2, window.innerWidth * 0.8),
        y: getRandomInt(window.innerHeight * 0.2, window.innerHeight * 0.8),
      }
    };

    // 3. Append the new item data to state immutably 
    setPlayerItems((prevItems) => [...prevItems, newItem]);
    console.log("Item spawned?", id, ref, color, newItem.position.x, newItem.position.y)
    return ref;
  };

  const destroyItem = (id: number) => {
    setPlayerItems((prevItems) => prevItems.filter(item => item.id !== id));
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

      {isVisible && (
        <div
          ref={boxRef}
          style={{
            position: 'absolute',
            bottom: '20px'
          }}>
          <button
            style={{
              fontSize: "24px",
              padding: "20px 32px",
              borderRadius: "12px",
              border: "none",
              cursor: "pointer",
            }}
          >
            START GAME
          </button>
        </div>
      )}

      {playerItems.map((item) => {
        const itemStyle: React.CSSProperties = {
          position: 'absolute',
          left: `${item.position.x}px`,
          bottom: `${item.position.y}px`,
          width: '30px',
          height: '30px',
          borderRadius: '50%',
          backgroundColor: `${item.color}`,
          pointerEvents: 'none', // Prevent element from blocking events
        };
        return <div key={item.ref} style={itemStyle} />
      })};
    </div>
  );
}
