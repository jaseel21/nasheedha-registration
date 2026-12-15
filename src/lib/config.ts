export const EVENT_CONFIG = {
  titleMalayalam: "അഖില കേരള അറബിക് നഷീദ് മത്സരം",
  titleEnglish: "Akhila Kerala Arabic Nasheed Competition",
  subtitle: "All Kerala Inter-Institutional Arabic Nasheed Contest",
  organizer: "Noorul Ulama 2026-27",
  organizationShort: "NUSA",
  institution: "Jamia Nooriyya Arabiyya Faizabad-Pattikkad",
  feeAmount: 200,
  feeDisplay: "₹ 200",
  deadlineDisplay: "Dec. 28 Monday, 10:30 PM",
  deadlineIso: "2026-12-28T22:30:00+05:30",
  prizes: [
    {
      place: "First Prize",
      placeShort: "1st",
      amount: "₹ 15,001/-",
      numericAmount: 15001,
      accent: "from-amber-400 to-yellow-200",
    },
    {
      place: "Second Prize",
      placeShort: "2nd",
      amount: "₹ 10,001/-",
      numericAmount: 10001,
      accent: "from-orange-400 to-amber-200",
    },
    {
      place: "Third Prize",
      placeShort: "3rd",
      amount: "₹ 7,001/-",
      numericAmount: 7001,
      accent: "from-orange-500 to-amber-300",
    },
  ],
  contacts: [
    { label: "Coordinator 1", phone: "+91 9037900629", raw: "919037900629" },
    { label: "Coordinator 2", phone: "+91 6282782938", raw: "916282782938" },
  ],
  whatsappGroupLink:
    process.env.NEXT_PUBLIC_WHATSAPP_GROUP_LINK ||
    "https://chat.whatsapp.com/REPLACE_WITH_YOUR_GROUP_INVITE_LINK",
  upiId: process.env.NEXT_PUBLIC_PAYMENT_UPI_ID || "9037900629@upi",
  payeeName: process.env.NEXT_PUBLIC_PAYMENT_PAYEE_NAME || "Noorul Ulama NUSA",
  customQrImageUrl:
    process.env.NEXT_PUBLIC_PAYMENT_QR_IMAGE_URL || "/payment-qr.png",
  suggestedDbName: "nasheed_competition",
  suggestedBucketName: "payment-screenshots",
} as const;

export function buildUpiPaymentUri(): string {
  const params = new URLSearchParams({
    pa: EVENT_CONFIG.upiId,
    pn: EVENT_CONFIG.payeeName,
    am: String(EVENT_CONFIG.feeAmount),
    cu: "INR",
    tn: "NUSA Arabic Nasheed Registration",
  });
  return `upi://pay?${params.toString()}`;
}
