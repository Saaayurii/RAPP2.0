import "./globals.css";
import { Inter } from "next/font/google";
import { ThemeProvider } from "../components/theme-provider";
import { AuthContextProvider } from "../components/auth/AuthContextProvider";
import ErrorBoundary from "../components/ErrorBoundary";
import { ToastProvider } from "../components/ui/ToastProvider";
import { QueryProvider } from "../components/providers/QueryProvider";
import { StreamProvider } from "../components/stream/StreamProvider";
import { VideoCallProvider } from "../hooks/VideoCallProvider";
import { AppContent } from "./AppContent";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export var metadata = {
  title: "RAPP - Видеозвонки и Чаты",
  description:
    "RAPP - современный мессенджер с видеозвонками и офлайн поддержкой",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "RAPP 🐰",
  },
};

export var viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#a855f7" },
    { media: "(prefers-color-scheme: dark)", color: "#c084fc" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="RAPP 🐰" />
        <link rel="apple-touch-icon" href="/icon.svg" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="RAPP" />
        <meta name="msapplication-TileColor" content="#6366f1" />
        <meta name="msapplication-config" content="none" />
      </head>
      <body className={`${inter.className} antialiased pixel-font`}>
        <ErrorBoundary>
          <QueryProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              <AuthContextProvider>
                <StreamProvider>
                  <VideoCallProvider>
                    <ToastProvider>
                      <div id="app-root">
                        <AppContent>{children}</AppContent>
                      </div>
                    </ToastProvider>
                  </VideoCallProvider>
                </StreamProvider>
              </AuthContextProvider>
            </ThemeProvider>
          </QueryProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
