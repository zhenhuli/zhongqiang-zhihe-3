import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import BottomNavigation from "@/components/BottomNavigation";

export const metadata: Metadata = {
  title: "超市购物",
  description: "轻松选购，新鲜直达",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        <CartProvider>
          <div className="min-h-screen pb-16">
            {children}
          </div>
          <BottomNavigation />
        </CartProvider>
      </body>
    </html>
  );
}
