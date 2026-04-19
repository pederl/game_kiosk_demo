import type { JSX } from "react";
import { useEffect } from "react";
import { WsClient } from "../shared/ws";

export function ControllerApp(): JSX.Element {
    useEffect(() => {
        const client = new WsClient((msg) => {
            console.log("Server:", msg);
        });

        client.connect();

        return () => {
            client.disconnect();
        };
    }, []);
  return <div>Controller connected</div>;
}