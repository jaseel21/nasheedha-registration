import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";

let supabaseAdmin: SupabaseClient | null = null;
let bucketVerified = false;

export function getSupabaseAdmin(): SupabaseClient {
  if (supabaseAdmin) return supabaseAdmin;

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured in .env.local."
    );
  }

  supabaseAdmin = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return supabaseAdmin;
}

export function getStorageBucketName(): string {
  return process.env.SUPABASE_STORAGE_BUCKET || "payment-screenshots";
}

async function ensureBucketExists(
  client: SupabaseClient,
  bucketName: string
): Promise<void> {
  if (bucketVerified) return;

  const { data: buckets, error: listError } = await client.storage.listBuckets();
  if (!listError && buckets) {
    const exists = buckets.some((b) => b.name === bucketName);
    if (!exists) {
      const { error: createError } = await client.storage.createBucket(
        bucketName,
        {
          public: true,
          fileSizeLimit: 5 * 1024 * 1024, // 5MB max compressed target
          allowedMimeTypes: ["image/webp", "image/jpeg", "image/png"],
        }
      );
      if (createError && !createError.message.toLowerCase().includes("already")) {
        throw new Error(
          `Failed to create Supabase bucket "${bucketName}": ${createError.message}`
        );
      }
    }
    bucketVerified = true;
  }
}

export interface UploadedScreenshotResult {
  url: string;
  path: string;
  bucket: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  width?: number;
  height?: number;
  mimeType: string;
}

export async function compressAndUploadScreenshot(
  rawBuffer: Buffer,
  registrationId: string
): Promise<UploadedScreenshotResult> {
  const client = getSupabaseAdmin();
  const bucket = getStorageBucketName();

  await ensureBucketExists(client, bucket);

  const originalSizeBytes = rawBuffer.byteLength;

  // Server-side compression & metadata stripping with Sharp -> WebP max 1280x1280
  const { data: compressedBuffer, info } = await sharp(rawBuffer)
    .rotate() // Respect EXIF orientation before stripping metadata
    .resize({
      width: 1280,
      height: 1280,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: 78,
      effort: 4,
    })
    .toBuffer({ resolveWithObject: true });

  const filePath = `2026/${registrationId}-${Date.now()}.webp`;

  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(filePath, compressedBuffer, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Supabase upload failed: ${uploadError.message}`);
  }

  const { data: publicUrlData } = client.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return {
    url: publicUrlData.publicUrl,
    path: filePath,
    bucket,
    originalSizeBytes,
    compressedSizeBytes: compressedBuffer.byteLength,
    width: info.width,
    height: info.height,
    mimeType: "image/webp",
  };
}

export async function removeScreenshotFromStorage(
  bucket: string,
  path: string
): Promise<void> {
  try {
    const client = getSupabaseAdmin();
    await client.storage.from(bucket).remove([path]);
  } catch {
    // Best-effort cleanup
  }
}
