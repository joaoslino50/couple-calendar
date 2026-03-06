import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { createClient } from "@/utils/supabase/server";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "João & Rita Calendar",
  description: "Shared calendar for a lovely couple",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let themeClass = 'theme-blue'; // Default
  if (user) {
    if (user.email?.toLowerCase().includes('rita')) {
      themeClass = 'theme-pink';
    } else if (user.email?.toLowerCase().includes('joao')) {
      themeClass = 'theme-blue';
    } else {
      // If neither, we can just default to blue or dynamically switch based on user id length maybe?
      themeClass = 'theme-blue';
    }
  }

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased ${themeClass} min-h-screen flex flex-col`}
      >
        {user && <Navbar userEmail={user.email} />}
        <main className="flex-1">
          {children}
        </main>
      </body>
    </html>
  );
}
