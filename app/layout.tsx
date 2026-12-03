import {FeedbackHost} from "@/components/ui/feedback";
import {ThemeProvider} from "next-themes";
import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";

export const metadata: Metadata = {title: { default: "TaskFlow AI | Project workspace", template: "%s | TaskFlow AI" }, description: "Plan projects, track deadlines, and see work move forward."};
export default function Layout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en" suppressHydrationWarning><body><ThemeProvider attribute="data-theme" defaultTheme="system" disableTransitionOnChange>{children}<FeedbackHost/></ThemeProvider></body></html>;
}