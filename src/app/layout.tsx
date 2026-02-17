import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { LayoutWrapper } from "@/components/LayoutWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lumina Church OS",
  description: "Advanced Church Management & Member Hub",
  manifest: "/manifest.json"
};

import { auth } from "@/auth";
import { getUserPermissions } from "@/lib/permissions";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const permissions = session?.user?.id ? await getUserPermissions(session.user.id) : [];

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased h-full`}>
        <Providers>
          <LayoutWrapper permissions={permissions}>
            {children}
          </LayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}

