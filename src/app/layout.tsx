import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { AppNavbar } from "@/components/layout/navbar";
import { AppFooter } from "@/components/layout/footer";
import { CitizenSOSPanel } from "@/components/safety/citizen-sos-panel";
import { RoleBasedRedirect } from "@/components/role-based-redirect";

export const metadata: Metadata = {
  title: "CIVICSAFE — Civic Safety & Issue Reporting Platform",
  description:
    "CIVICSAFE empowers citizens across Sivaganga District to report street hazards with pinned map locations, propose infrastructure improvements, earn E-Challan rewards, and help civic officers resolve issues quickly.",
  keywords: [
    "civic safety",
    "women safety",
    "issue reporting",
    "Sivaganga",
    "Karaikudi",
    "smart district",
    "citizen rewards",
    "infrastructure",
  ],
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    apple: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/svg+xml" href="/logo.svg" />
        <link rel="apple-touch-icon" href="/logo.svg" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <Providers>
          <AppNavbar />
          <CitizenSOSPanel />
          <main id="main-content" className="min-h-[calc(100vh-4rem)]">
            <RoleBasedRedirect>
              {children}
            </RoleBasedRedirect>
          </main>
          <AppFooter />
        </Providers>
      </body>
    </html>
  );
}
