import type { Metadata } from "next";
import { Inter } from "next/font/google"; // A fonte mais usada em UI moderna
import "./globals.css";

// Configuração da fonte para máxima legibilidade
const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Corsini — Developer",
  description: "Portfólio Profissional",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="scroll-smooth">
      <body className={`${inter.variable} font-sans bg-[#fafafa] text-[#171717] antialiased`}>
        {/* Efeito de granulação (Noise) para textura premium */}
        <div className="fixed inset-0 opacity-[0.03] pointer-events-none z-50 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
        {children}
      </body>
    </html>
  );
}