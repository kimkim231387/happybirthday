import type { Metadata } from "next";
import { Gowun_Dodum, Gamja_Flower } from "next/font/google";
import BackgroundDecorations from "@/components/BackgroundDecorations";
import "./globals.css";

const gowunDodum = Gowun_Dodum({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-gowun",
});

const gamjaFlower = Gamja_Flower({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-gamja",
});

export const metadata: Metadata = {
  title: "롤링페이퍼 - 생일 축하 메시지를 모아보세요",
  description: "친구들과 함께 생일 축하 롤링페이퍼를 만들어보세요. 따뜻한 메시지를 남기고 특별한 생일을 선물하세요.",
  openGraph: {
    title: "롤링페이퍼 - 생일 축하 메시지를 모아보세요",
    description: "친구들과 함께 생일 축하 롤링페이퍼를 만들어보세요.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${gowunDodum.variable} ${gamjaFlower.variable} antialiased`}>
      <body className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-pink-50 font-[family-name:var(--font-gowun)]">
        <BackgroundDecorations />
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
