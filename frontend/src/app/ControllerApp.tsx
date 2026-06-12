import { useEffect, useRef, useState } from "react";
import { WsClient } from "../shared/ws";
import { CustomDropdown, DropdownOption } from "./CustomDropdown";
import { ClientMessage, ServerMessage } from "../shared/protocol";
import Joystick, { IJoystickChangeValue } from 'rc-joystick';


export function ControllerApp() {
  const [started, setStarted] = useState(false);
  const wsRef = useRef<WsClient | null>(null);
  const joystickRef = useRef(null);
  // const colors = [ "red", "blue", "yellow", "green", "purple", "brown", "pink", "white" ]
  const chosenColor = useRef<string>("red");
  const [selectedColor, setSelectedColor] = useState<string | number | null>(null);

  const colorOptions: DropdownOption[] = [
    { value: "red", label: "Red" },
    { value: "blue", label: "Blue" },
    { value: "yellow", label: "Yellow" },
    { value: "green", label: "Green" },
    { value: "purple", label: "Purple" },
    { value: "brown", label: "Brown" },
    { value: "pink", label: "Pink" },
    { value: "gray", label: "Gray" },
  ];


  const handleSelection = (option: DropdownOption) => {
    setSelectedColor(option.value);
    console.log("State updated in parent component to:", option.value);
    if (option.value) {
      chosenColor.current = option.value.toString();
    }
    console.log("chosen color:", chosenColor.current);
  };

  // --- Start button handler (user gesture required) ---
  async function startController() {
    try {
      // Enter fullscreen (required before orientation lock)
      // if (document.documentElement.requestFullscreen) {
      //   await document.documentElement.requestFullscreen();
      // }

      // Best‑effort landscape lock (works on Android, ignored on iOS)
      if (screen.orientation?.lock) {
        await screen.orientation.lock("landscape");
      }
    } catch (err) {
      // Browsers may reject this, it's OK to continue
      console.warn("Fullscreen/orientation not available:", err);
    }

    console.log("Controller started");
    setStarted(true);
  }

  function click() {
    console.log("sending click");
    wsRef.current?.send({
      type: "controller_click",
    } as ClientMessage);
  }

  const onJoystickChange = (val: IJoystickChangeValue) => {
    const max = 75; // max value from joystick
    const norm = val.distance / max;
    var x = 0;
    var y = 0;
    if (val.angle !== undefined) {
      x = Math.cos(val.angle * Math.PI / 180) * norm;
      y = Math.sin(val.angle * Math.PI / 180) * norm;
    }

    // console.log("Joystick change:", x, y);
    wsRef.current?.send({
      type: "controller_input",
      x: x,
      y: y
    } as ClientMessage);
  }
   
  // --- WebSocket lifecycle ---
  useEffect(() => {
    if (!started) return;

    // Prevent multiple connections
    if (wsRef.current) return;

    const client = new WsClient((msg: ServerMessage) => {
      console.log("Server message:", msg);
      if (msg.type === "connected") {
        wsRef.current?.send({
          type: "im_a_controller",
          username: "helloWorld",
          color: chosenColor.current
        } as ClientMessage);
      }
    });

    client.connect();
    wsRef.current = client;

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
        position: "absolute", left: 0,
        height: "100dvh",
        width: "100vw",
          display: "grid",
          placeItems: "center",
          background: "#000",
          color: "#fff",
          textAlign: "center",
        }}
      >
        <div>
          <h1>Controller</h1>

          <CustomDropdown
            options={colorOptions}
            selectedValue={selectedColor}
            placeholder="Choose your color..."
            onSelect={handleSelection}
          />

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
        position: "absolute", left: 0,
        height: "100dvh",
        width: "100vw",
        background: chosenColor.current,
        color: "#4f13dd",
        touchAction: "none",
      }}
    >
      <h2>Controller Active</h2>
        <div style={{ width: "50vw", height: "100vh", display: "grid", placeItems: "center", position: "absolute", left: -50, top: 50 }}>
          <Joystick ref={joystickRef} onChange={onJoystickChange} />
        </div>
        <div style={{ width: "50vw", height: "100vh", display: "grid", placeItems: "center", position: "absolute", right: -50, top: 50 }}>
          <button
            onTouchStart={click}
            onClick={click}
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