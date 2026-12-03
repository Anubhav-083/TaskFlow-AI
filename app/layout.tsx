import {FeedbackHost} from "@/components/ui/feedback";
import {ThemeProvider} from "next-themes";
import localFont from "next/font/local";
import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";

const inter = localFont({
  src: "./fonts/inter-latin.woff2", variable: "--font-inter", weight: "100 900", display: "swap",
});
const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin.woff2", variable: "--font-space-grotesk", weight: "300 700", display: "swap",
});

export const metadata: Metadata = {title: { default: "Taskly AI | Project workspace", template: "%s | Taskly AI" }, description: "Plan projects, track deadlines, and see work move forward."};
export default function Layout({children}: Readonly<{children: React.ReactNode}>) {
  return (
    <html lang="en" className={inter.variable + " " + spaceGrotesk.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="data-theme" defaultTheme="dark" disableTransitionOnChange>
          {children}<FeedbackHost/>
        </ThemeProvider>
      </body>
    </html>
  );
}
