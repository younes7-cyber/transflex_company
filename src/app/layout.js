import { Geist, Geist_Mono } from "next/font/google";
import { EntrepriseDataProvider } from "@/context/EntrepriseDataContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "TransFlex Partner Portal",
  description: "Operator portal for TransFlex partners.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-white dark:bg-dark-navy text-foreground">
        <EntrepriseDataProvider>{children}</EntrepriseDataProvider>
      </body>
    </html>
  );
}
