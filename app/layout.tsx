import "./globals.css";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: "CareSync — Telehealth & Specialist Care Booking",
  description:
    "Find verified specialists, book in-person or online consultations, pay securely and manage your care with CareSync.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('caresync-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        <Navbar />
        {children}
        <Footer />
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
