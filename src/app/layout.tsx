import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ApolloWrapper } from "@/services/apollo/ApolloWrapper";
import { AuthProvider } from "@/services/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { LiveActivity } from "@/components/live/LiveActivity";

// Oceanic Data Stream: una sola familia humanista (display + cuerpo) y mono
// para datos/labels técnicos. Sin CDN, vía next/font (self-hosted).
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});
const jakartaBody = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});
const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "AdventureWorks — GraphQL Data Stream",
  description:
    "Front-end en capas (Next.js + Apollo) sobre la API GraphQL AdventureWorks. Oceanic Data Stream.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${jakarta.variable} ${jakartaBody.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ApolloWrapper>
          <AuthProvider>
            {/* Suscripción global: captura eventos en cualquier página. */}
            <LiveActivity />
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </ApolloWrapper>
      </body>
    </html>
  );
}
