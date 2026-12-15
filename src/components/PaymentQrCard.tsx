"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, ExternalLink } from "lucide-react";
import { buildUpiPaymentUri, EVENT_CONFIG } from "@/lib/config";

export function PaymentQrCard() {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const upiUri = buildUpiPaymentUri();
  const hasCustomImage = Boolean(EVENT_CONFIG.customQrImageUrl);

  useEffect(() => {
    if (hasCustomImage) return;
    let active = true;

    QRCode.toDataURL(upiUri, {
      width: 480,
      margin: 2,
      color: {
        dark: "#1A0B05",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error("QR generation failed:", err);
      });

    return () => {
      active = false;
    };
  }, [hasCustomImage, upiUri]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(EVENT_CONFIG.upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="rounded-xl border border-[#4A2515] bg-[#261108] p-6">
      <div className="flex items-baseline justify-between gap-2 border-b border-[#3D1E10] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D97736]">
            Step 1 · Payment
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-[#FAF5EC]">
            Payment QR Code
          </h2>
        </div>
        <span className="rounded-md border border-[#5A2E19] bg-[#1A0B05] px-2.5 py-1 text-sm font-bold tabular-nums text-[#F6E595]">
          {EVENT_CONFIG.feeDisplay}
        </span>
      </div>

      <p className="mt-3 text-sm text-[#D6BFA9]">
        Scan using any UPI app (GPay, PhonePe, Paytm) to pay the registration
        fee, then upload the payment screenshot.
      </p>

      {/* White QR container for scanner contrast */}
      <div className="mt-5 flex flex-col items-center rounded-lg border border-[#3D1E10] bg-[#1A0B05] p-4">
        <div className="rounded-lg bg-white p-2.5">
          {hasCustomImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={EVENT_CONFIG.customQrImageUrl}
              alt={`Payment QR code for ${EVENT_CONFIG.feeDisplay}`}
              className="h-44 w-44 object-contain"
            />
          ) : qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`UPI QR code to pay ${EVENT_CONFIG.feeDisplay}`}
              className="h-44 w-44"
            />
          ) : (
            <div className="flex h-44 w-44 items-center justify-center text-xs text-stone-500">
              Loading QR...
            </div>
          )}
        </div>
        <p className="mt-2.5 text-xs font-semibold text-[#FAF5EC]">
          {EVENT_CONFIG.payeeName}
        </p>
        <p className="text-xs text-[#D6BFA9]">
          Amount: {EVENT_CONFIG.feeDisplay}
        </p>
      </div>

      {/* UPI ID & Direct Pay */}
      <div className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between rounded-lg border border-[#3D1E10] bg-[#1A0B05] px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#B89D86]">
              UPI ID
            </p>
            <p className="truncate font-mono text-sm font-semibold text-[#FAF5EC]">
              {EVENT_CONFIG.upiId}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyUpi}
            className="ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#4A2515] bg-[#261108] px-2.5 py-1.5 text-xs font-medium text-[#FAF5EC] transition hover:bg-[#34180C]"
          >
            {copiedUpi ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#D6BFA9]" />
                Copy
              </>
            )}
          </button>
        </div>

        <a
          href={upiUri}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#5A2E19] bg-[#1A0B05] px-4 py-2.5 text-sm font-semibold text-[#F6E595] transition hover:border-[#D95B16] hover:bg-[#2F150A]"
        >
          Open UPI App ({EVENT_CONFIG.feeDisplay})
          <ExternalLink className="h-3.5 w-3.5 text-[#D6BFA9]" />
        </a>
      </div>
    </div>
  );
}
