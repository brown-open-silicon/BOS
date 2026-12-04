import type { Metadata } from "next";
import { Crimson_Pro, IBM_Plex_Mono, Plus_Jakarta_Sans, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const serif = Crimson_Pro({ subsets: ["latin"], variable: "--font-serif" });
const sans = Source_Sans_3({ subsets: ["latin"], variable: "--font-sans" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "brown open silicon | bos",
  description: "designing open chips, together · a student-run chip design club at brown university",
  keywords: ["Brown University", "Open Silicon", "Chip Design", "VLSI", "Open Source", "BOS"],
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`scroll-smooth ${serif.variable} ${sans.variable} ${mono.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        {/* set the saved theme before the first paint, so dark mode doesn't flash light */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("bos-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
