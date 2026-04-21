import { QRCodeSVG } from "qrcode.react";

export function ScreenApp() {
  // This will correctly resolve to LAN IP when using Vite with --host
  const ctrlUrl = `${window.location.origin}/ctrl`;

  return (
    <div
      style={{
        height: "100vh",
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

        {/* ✅ White QR container */}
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
            includeMargin={true} // ✅ critical for scan reliability
          />
        </div>

        <p style={{ margin: 0, opacity: 0.85 }}>
          Open your phone camera and scan the QR code
        </p>
      </div>
    </div>
  );
}
