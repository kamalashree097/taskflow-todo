import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/components/ToastProvider";
import { AuthProvider } from "@/context/AuthContext";
import { TaskProvider } from "@/context/TaskContext";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "Taskora | Smart Todo & Productivity Management",
  description:
    "Taskora is your smart productivity hub to manage daily tasks, organize projects, track progress, take quick notes, and stay focused.",

  applicationName: "Taskora",

  keywords: [
    "Taskora",
    "Task Management",
    "Todo App",
    "Productivity",
    "Task Planner",
    "Daily Task Organizer",
  ],

  verification: {
    google: "WoOMkSJwDBoH2aYw-UF2EapwDfVYoAbtyBuPB8MjPGI",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${plusJakarta.className} antialiased`}>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <TaskProvider>{children}</TaskProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
