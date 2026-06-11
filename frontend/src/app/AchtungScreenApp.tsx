import { useEffect, useRef, useState } from "react";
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


export function AchtungScreenApp() {
  const moveSpeed = 2;
  const angleSpeed = 0.5;
  const maxX = window.innerWidth - 5;
  const minX = 0;
  const maxY = window.innerHeight - 5;
  const minY = 0;
  const wsRef = useRef<WsClient | null>(null);
  const [spawnedItems, setSpawnedItems] = useState<SpawnedItem[]>([]);
  const [coord, setCoord] = useState<Position>({ x: window.innerWidth / 6, y: window.innerHeight / 2 });
  const startLength = Math.sqrt((coord.x - window.innerWidth / 2) * (coord.x - window.innerWidth / 2) + (coord.y - window.innerHeight / 2) * (coord.y - window.innerHeight / 2));
  const inputRef = useRef({ x: (coord.x - window.innerWidth / 2) / startLength * moveSpeed, y: (coord.y - window.innerHeight / 2) / startLength * moveSpeed })
  const canvasRef = useRef<HTMLCanvasElement | null>(null);


  // Bind the properties safely to inline styles using React.CSSProperties
  const dynamicStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${coord.x}px`,
    bottom: `${coord.y}px`,
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#ff4757',
    pointerEvents: 'none', // Prevent element from blocking events
  };

  function paintAt(x: number, y: number, color: string, radius: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function isPainted(x: number, y: number): boolean {
    const canvas = canvasRef.current;
    if (!canvas) return false;

    const ctx = canvas.getContext("2d");
    if (!ctx) return false;

    const pixel = ctx.getImageData(x, y, 1, 1).data;
    return pixel[0] !== 0 || pixel[1] !== 0 || pixel[2] !== 0
  }

  function reset() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // --- Canvas lifecycle ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  // --- WebSocket lifecycle ---
  useEffect(() => {
    const connect = async () => {
      // Prevent multiple connections
      if (wsRef.current) return;
      await new Promise((resolve) => setTimeout(resolve, 50));

      const client = new WsClient((msg: ServerMessage) => {
        if (msg.type === "connected") {

          console.log("Got 'connected', sending im_a_screen");
          wsRef.current?.send({
            type: "im_a_screen"
          } as ClientMessage);
        } else if (msg.type === "new_controller") {
          console.log("Controller connected");
          spawnItem();
        } else if (msg.type === "controller_input") {
          if (msg.x !== 0 || msg.y !== 0) {
            const dx = msg.x - inputRef.current.x;
            const dy = msg.y - inputRef.current.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance <= angleSpeed || distance < 0.00001) {
              const length = Math.sqrt(msg.x * msg.x + msg.y * msg.y);
              inputRef.current = {
                x: msg.x * moveSpeed / length,
                y: msg.y * moveSpeed / length,
              };
            } else {
              const ratio = angleSpeed / distance;
              const nextX = inputRef.current.x + dx * ratio;
              const nextY = inputRef.current.y + dy * ratio;
              const length = Math.sqrt(nextX * nextX + nextY * nextY);
  
              inputRef.current = {
                x: nextX * moveSpeed / length,
                y: nextY * moveSpeed / length,
              };
            }
          }
        } else if (msg.type === "controller_click") {
          console.log("click received");
          reset();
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
      
      let newX = Math.max(Math.min(coord.x + inputRef.current.x, maxX), minX);
      let newY = Math.max(Math.min(coord.y - inputRef.current.y, maxY), minY);

      const test = 5;
      if (isPainted(coord.x + inputRef.current.x * test, coord.y - inputRef.current.y * test)) {
        console.log("Game Over (Paint)");
      }

      setCoord({
        x: newX,
        y: newY,
      });

      let diff = Math.round(Math.max(Math.abs(newX - coord.x), Math.abs(newY - coord.y)));
      if (diff === 0) {
        paintAt(newX, newY, "green", 5);
      } else {
        let deltaX = newX - coord.x;
        let deltaY = newY - coord.y;
        for (let i = 1; i <= diff; i++) {
          let x = Math.round(coord.x + (deltaX * i / diff));
          let y = Math.round(coord.y + (deltaY * i / diff));
          paintAt(x, y, "green", 5);
        }
      }

      if (newX === maxX || newX === minX || newY === maxY || newY === minY) {
        console.log("Game Over (Wall)");
      }

      // paintAt(coord.x, coord.y, "green", 5);
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);

    return () => {
      running = false;
    };
  });

  const spawnItem = () => {
    const newItem = {
      ref: '$player_{1}',
      id: 1, // Unique key requirement
      x: 50,
      y: 50,
    };

    // 3. Append the new item data to state immutably 
    setSpawnedItems((prevItems) => [...prevItems, newItem]);
  };


  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        display: "block"
      }}
    >
      {spawnedItems.map((item) => (
        <div
          key={item.id}
          style={dynamicStyle}
        />
      ))}
    </canvas>
  );
}