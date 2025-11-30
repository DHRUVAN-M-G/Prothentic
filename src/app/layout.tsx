
import type { Metadata } from "next";
import Image from "next/image";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { BackgroundProvider } from "@/components/background-provider";

export const metadata: Metadata = {
  title: "Prothentic Scan",
  description: "Authenticity verification scanner",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          "font-body antialiased h-full flex flex-col"
        )}
      >
        <BackgroundProvider>
          <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
            <FirebaseClientProvider>
              <div className="relative z-10 flex-grow overflow-y-auto flex flex-col">
                <div className="flex-grow">{children}</div>
              </div>
              <Toaster />
            </FirebaseClientProvider>
          </ThemeProvider>
        </BackgroundProvider>
      </body>
    </html>
  );
}
