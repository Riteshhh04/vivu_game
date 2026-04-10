import type { Metadata, Viewport } from 'next'
import { Inter, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Web3Provider } from '@/context/web3-context'
import { SocketProvider } from '@/context/socket-context'
import { Navbar } from '@/components/navbar'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})
const geistMono = Geist_Mono({ 
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export const metadata: Metadata = {
  title: 'NFT Battle Arena | Web3 Card Battle Game on Hardhat',
  description: 'Mint unique NFT cards, battle opponents in real-time, and prove your dominance on the blockchain. Built for Hardhat local development with MetaMask integration.',
  keywords: ['NFT', 'Web3', 'Blockchain', 'Card Game', 'Battle', 'Hardhat', 'MetaMask', 'Ethereum'],
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0a0a12' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a12' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${geistMono.variable} font-sans antialiased`}>
        <Web3Provider>
          <SocketProvider>
            <div className="relative min-h-screen bg-background text-foreground">
              <Navbar />
              <main>{children}</main>
            </div>
          </SocketProvider>
        </Web3Provider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
