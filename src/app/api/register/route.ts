import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { EVENT_CONFIG } from "@/lib/config";
import { connectToDatabase } from "@/lib/mongodb";
import {
  compressAndUploadScreenshot,
  removeScreenshotFromStorage,
} from "@/lib/supabase";
import { isValidPhoneNumber, normalizePhoneNumber } from "@/lib/validation";
import { Registration } from "@/models/Registration";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
]);

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB pre-server-compression cap

function generateRegistrationId(): string {
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `NUSA-26-${suffix}`;
}

export async function POST(request: NextRequest) {
  let uploadedBucket: string | null = null;
  let uploadedPath: string | null = null;

  try {
    const formData = await request.formData();

    const rawInstitution = String(formData.get("institutionName") ?? "").trim();
    const rawPhone = String(formData.get("phone") ?? "").trim();
    const rawWhatsapp = String(formData.get("whatsappNo") ?? "").trim();
    const clientOriginalSize = Number(formData.get("originalSizeBytes") ?? 0);
    const screenshot = formData.get("paymentScreenshot");

    if (rawInstitution.length < 2 || rawInstitution.length > 200) {
      return NextResponse.json(
        { error: "Please enter a valid Institution Name (2-200 characters)." },
        { status: 400 }
      );
    }

    if (!isValidPhoneNumber(rawPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Phone Number." },
        { status: 400 }
      );
    }

    if (!isValidPhoneNumber(rawWhatsapp)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit WhatsApp Number." },
        { status: 400 }
      );
    }

    if (!(screenshot instanceof File) || screenshot.size === 0) {
      return NextResponse.json(
        { error: "Please attach your payment screenshot." },
        { status: 400 }
      );
    }

    if (screenshot.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Payment screenshot must be under 10 MB." },
        { status: 400 }
      );
    }

    if (screenshot.type && !ALLOWED_IMAGE_TYPES.has(screenshot.type.toLowerCase())) {
      return NextResponse.json(
        { error: "Unsupported file format. Please upload PNG, JPG, or WEBP." },
        { status: 400 }
      );
    }

    const registrationId = generateRegistrationId();
    const arrayBuffer = await screenshot.arrayBuffer();
    const rawBuffer = Buffer.from(arrayBuffer);

    const uploadResult = await compressAndUploadScreenshot(
      rawBuffer,
      registrationId
    );
    uploadedBucket = uploadResult.bucket;
    uploadedPath = uploadResult.path;

    const effectiveOriginalSize =
      Number.isFinite(clientOriginalSize) && clientOriginalSize > 0
        ? clientOriginalSize
        : uploadResult.originalSizeBytes;

    await connectToDatabase();

    const doc = await Registration.create({
      registrationId,
      institutionName: rawInstitution,
      phone: normalizePhoneNumber(rawPhone),
      whatsappNo: normalizePhoneNumber(rawWhatsapp),
      paymentScreenshot: {
        ...uploadResult,
        originalSizeBytes: effectiveOriginalSize,
      },
      feeAmount: EVENT_CONFIG.feeAmount,
      status: "pending",
    });

    return NextResponse.json(
      {
        success: true,
        registration: {
          registrationId: doc.registrationId,
          institutionName: doc.institutionName,
          phone: doc.phone,
          whatsappNo: doc.whatsappNo,
          feeAmount: doc.feeAmount,
          status: doc.status,
          screenshotUrl: doc.paymentScreenshot.url,
          originalSizeBytes: doc.paymentScreenshot.originalSizeBytes,
          compressedSizeBytes: doc.paymentScreenshot.compressedSizeBytes,
          createdAt: doc.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (uploadedBucket && uploadedPath) {
      await removeScreenshotFromStorage(uploadedBucket, uploadedPath);
    }

    console.error("[POST /api/register] Error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete registration. Please try again.";

    const isConfigError =
      message.includes("MONGODB_URI") ||
      message.includes("SUPABASE_URL") ||
      message.includes("SUPABASE_SERVICE_ROLE_KEY");

    return NextResponse.json(
      {
        error: isConfigError
          ? "Server storage/database configuration is missing. Please check environment variables."
          : message,
      },
      { status: isConfigError ? 503 : 500 }
    );
  }
}
