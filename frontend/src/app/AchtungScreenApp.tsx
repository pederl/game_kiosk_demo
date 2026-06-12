import { useEffect, useRef, useState } from "react";
import { WsClient } from "../shared/ws";
import { ClientMessage, ServerMessage } from "../shared/protocol";
import { useNavigate } from 'react-router-dom';


interface SpawnedItem {
  id: number;
  x: number;
  y: number;
}

interface Position {
  x: number;
  y: number;
}

interface Player {
  id: number;
  paintRef: string;
  color: string;
  input: Position;
  isDead: boolean;
}

interface PlayerPaint {
  id: number;
  ref: string,
  position: Position,
}


export function AchtungScreenApp() {
  const navigate = useNavigate();
  const moveSpeed = 2;
  const angleSpeed = 0.5;
  const maxX = window.innerWidth - 5;
  const minX = 0;
  const maxY = window.innerHeight - 5;
  const minY = 0;
  const wsRef = useRef<WsClient | null>(null);
  // const [spawnedItems, setSpawnedItems] = useState<SpawnedItem[]>([]);
  // const [coord, setCoord] = useState<Position>({ x: window.innerWidth / 6, y: window.innerHeight / 2 });
  // const startLength = Math.sqrt((coord.x - window.innerWidth / 2) * (coord.x - window.innerWidth / 2) + (coord.y - window.innerHeight / 2) * (coord.y - window.innerHeight / 2));
  // const inputRef = useRef({ x: (coord.x - window.innerWidth / 2) / startLength * moveSpeed, y: (coord.y - window.innerHeight / 2) / startLength * moveSpeed })
  const [playerPaint, setPlayerPaint] = useState<PlayerPaint[]>([]);
  const playerRef = useRef<Player[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startGameRef = useRef<boolean>(false);
  const deadPlayersRef = useRef<number>(0);


  // Bind the properties safely to inline styles using React.CSSProperties
  // const dynamicStyle: React.CSSProperties = {
  //   position: 'absolute',
  //   left: `${coord.x}px`,
  //   bottom: `${coord.y}px`,
  //   width: '30px',
  //   height: '30px',
  //   borderRadius: '50%',
  //   backgroundColor: '#ff4757',
  //   pointerEvents: 'none', // Prevent element from blocking events
  // };

  function getRandomInt(min: number, max: number): number {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled);
  }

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

  // function reset() {
  //   const canvas = canvasRef.current;
  //   if (!canvas) return;

  //   const ctx = canvas.getContext("2d");
  //   if (!ctx) return;

  //   canvas.width = window.innerWidth;
  //   canvas.height = window.innerHeight;

  //   ctx.fillStyle = "black";
  //   ctx.fillRect(0, 0, canvas.width, canvas.height);
  // }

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
    const connect = () => {
      // Prevent multiple connections
      if (wsRef.current) return;
      // await new Promise((resolve) => setTimeout(resolve, 50));

      const client = new WsClient((msg: ServerMessage) => {
        if (msg.type === "connected") {
          console.log("Got 'connected', sending im_a_screen");
          wsRef.current?.send({
            type: "im_a_screen"
          } as ClientMessage);
        } else if (msg.type === "new_player") {
          console.log("Controller connected");

          const ref = `player_${msg.id}`
          const newPaint = {
            id: msg.id,
            ref: ref,
            position: {
              x: getRandomInt(window.innerWidth * 0.2, window.innerWidth * 0.8),
              y: getRandomInt(window.innerHeight * 0.2, window.innerHeight * 0.8),
            }
          };
          setPlayerPaint((prevItems) => [...prevItems, newPaint]);

          const startLength = Math.sqrt((newPaint.position.x - window.innerWidth / 2) * (newPaint.position.x - window.innerWidth / 2) + (newPaint.position.y - window.innerHeight / 2) * (newPaint.position.y - window.innerHeight / 2));
          const player = ({
            id: msg.id,
            paintRef: ref,
            color: msg.color,
            input: {
              x: (newPaint.position.x - window.innerWidth / 2) / startLength * moveSpeed,
              y: (newPaint.position.y - window.innerWidth / 2) / startLength * moveSpeed,
            },
            isDead: false,
          } as Player);
          playerRef.current.push(player);
        } else if (msg.type === "controller_input") {
          if (msg.x !== 0 || msg.y !== 0) {
            const player = playerRef.current.find(player => player.id === msg.id);
            if (player) {
              const dx = msg.x - player.input.x;
              const dy = msg.y - player.input.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
  
              if (distance <= angleSpeed || distance < 0.00001) {
                const length = Math.sqrt(msg.x * msg.x + msg.y * msg.y);
                player.input = {
                  x: msg.x * moveSpeed / length,
                  y: msg.y * moveSpeed / length,
                };
              } else {
                const ratio = angleSpeed / distance;
                const nextX = player.input.x + dx * ratio;
                const nextY = player.input.y + dy * ratio;
                const length = Math.sqrt(nextX * nextX + nextY * nextY);
    
                player.input = {
                  x: nextX * moveSpeed / length,
                  y: nextY * moveSpeed / length,
                };
              }
            }
          }
        } else if (msg.type === "start_game") {
          console.log("start game received");
          startGameRef.current = true;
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

      const test = 6;

      if (startGameRef.current) {
        playerRef.current.forEach((player) => {
          if (!player.isDead) {
            const paint = playerPaint.find(paint => paint.id === player.id)
            if (paint) {
              const pos = paint.position;
              let newX = Math.max(Math.min(pos.x + player.input.x, maxX), minX);
              let newY = Math.max(Math.min(pos.y - player.input.y, maxY), minY);
              updatePlayerPaintPos(player.id, { x: newX, y: newY });

              if (isPainted(pos.x + player.input.x * test, pos.y - player.input.y * test)) {
                console.log("Game Over (Paint)", player.id, player.paintRef);
                paintAt(pos.x, pos.y, player.color, 15);
                player.isDead = true;
                deadPlayersRef.current += 1;
                if (deadPlayersRef.current >= playerRef.current.length - 1) {
                  navigate('/');
                }
              } else {
                let diff = Math.round(Math.max(Math.abs(newX - pos.x), Math.abs(newY - pos.y)));
                if (diff === 0) {
                  paintAt(newX, newY, player.color, 5);
                } else {
                  let deltaX = newX - pos.x;
                  let deltaY = newY - pos.y;
                  for (let i = 1; i <= diff; i++) {
                    let x = Math.round(pos.x + (deltaX * i / diff));
                    let y = Math.round(pos.y + (deltaY * i / diff));
                    paintAt(x, y, player.color, 5);
                  }
                }
              }

              if (newX === maxX || newX === minX || newY === maxY || newY === minY) {
                console.log("Game Over (Wall)", player.id, player.paintRef);
                paintAt(pos.x, pos.y, player.color, 15);
                player.isDead = true;
                deadPlayersRef.current += 1;
                if (deadPlayersRef.current >= playerRef.current.length - 1) {
                  navigate('/');
                }
              }
            }
          }
        })
      }

      // paintAt(coord.x, coord.y, "green", 5);
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);

    return () => {
      running = false;
    };
  });

  const updatePlayerPaintPos = (id: number, newPos: Position) => {
    setPlayerPaint((prevItems) =>
      prevItems.map((item) =>
        item.id === id
          ? { ...item, position: {
            x: newPos.x,
            y: newPos.y,
          } }
          : item
      )
    );
  };

  // const spawnItem = () => {
  //   const newItem = {
  //     ref: '$player_{1}',
  //     id: 1, // Unique key requirement
  //     x: 50,
  //     y: 50,
  //   };

  //   // 3. Append the new item data to state immutably 
  //   setSpawnedItems((prevItems) => [...prevItems, newItem]);
  // };


  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        display: "block"
      }}
    >
    </canvas>
  );
}