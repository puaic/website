"use client";
import { T } from "@/components/Language";
import { useState } from "react";
import { Copy, Share2, QrCode } from "lucide-react";
export function ProfileActions({ url, name }: { url: string; name: string }) {
  const [feedback, set] = useState("");
  async function act(action: "copy" | "share" | "qr") {
    try {
      if (action === "qr") {
        set("Preparing QR code…");
        const qr = await import("qrcode");
        const link = document.createElement("a");
        link.href = await qr.toDataURL(url, {
          width: 768,
          margin: 4,
          errorCorrectionLevel: "Q",
        });
        link.download = url.split("/").pop() + "-puaic.png";
        link.click();
        set("QR code ready.");
        return;
      }
      if (action === "share" && navigator.share) {
        await navigator.share({ url, title: name + " | PUAIC" });
        set("");
        return;
      }
      await navigator.clipboard.writeText(url);
      set("Profile link copied.");
    } catch (error) {
      set(
        error instanceof DOMException && error.name === "AbortError"
          ? ""
          : action === "qr"
            ? "Could not generate the QR code. Please try again."
            : url,
      );
    }
  }
  return (
    <div className="shareTools">
      <div className="actions">
        <button className="btn compact" onClick={() => act("share")}>
          <Share2 /><T>
          Share profile
        </T></button>
        <button className="textLink" onClick={() => act("copy")}>
          <Copy size={17} /><T>
          Copy link
        </T></button>
        <button className="textLink" onClick={() => act("qr")}>
          <QrCode size={18} /><T>
          Download QR
        </T></button>
      </div>
      <span role="status"><T>{feedback}</T></span>
    </div>
  );
}
