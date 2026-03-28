import type { Metadata } from "next";
import Link from "next/link";
import { CoffeeProvider } from "@/components/CoffeeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coffee Advisor MVP",
  description:
    "좋았던 커피는 다시 만들고, 별로였던 커피는 다음 한 잔에서 더 좋아지게 돕는 커피 추출 보정 앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <body>
        <CoffeeProvider>
          <div className="app-shell">
            <header className="topbar">
              <Link href="/" className="brand">
                Coffee Advisor
              </Link>
              <nav className="topbar-nav">
                <Link href="/">홈</Link>
                <Link href="/history">기록 보기</Link>
              </nav>
            </header>
            {children}
          </div>
        </CoffeeProvider>
      </body>
    </html>
  );
}
