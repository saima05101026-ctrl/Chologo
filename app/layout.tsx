import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { LoadingWrapper } from '@/components/loading-wrapper'
import { AuthProvider } from '@/contexts/auth-context'
import { Toaster } from '@/components/ui/sonner'

const plusJakarta = Plus_Jakarta_Sans({ 
  subsets: ["latin"],
  variable: '--font-sans',
  display: 'swap',
})

const spaceGrotesk = Space_Grotesk({ 
  subsets: ["latin"],
  variable: '--font-display',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'CholoGo - Discover Dhaka Your Way',
  description: 'AI-powered local travel companion for Dhaka. Get personalized itineraries, discover hidden gems, and explore the city like a local.',
  keywords: ['Dhaka', 'travel', 'itinerary', 'local guide', 'Bangladesh', 'AI travel', 'city exploration'],
  authors: [{ name: 'CholoGo Team' }],
  openGraph: {
    title: 'CholoGo - Discover Dhaka Your Way',
    description: 'AI-powered local travel companion for Dhaka',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#4338ca',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${spaceGrotesk.variable} bg-background`}>
      <body suppressHydrationWarning className="font-sans antialiased">
        <AuthProvider>
          <LoadingWrapper>
            {children}
          </LoadingWrapper>
          <Toaster />
        </AuthProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
