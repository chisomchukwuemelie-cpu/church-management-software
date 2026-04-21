import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { LayoutWrapper } from "@/components/LayoutWrapper";

export const metadata: Metadata = {
  title: "Rhema Suite | Reimagining Modern Ministry",
  description: "Next-generation church management software.",
  manifest: "/manifest.json",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1E3A8A",
};

import { auth } from "@/auth";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  // Pass unitRole to LayoutWrapper for client-side navigation rendering
  const unitRole = session?.user?.unitRole ?? "CHURCH_ADMIN";

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`antialiased min-h-screen font-sans`}>
        <Providers>
          <LayoutWrapper unitRole={unitRole}>
            {children}
          </LayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}
