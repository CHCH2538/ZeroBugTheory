import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Thai, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// The families named in design/tokens.css. globals.css points --font-sans and --font-mono at these variables.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
});
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ที่เดียว ผู้ช่วยวางแผนเรื่องหน่วยงานรัฐ",
  description: "เล่าเรื่องที่เกิดขึ้น แล้วรู้ว่าต้องไปที่ไหน เตรียมอะไร ให้ไปครั้งเดียวจบ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      data-size="m"
      // TextSize sets data-size from the saved choice after load.
      suppressHydrationWarning
      className={`${inter.variable} ${plexThai.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
