import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Personalized Astrology VSL',
  description: 'Your personalized natal chart reading - Discover your Sun, Rising, and Moon signs',
  keywords: ['astrology', 'natal chart', 'horoscope', 'birth chart', 'personalized reading'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
