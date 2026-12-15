import type { Metadata } from "next";
import {
  Noto_Sans_Malayalam,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoMalayalam = Noto_Sans_Malayalam({
  variable: "--font-malayalam",
  subsets: ["malayalam"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "Akhila Kerala Arabic Nasheed Competition | Noorul Ulama 2026-27",
  description:
    "Official online registration portal for അഖില കേരള അറബിക് നഷീദ് മത്സരം organized by Noorul Ulama (NUSA) 2026-27, Jamia Nooriyya Arabiyya Faizabad-Pattikkad.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${notoMalayalam.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#1A0B05] text-[#FAF5EC]">
        {children}
      </body>
    </html>
  );
}
