import { QRCodeSVG } from "qrcode.react";

export function ScreenApp() {
    const url = `${window.location.origin}/ctrl`;
    return (
        <div className="flex flex-col items-center justify-center h-screen"
        style={{
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1.5rem",
            backgroundColor: "black",
            color: "white",
        }}>
            
            <QRCodeSVG value={url} size={256} />
            <h1 className="text-2xl font-bold mb-4">Scan the QR code to connect</h1>
        </div>
  );
}