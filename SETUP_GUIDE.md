# Akhila Kerala Arabic Nasheed Competition — Setup Guide

Official registration portal for **അഖില കേരള അറബിക് നഷീദ് മത്സരം** organized by **Noorul Ulama 2026-27 (NUSA), Jamia Nooriyya Arabiyya Faizabad-Pattikkad**.

---

## 1. Suggested Database & Storage Architecture

### MongoDB Setup (Registration Records)
- **Suggested Database Name:** `nasheed_competition`
- **Collection Name:** `registrations`
- **Document Structure (`src/models/Registration.ts`):**
  ```json
  {
    "registrationId": "NUSA-26-A4F12C",
    "institutionName": "Jamia Nooriyya Arabiyya",
    "phone": "+919037900629",
    "whatsappNo": "+919037900629",
    "feeAmount": 200,
    "status": "pending",
    "paymentScreenshot": {
      "url": "https://<project>.supabase.co/storage/v1/object/public/payment-screenshots/2026/NUSA-26-A4F12C-1734200000.webp",
      "path": "2026/NUSA-26-A4F12C-1734200000.webp",
      "bucket": "payment-screenshots",
      "originalSizeBytes": 2450120,
      "compressedSizeBytes": 98430,
      "width": 720,
      "height": 1280,
      "mimeType": "image/webp"
    },
    "createdAt": "2026-12-14T18:15:00.000Z"
  }
  ```

### Supabase Storage Setup (Compressed Payment Screenshots)
- **Suggested Bucket Name:** `payment-screenshots`
- **Bucket Visibility:** `Public` (so organizers can preview screenshots directly via URL in `/admin` and receipts).
- **Recommended File Size Limit:** `5 MB`
- **Allowed MIME Types:** `image/webp`, `image/jpeg`, `image/png`
- **Automatic Bucket Creation:** When `SUPABASE_SERVICE_ROLE_KEY` is provided, `src/lib/supabase.ts` automatically checks and creates the `payment-screenshots` bucket if it does not exist yet.

### Dual-Layer Image Compression
1. **Browser-side Compression (`src/lib/client-compress.ts`):**
   Resizes large phone screenshots via HTML5 Canvas to fit inside `1280x1280` and converts to WebP (`quality: 0.8`) before uploading over mobile networks.
2. **Server-side Compression (`src/lib/supabase.ts` with `sharp`):**
   Auto-orients (EXIF), strips metadata, enforces `1280x1280` max bounds, and re-encodes as WebP (`quality: 78`) before saving to Supabase Storage.

---

## 2. Environment Configuration

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Key variables:
- `MONGODB_URI` & `MONGODB_DB_NAME=nasheed_competition`
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, & `SUPABASE_STORAGE_BUCKET=payment-screenshots`
- `NEXT_PUBLIC_WHATSAPP_GROUP_LINK`: Your official WhatsApp group invite URL (`https://chat.whatsapp.com/...`)
- `NEXT_PUBLIC_PAYMENT_UPI_ID` & `NEXT_PUBLIC_PAYMENT_PAYEE_NAME`: Automatically renders a scannable ₹200 UPI QR code
- `NEXT_PUBLIC_PAYMENT_QR_IMAGE_URL`: Optional path (e.g. `/payment-qr.png`) if you place your own static QR image in `public/`
- `ADMIN_PASSWORD`: Password for `/admin` organizer verification dashboard

---

## 3. Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the registration portal and `http://localhost:3000/admin` for the organizer dashboard.
