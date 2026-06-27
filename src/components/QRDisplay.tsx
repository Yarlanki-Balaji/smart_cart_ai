"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

interface QRDisplayProps {
  payload: string;
}

/**
 * Renders a payment QR code using the bundled `qrcode` package (no external
 * CDN). The payload is drawn onto a canvas so it works fully offline and is
 * reliable in production builds.
 */
export function QRDisplay({ payload }: QRDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    let cancelled = false;
    QRCode.toCanvas(canvasRef.current, payload, {
      width: 200,
      margin: 1,
      color: { dark: "#00BFA5", light: "#030303" },
      errorCorrectionLevel: "M",
    })
      .then(() => {
        if (!cancelled) setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [payload]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="rounded-2xl border border-[#00BFA5]/40 bg-[#0D1B2A] p-4 shadow-[0_0_32px_rgba(0,191,165,0.45)]">
        <div className="flex min-h-[200px] min-w-[200px] items-center justify-center">
          {failed ? (
            <span className="text-xs text-[#78909C]">QR unavailable</span>
          ) : (
            <canvas ref={canvasRef} width={200} height={200} />
          )}
        </div>
      </div>
      <p className="text-center text-xs text-[#78909C]">
        Show this QR at the express kiosk to complete pickup.
      </p>
    </div>
  );
}
