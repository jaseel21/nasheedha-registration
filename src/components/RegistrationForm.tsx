"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { compressImageClientSide } from "@/lib/client-compress";
import { EVENT_CONFIG } from "@/lib/config";
import { formatBytes, isValidPhoneNumber } from "@/lib/validation";

interface CompressedPreview {
  file: File;
  previewUrl: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  width: number;
  height: number;
}

interface RegistrationSuccess {
  registrationId: string;
  institutionName: string;
  phone: string;
  whatsappNo: string;
  feeAmount: number;
  status: string;
  screenshotUrl: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  createdAt: string;
}

export function RegistrationForm() {
  const [institutionName, setInstitutionName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNo, setWhatsappNo] = useState("");
  const [sameAsPhone, setSameAsPhone] = useState(true);

  const [screenshot, setScreenshot] = useState<CompressedPreview | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<RegistrationSuccess | null>(
    null
  );
  const [copiedRegId, setCopiedRegId] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (screenshot?.previewUrl) {
        URL.revokeObjectURL(screenshot.previewUrl);
      }
    };
  }, [screenshot]);

  const processSelectedFile = async (rawFile: File) => {
    setError(null);
    if (!rawFile.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPG, or WEBP).");
      return;
    }
    if (rawFile.size > 15 * 1024 * 1024) {
      setError("Image must be smaller than 15 MB.");
      return;
    }

    setCompressing(true);
    try {
      const compressed = await compressImageClientSide(rawFile, 1280, 0.8);
      if (screenshot?.previewUrl) {
        URL.revokeObjectURL(screenshot.previewUrl);
      }
      setScreenshot(compressed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to process image. Please try another file."
      );
    } finally {
      setCompressing(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const clearScreenshot = () => {
    if (screenshot?.previewUrl) {
      URL.revokeObjectURL(screenshot.previewUrl);
    }
    setScreenshot(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedInstitution = institutionName.trim();
    const effectiveWhatsapp = sameAsPhone ? phone : whatsappNo;

    if (trimmedInstitution.length < 2) {
      setError("Please enter your Institution Name.");
      return;
    }
    if (!isValidPhoneNumber(phone)) {
      setError("Please enter a valid 10-digit Phone Number.");
      return;
    }
    if (!isValidPhoneNumber(effectiveWhatsapp)) {
      setError("Please enter a valid 10-digit WhatsApp Number.");
      return;
    }
    if (!screenshot) {
      setError("Please attach your ₹ 200 payment screenshot.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("institutionName", trimmedInstitution);
      formData.append("phone", phone.trim());
      formData.append("whatsappNo", effectiveWhatsapp.trim());
      formData.append("originalSizeBytes", String(screenshot.originalSizeBytes));
      formData.append("paymentScreenshot", screenshot.file);

      const response = await fetch("/api/register", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || "Registration failed.");
      }

      setSuccessData(payload.registration);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuccessData(null);
    setInstitutionName("");
    setPhone("");
    setWhatsappNo("");
    setSameAsPhone(true);
    clearScreenshot();
    setError(null);
  };

  const handleCopyRegId = async () => {
    if (!successData) return;
    try {
      await navigator.clipboard.writeText(successData.registrationId);
      setCopiedRegId(true);
      setTimeout(() => setCopiedRegId(false), 2000);
    } catch {
      // ignore
    }
  };

  if (successData) {
    const savedPct =
      successData.originalSizeBytes > 0
        ? Math.max(
            0,
            Math.round(
              ((successData.originalSizeBytes -
                successData.compressedSizeBytes) /
                successData.originalSizeBytes) *
                100
            )
          )
        : 0;

    return (
      <div className="rounded-xl border border-[#4A2515] bg-[#261108] p-6 sm:p-8">
        <div className="flex items-start gap-3 border-b border-[#3D1E10] pb-5">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Registration Submitted
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-[#FAF5EC]">
              Entry Confirmed for Verification
            </h2>
            <p className="mt-1 text-sm text-[#D6BFA9]">
              Save your Registration ID below and join the official WhatsApp
              group for further instructions.
            </p>
          </div>
        </div>

        {/* Registration ID */}
        <div className="mt-5 flex items-center justify-between rounded-lg border border-[#3D1E10] bg-[#1A0B05] px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B89D86]">
              Registration ID
            </p>
            <p className="font-mono text-base font-bold text-[#F6E595]">
              {successData.registrationId}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyRegId}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#4A2515] bg-[#261108] px-3 py-1.5 text-xs font-medium text-[#FAF5EC] transition hover:bg-[#31160B]"
          >
            {copiedRegId ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#D6BFA9]" />
                Copy ID
              </>
            )}
          </button>
        </div>

        {/* Clean Definition List Receipt */}
        <dl className="mt-5 divide-y divide-[#3D1E10] border-y border-[#3D1E10] text-sm">
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
            <dt className="text-[#B89D86]">Institution Name</dt>
            <dd className="font-semibold text-[#FAF5EC]">
              {successData.institutionName}
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
            <dt className="text-[#B89D86]">Phone</dt>
            <dd className="font-mono text-[#FAF5EC]">{successData.phone}</dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
            <dt className="text-[#B89D86]">WhatsApp No</dt>
            <dd className="font-mono text-[#FAF5EC]">
              {successData.whatsappNo}
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
            <dt className="text-[#B89D86]">Payment Screenshot</dt>
            <dd className="flex items-center gap-3">
              <span className="text-xs text-[#D6BFA9]">
                {formatBytes(successData.originalSizeBytes)} →{" "}
                {formatBytes(successData.compressedSizeBytes)} ({savedPct}%
                compressed)
              </span>
              <a
                href={successData.screenshotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F6E595] underline underline-offset-2"
              >
                View
                <ExternalLink className="h-3 w-3" />
              </a>
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={EVENT_CONFIG.whatsappGroupLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166534]"
          >
            Join Official WhatsApp Group
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-[#4A2515] bg-[#1A0B05] px-4 py-2.5 text-sm font-medium text-[#FAF5EC] transition hover:bg-[#31160B]"
          >
            New Registration
          </button>
        </div>
      </div>
    );
  }

  const compressionPct =
    screenshot && screenshot.originalSizeBytes > 0
      ? Math.max(
          0,
          Math.round(
            ((screenshot.originalSizeBytes - screenshot.compressedSizeBytes) /
              screenshot.originalSizeBytes) *
              100
          )
        )
      : 0;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#4A2515] bg-[#261108] p-6 sm:p-8"
      noValidate
    >
      <div className="border-b border-[#3D1E10] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D97736]">
          Step 2 · Details
        </p>
        <h2 className="mt-0.5 text-xl font-bold text-[#FAF5EC]">
          Institution Registration Form
        </h2>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-500/35 bg-red-950/60 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <p>{error}</p>
        </div>
      )}

      <div className="mt-5 space-y-5">
        {/* Institution Name */}
        <div>
          <label
            htmlFor="institutionName"
            className="mb-1.5 block text-sm font-medium text-[#FAF5EC]"
          >
            Institution Name <span className="text-[#D95B16]">*</span>
          </label>
          <input
            id="institutionName"
            name="institutionName"
            type="text"
            required
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
            placeholder="Enter full institution name"
            className="w-full rounded-lg border border-[#4A2515] bg-[#1A0B05] px-3.5 py-2.5 text-sm text-[#FAF5EC] placeholder:text-[#8E735E] focus:border-[#D95B16] focus:outline-none focus:ring-1 focus:ring-[#D95B16]"
          />
        </div>

        {/* Phone & WhatsApp */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="phone"
              className="mb-1.5 block text-sm font-medium text-[#FAF5EC]"
            >
              Phone <span className="text-[#D95B16]">*</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full rounded-lg border border-[#4A2515] bg-[#1A0B05] px-3.5 py-2.5 text-sm text-[#FAF5EC] placeholder:text-[#8E735E] focus:border-[#D95B16] focus:outline-none focus:ring-1 focus:ring-[#D95B16]"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="whatsappNo"
                className="text-sm font-medium text-[#FAF5EC]"
              >
                WhatsApp No <span className="text-[#D95B16]">*</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#D6BFA9]">
                <input
                  type="checkbox"
                  checked={sameAsPhone}
                  onChange={(e) => setSameAsPhone(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#4A2515] bg-[#1A0B05] accent-[#D95B16]"
                />
                Same as Phone
              </label>
            </div>
            <input
              id="whatsappNo"
              name="whatsappNo"
              type="tel"
              inputMode="tel"
              required
              disabled={sameAsPhone}
              value={sameAsPhone ? phone : whatsappNo}
              onChange={(e) => setWhatsappNo(e.target.value)}
              placeholder="10-digit WhatsApp number"
              className="w-full rounded-lg border border-[#4A2515] bg-[#1A0B05] px-3.5 py-2.5 text-sm text-[#FAF5EC] placeholder:text-[#8E735E] focus:border-[#D95B16] focus:outline-none focus:ring-1 focus:ring-[#D95B16] disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>

        {/* Payment Screenshot Upload */}
        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <label
              htmlFor="paymentScreenshot"
              className="text-sm font-medium text-[#FAF5EC]"
            >
              Payment Screenshot ({EVENT_CONFIG.feeDisplay}){" "}
              <span className="text-[#D95B16]">*</span>
            </label>
            <span className="text-xs text-[#B89D86]">
              Auto-compressed before upload
            </span>
          </div>

          <input
            ref={fileInputRef}
            id="paymentScreenshot"
            name="paymentScreenshot"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
            onChange={handleFileChange}
            className="sr-only"
          />

          {!screenshot ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-7 text-center transition ${
                dragging
                  ? "border-[#D95B16] bg-[#34180C]"
                  : "border-[#5A2E19] bg-[#1A0B05] hover:border-[#8C4828]"
              }`}
            >
              {compressing ? (
                <div className="flex items-center gap-2 text-sm font-medium text-[#FAF5EC]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#D95B16]" />
                  Compressing screenshot...
                </div>
              ) : (
                <>
                  <Upload className="h-5 w-5 text-[#D97736]" />
                  <p className="mt-2 text-sm font-medium text-[#FAF5EC]">
                    Click to upload or drag &amp; drop
                  </p>
                  <p className="mt-0.5 text-xs text-[#B89D86]">
                    PNG, JPG, or WEBP (compressed automatically)
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3.5 rounded-lg border border-[#4A2515] bg-[#1A0B05] p-3">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md border border-[#3D1E10] bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={screenshot.previewUrl}
                  alt="Compressed payment screenshot preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#FAF5EC]">
                  {screenshot.file.name}
                </p>
                <p className="mt-0.5 text-xs text-[#D6BFA9]">
                  {screenshot.width}×{screenshot.height}px ·{" "}
                  {formatBytes(screenshot.originalSizeBytes)} →{" "}
                  <span className="font-semibold text-emerald-400">
                    {formatBytes(screenshot.compressedSizeBytes)}
                  </span>
                  {compressionPct > 0 ? ` (-${compressionPct}%)` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={clearScreenshot}
                aria-label="Remove uploaded screenshot"
                className="rounded-md p-2 text-[#B89D86] transition hover:bg-[#31160B] hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || compressing}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D95B16] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C24F11] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting Registration...
            </>
          ) : (
            `Submit Registration (${EVENT_CONFIG.feeDisplay})`
          )}
        </button>
      </div>
    </form>
  );
}
