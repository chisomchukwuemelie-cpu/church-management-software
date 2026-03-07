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
  themeColor: "#4f46e5",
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
      <body className="antialiased h-full font-sans">
        <Providers>
          <LayoutWrapper permissions={permissions}>
            {children}
          </LayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}

