import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Earth Pulse - ระบบติดตามภัยพิบัติทั่วโลกแบบเรียลไทม์",
  description: "ระบบติดตามสถานการณ์ภัยพิบัติทั่วโลก แผ่นดินไหว ไฟป่า พายุ ฝุ่นละออง PM2.5 คลื่นความร้อน และมาตรการความเสี่ยงทางภูมิรัฐศาสตร์แบบเรียลไทม์",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="dark">
      <body className="antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
