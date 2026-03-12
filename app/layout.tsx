import type { Metadata } from 'next'
import { Cormorant_Garamond, Outfit } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-outfit',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "SLVC | Storforth Lane Valeting Centre — Chesterfield",
  description:
    "Chesterfield's premier auto detailing, paint correction, ceramic coating and valeting centre. 18+ years of showroom-quality results. Unit 9, Vanguard Trading Estate, S40 2TZ.",
  keywords: "car valeting Chesterfield, auto detailing Derbyshire, paint correction, ceramic coating, SLVC, Storforth Lane Valeting",
  openGraph: {
    title: 'SLVC | Storforth Lane Valeting Centre',
    description: "Chesterfield's premier detailing centre — 18+ years of showroom-quality results.",
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${outfit.variable}`}>
      <body>{children}</body>
    </html>
  )
}
