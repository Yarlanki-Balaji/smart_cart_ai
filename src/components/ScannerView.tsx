"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import { cn } from "@/lib/utils";

interface ScannerViewProps {
  onBarcode: (code: string) => void;
  active: boolean;
  className?: string;
}

/** Formats we care about: 1D grocery barcodes + 2D QR codes. */
const FORMATS = [
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.UPC_E,
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.QR_CODE,
];

/**
 * Camera scanner powered by ZXing (bundled — no external CDN). Decodes both
 * product barcodes (EAN/UPC/Code128) and QR codes continuously from the rear
 * camera. Falls back to a friendly message when the camera is unavailable or
 * permission is denied; the page always offers manual entry + demo chips.
 */
export function ScannerView({ onBarcode, active, className }: ScannerViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onBarcodeRef = useRef(onBarcode);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    onBarcodeRef.current = onBarcode;
  }, [onBarcode]);

  useEffect(() => {
    if (!active || !videoRef.current) return;

    let controls: IScannerControls | undefined;
    let cancelled = false;

    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, FORMATS);
    hints.set(DecodeHintType.TRY_HARDER, true);
    const reader = new BrowserMultiFormatReader(hints);

    reader
      .decodeFromConstraints(
        { video: { facingMode: { ideal: "environment" } } },
        videoRef.current,
        (result) => {
          if (!result) return; // per-frame "no code found" — ignore
          const code = result.getText();
          if (code) {
            setFlash(true);
            window.setTimeout(() => setFlash(false), 150);
            onBarcodeRef.current(code);
          }
        }
      )
      .then((c) => {
        if (cancelled) {
          c.stop();
          return;
        }
        controls = c;
        setError(null);
      })
      .catch((err: unknown) => {
        const name = err instanceof Error ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setError("Camera permission denied — use manual entry or demo chips.");
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setError("No camera found — use manual entry or demo chips.");
        } else {
          setError("Camera unavailable — use manual entry or demo chips.");
        }
      });

    return () => {
      cancelled = true;
      try {
        controls?.stop();
      } catch {
        /* ignore */
      }
    };
  }, [active]);

  return (
    <div
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-black/60 shadow-[0_0_24px_rgba(0,191,165,0.15)]",
        className
      )}
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        muted
        playsInline
        autoPlay
      />

      <AnimatePresence>
        {flash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="absolute inset-0 z-10 bg-white"
          />
        )}
      </AnimatePresence>

      {!active && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#030303]/80 text-center text-sm text-[#78909C]">
          Camera paused
        </div>
      )}
      {error && (
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-[#0D1B2A]/95 px-3 py-2 text-center text-xs text-[#F9A825]">
          {error}
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-2xl">
        <motion.div
          className="absolute left-0 right-0 h-0.5 bg-[#66BB6A]/90 shadow-[0_0_12px_rgba(102,187,106,0.9)]"
          initial={{ top: "5%" }}
          animate={{ top: ["5%", "92%", "5%"] }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>
      <div className="pointer-events-none absolute inset-4 z-40 rounded-xl border border-[#00BFA5]/25" />
    </div>
  );
}
